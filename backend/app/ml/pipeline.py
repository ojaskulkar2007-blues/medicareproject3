"""Reproducible dataset auditing, cleaning, deduplication, and stratified splitting."""

from dataclasses import dataclass
from pathlib import Path
from typing import Any
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder


MIN_CLASS_UNIQUE_SAMPLES = 15


@dataclass
class PreparedDataset:
    X_train: np.ndarray
    X_test: np.ndarray
    y_train: np.ndarray
    y_test: np.ndarray
    feature_columns: list[str]
    label_encoder: LabelEncoder
    audit_summary: dict[str, Any]
    disease_symptom_profiles: dict[str, list[str]]


def normalize_symptom_name(col: str) -> str:
    return " ".join(col.strip().lower().replace("_", " ").replace("-", " ").split())


def load_and_prepare_dataset(
    csv_path: Path,
    min_class_samples: int = MIN_CLASS_UNIQUE_SAMPLES,
    test_size: float = 0.2,
    random_state: int = 42,
) -> PreparedDataset:
    """Audit raw CSV, remove duplicates/leakage, filter under-supported labels, and split."""
    if not csv_path.exists():
        raise FileNotFoundError(
            f"Dataset CSV not found at {csv_path}. Run `python -m app.ml.fetch_dataset` first."
        )

    df = pd.read_csv(csv_path, low_memory=False)
    if "diseases" not in df.columns:
        raise ValueError("Expected target column 'diseases' in dataset CSV.")

    raw_row_count = int(len(df))
    raw_col_count = int(len(df.columns))
    missing_values_total = int(df.isna().sum().sum())

    # Clean target and coerce features strictly to binary 0/1
    df = df.dropna(subset=["diseases"]).copy()
    df["diseases"] = df["diseases"].astype(str).str.strip().str.lower()
    df = df[df["diseases"] != ""]

    raw_feature_cols = [c for c in df.columns if c != "diseases"]
    # Collapse any duplicate normalized column names safely under pandas 3.x without groupby(axis=1)
    grouped_cols: dict[str, list[str]] = {}
    for raw_col in raw_feature_cols:
        norm = normalize_symptom_name(raw_col)
        if norm:
            grouped_cols.setdefault(norm, []).append(raw_col)

    feature_data: dict[str, np.ndarray] = {}
    for norm_col, orig_cols in grouped_cols.items():
        arrays = [
            pd.to_numeric(df[c], errors="coerce").fillna(0).clip(0, 1).to_numpy(dtype=np.uint8)
            for c in orig_cols
        ]
        combined = arrays[0]
        for extra in arrays[1:]:
            combined = np.maximum(combined, extra)
        feature_data[norm_col] = combined

    feature_cols = list(feature_data.keys())
    df = pd.DataFrame({"diseases": df["diseases"].to_numpy(), **feature_data})

    # Drop samples with zero active symptoms (uninformative / noisy records)
    symptom_sums = df[feature_cols].sum(axis=1)
    zero_symptom_rows = int((symptom_sums == 0).sum())
    df = df[symptom_sums > 0].copy()

    # Critical leakage prevention: inspect and remove exact duplicate rows
    exact_duplicates_count = int(df.duplicated().sum())
    df_dedup = df.drop_duplicates().reset_index(drop=True)
    dedup_row_count = int(len(df_dedup))

    # Drop zero-variance features (symptoms that never appear after cleaning)
    active_feature_mask = df_dedup[feature_cols].sum(axis=0) > 0
    active_features = [c for c in feature_cols if bool(active_feature_mask[c])]
    dropped_zero_features = len(feature_cols) - len(active_features)

    # Inspect class distribution on deduplicated data
    raw_class_counts = df["diseases"].value_counts()
    dedup_class_counts = df_dedup["diseases"].value_counts()
    rare_classes = dedup_class_counts[dedup_class_counts < min_class_samples]
    kept_classes = dedup_class_counts[dedup_class_counts >= min_class_samples].index.tolist()

    df_clean = df_dedup[df_dedup["diseases"].isin(kept_classes)].reset_index(drop=True)
    cleaned_row_count = int(len(df_clean))

    X = df_clean[active_features].to_numpy(dtype=np.uint8)
    label_encoder = LabelEncoder()
    y = label_encoder.fit_transform(df_clean["diseases"].to_numpy())

    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=test_size,
        stratify=y,
        random_state=random_state,
    )

    # Build top symptom signature per disease using TRAINING SPLIT ONLY (no data leakage)
    disease_symptom_profiles: dict[str, list[str]] = {}
    train_df = pd.DataFrame(X_train, columns=active_features)
    train_df["_label"] = label_encoder.inverse_transform(y_train)
    grouped = train_df.groupby("_label").mean()
    for disease_name, row_means in grouped.iterrows():
        top_syms = row_means[row_means >= 0.15].sort_values(ascending=False).head(12).index.tolist()
        if not top_syms:
            top_syms = row_means.sort_values(ascending=False).head(6).index.tolist()
        disease_symptom_profiles[str(disease_name)] = top_syms

    limitations = [
        f"Dataset contains synthetic/augmented permutations: {exact_duplicates_count:,} exact duplicate rows were removed prior to splitting to prevent optimistic data leakage.",
        f"{len(rare_classes)} ultra-rare disease labels with fewer than {min_class_samples} unique symptom profiles were excluded so stratified train/test evaluation remains valid.",
        f"Cleaned class sizes remain imbalanced (range: {int(dedup_class_counts[kept_classes].min())} to {int(dedup_class_counts[kept_classes].max())} unique rows per kept disease).",
        "Binary symptom presence indicators omit severity grading, timeline onset, lab biomarkers, and demographic confounders.",
    ]

    audit_summary: dict[str, Any] = {
        "raw_row_count": raw_row_count,
        "raw_col_count": raw_col_count,
        "missing_values_total": missing_values_total,
        "zero_symptom_rows_dropped": zero_symptom_rows,
        "exact_duplicates_removed": exact_duplicates_count,
        "deduplicated_row_count": dedup_row_count,
        "raw_unique_classes": int(len(raw_class_counts)),
        "dropped_rare_classes_count": int(len(rare_classes)),
        "dropped_zero_variance_features": int(dropped_zero_features),
        "cleaned_row_count": cleaned_row_count,
        "feature_count": len(active_features),
        "class_count": len(label_encoder.classes_),
        "train_split_count": int(len(X_train)),
        "test_split_count": int(len(X_test)),
        "split_ratio": f"{int((1 - test_size) * 100)}/{int(test_size * 100)} stratified",
        "min_class_samples_threshold": min_class_samples,
        "limitations": limitations,
    }

    return PreparedDataset(
        X_train=X_train,
        X_test=X_test,
        y_train=y_train,
        y_test=y_test,
        feature_columns=active_features,
        label_encoder=label_encoder,
        audit_summary=audit_summary,
        disease_symptom_profiles=disease_symptom_profiles,
    )
