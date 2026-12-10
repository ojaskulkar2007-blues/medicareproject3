"""Offline ML model training, comparison, evaluation, plot generation, and DB registration."""

from datetime import datetime, timezone
import json
from pathlib import Path
from typing import Any
import joblib
import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
from scipy import sparse
import seaborn as sns
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
    top_k_accuracy_score,
)
from sklearn.model_selection import StratifiedKFold, cross_validate
from sklearn.naive_bayes import BernoulliNB
from sklearn.tree import DecisionTreeClassifier

from app.core.config import get_settings
from app.database.session import Base, SessionLocal, engine
from app.ml.fetch_dataset import DATASET_LICENSE, DATASET_ORIGIN, ensure_dataset_downloaded
from app.ml.pipeline import load_and_prepare_dataset
from app.models.entities import ModelMetric, ModelVersion
from app.services.knowledge_base import sync_symptoms_from_columns


def _save_evaluation_plots(
    out_dir: Path,
    model_rows: list[dict[str, Any]],
    cm_labels: list[str],
    cm_matrix: np.ndarray,
) -> None:
    out_dir.mkdir(parents=True, exist_ok=True)

    # 1. Model Comparison Bar Chart
    names = [m["algorithm_name"] for m in model_rows]
    metrics_map = {
        "Accuracy": [m["accuracy"] * 100 for m in model_rows],
        "Macro Precision": [m["precision_macro"] * 100 for m in model_rows],
        "Macro Recall": [m["recall_macro"] * 100 for m in model_rows],
        "Macro F1": [m["f1_macro"] * 100 for m in model_rows],
    }
    x = np.arange(len(names))
    width = 0.2
    fig, ax = plt.subplots(figsize=(9, 4.8), dpi=150)
    palette = ["#101D35", "#355CEB", "#21A89A", "#526077"]
    for idx, (label, vals) in enumerate(metrics_map.items()):
        ax.bar(x + (idx - 1.5) * width, vals, width, label=label, color=palette[idx])
    ax.set_ylabel("Score (%)")
    ax.set_title("MediCare Held-Out Test Comparison")
    ax.set_xticks(x)
    ax.set_xticklabels(names)
    ax.set_ylim(0, 105)
    ax.legend(frameon=False)
    ax.grid(axis="y", linestyle="--", alpha=0.35)
    fig.tight_layout()
    fig.savefig(out_dir / "model_comparison.png")
    plt.close(fig)

    # 2. Top-10 Confusion Matrix Heatmap
    fig, ax = plt.subplots(figsize=(9.5, 7.8), dpi=150)
    sns.heatmap(
        cm_matrix,
        annot=True,
        fmt="d",
        cmap="Blues",
        xticklabels=cm_labels,
        yticklabels=cm_labels,
        ax=ax,
    )
    ax.set_title("Confusion Matrix Sample (Top 10 Frequent Test Classes)")
    ax.set_xlabel("Predicted Condition")
    ax.set_ylabel("True Condition")
    plt.xticks(rotation=35, ha="right", fontsize=8)
    plt.yticks(rotation=0, fontsize=8)
    fig.tight_layout()
    fig.savefig(out_dir / "confusion_matrix_top10.png")
    plt.close(fig)


def train_and_evaluate(version_tag: str = "v1") -> dict[str, Any]:
    """Download/load verified dataset, train 3 models, evaluate, persist winning model & metrics."""
    csv_path = ensure_dataset_downloaded()
    prepared = load_and_prepare_dataset(csv_path)
    classes = list(prepared.label_encoder.classes_)
    n_classes = len(classes)

    X_train_sp = sparse.csr_matrix(prepared.X_train, dtype=np.float32)
    X_test_sp = sparse.csr_matrix(prepared.X_test, dtype=np.float32)

    print(
        f"[train] Prepared dataset: {prepared.audit_summary['cleaned_row_count']:,} unique rows, "
        f"{len(prepared.feature_columns)} symptom features, {n_classes} disease classes.",
        flush=True,
    )

    candidates = [
        (
            "Decision Tree",
            DecisionTreeClassifier(
                max_depth=120,
                min_samples_leaf=2,
                random_state=42,
            ),
        ),
        (
            "Random Forest",
            RandomForestClassifier(
                n_estimators=25,
                max_depth=85,
                min_samples_leaf=2,
                max_features="sqrt",
                n_jobs=-1,
                random_state=42,
            ),
        ),
        (
            "Bernoulli Naive Bayes",
            BernoulliNB(alpha=0.1),
        ),
    ]

    trained_dir = get_settings().trained_models_dir
    version_dir = trained_dir / version_tag
    version_dir.mkdir(parents=True, exist_ok=True)

    cv = StratifiedKFold(n_splits=3, shuffle=True, random_state=42)
    evaluated_at = datetime.now(timezone.utc)
    model_rows: list[dict[str, Any]] = []
    fitted_estimators: dict[str, Any] = {}
    test_preds_by_name: dict[str, np.ndarray] = {}

    for algo_name, estimator in candidates:
        print(f"[train] Running 3-fold stratified CV & held-out fit for {algo_name}...", flush=True)
        cv_scores = cross_validate(
            estimator,
            X_train_sp,
            prepared.y_train,
            cv=cv,
            scoring={"acc": "accuracy", "f1_macro": "f1_macro"},
            n_jobs=1,
        )

        estimator.fit(X_train_sp, prepared.y_train)
        y_pred = estimator.predict(X_test_sp)
        y_prob = estimator.predict_proba(X_test_sp)

        acc = float(accuracy_score(prepared.y_test, y_pred))
        prec_macro = float(precision_score(prepared.y_test, y_pred, average="macro", zero_division=0))
        rec_macro = float(recall_score(prepared.y_test, y_pred, average="macro", zero_division=0))
        f1_macro = float(f1_score(prepared.y_test, y_pred, average="macro", zero_division=0))
        prec_w = float(precision_score(prepared.y_test, y_pred, average="weighted", zero_division=0))
        rec_w = float(recall_score(prepared.y_test, y_pred, average="weighted", zero_division=0))
        f1_w = float(f1_score(prepared.y_test, y_pred, average="weighted", zero_division=0))
        top3 = float(
            top_k_accuracy_score(
                prepared.y_test,
                y_prob,
                k=min(3, n_classes),
                labels=np.arange(n_classes),
            )
        )

        fitted_estimators[algo_name] = estimator
        test_preds_by_name[algo_name] = y_pred
        model_rows.append(
            {
                "algorithm_name": algo_name,
                "version_tag": f"{version_tag}-{algo_name.lower().replace(' ', '-')}",
                "is_active": False,
                "split_type": "held_out_test_20pct",
                "accuracy": round(acc, 4),
                "precision_macro": round(prec_macro, 4),
                "recall_macro": round(rec_macro, 4),
                "f1_macro": round(f1_macro, 4),
                "precision_weighted": round(prec_w, 4),
                "recall_weighted": round(rec_w, 4),
                "f1_weighted": round(f1_w, 4),
                "top_3_accuracy": round(top3, 4),
                "cv_accuracy_mean": round(float(np.mean(cv_scores["test_acc"])), 4),
                "cv_f1_macro_mean": round(float(np.mean(cv_scores["test_f1_macro"])), 4),
                "evaluated_at": evaluated_at.isoformat(),
            }
        )
        print(
            f"  -> {algo_name}: Acc={acc:.4f} | MacroF1={f1_macro:.4f} | "
            f"WeightedF1={f1_w:.4f} | Top3={top3:.4f} | CV_Acc={np.mean(cv_scores['test_acc']):.4f}",
            flush=True,
        )

    # Select winning model primarily by balanced Macro F1 (avoiding accuracy-only bias)
    best_row = max(model_rows, key=lambda r: (r["f1_macro"], r["f1_weighted"], r["top_3_accuracy"]))
    best_row["is_active"] = True
    best_algo = best_row["algorithm_name"]
    best_estimator = fitted_estimators[best_algo]
    best_y_pred = test_preds_by_name[best_algo]

    # Build top-10 confusion matrix sample for readable analytics display
    unique_y, counts_y = np.unique(prepared.y_test, return_counts=True)
    top_indices = unique_y[np.argsort(counts_y)[::-1][:10]]
    top_labels = [str(classes[idx]) for idx in top_indices]
    cm_top10 = confusion_matrix(prepared.y_test, best_y_pred, labels=top_indices)

    report_dict = classification_report(
        prepared.y_test,
        best_y_pred,
        target_names=[str(c) for c in classes],
        output_dict=True,
        zero_division=0,
    )
    class_perf_all = [
        {
            "disease": str(c),
            "precision": round(float(report_dict[str(c)]["precision"]), 4),
            "recall": round(float(report_dict[str(c)]["recall"]), 4),
            "f1_score": round(float(report_dict[str(c)]["f1-score"]), 4),
            "support": int(report_dict[str(c)]["support"]),
        }
        for c in classes
        if str(c) in report_dict
    ]
    class_perf_all.sort(key=lambda r: r["support"], reverse=True)

    artifact_rel = f"{version_tag}/active_model.joblib"
    bundle = {
        "model": best_estimator,
        "feature_columns": prepared.feature_columns,
        "classes": classes,
        "disease_symptom_profiles": prepared.disease_symptom_profiles,
        "trained_at": evaluated_at.isoformat(),
    }
    joblib.dump(bundle, trained_dir / artifact_rel, compress=3)
    artifact_size = (trained_dir / artifact_rel).stat().st_size

    manifest = {
        "model_identifier": f"medicare-{best_row['version_tag']}",
        "algorithm_name": best_algo,
        "version_tag": best_row["version_tag"],
        "artifact_filename": artifact_rel,
        "artifact_bytes": artifact_size,
        "dataset_origin": DATASET_ORIGIN,
        "dataset_license": DATASET_LICENSE,
        "feature_count": len(prepared.feature_columns),
        "class_count": n_classes,
        "trained_at": evaluated_at.isoformat(),
    }
    (trained_dir / "active_manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")

    eval_report = {
        "models_trained": True,
        "active_model": best_algo,
        "dataset_info": {
            "source_name": DATASET_ORIGIN,
            "source_license": DATASET_LICENSE,
            "raw_row_count": prepared.audit_summary["raw_row_count"],
            "cleaned_row_count": prepared.audit_summary["cleaned_row_count"],
            "feature_count": prepared.audit_summary["feature_count"],
            "class_count": prepared.audit_summary["class_count"],
            "train_split_count": prepared.audit_summary["train_split_count"],
            "test_split_count": prepared.audit_summary["test_split_count"],
            "split_ratio": prepared.audit_summary["split_ratio"],
            "evaluation_timestamp": evaluated_at.isoformat(),
            "limitations": prepared.audit_summary["limitations"],
        },
        "audit_details": prepared.audit_summary,
        "models": model_rows,
        "confusion_matrix_sample": {
            "labels": top_labels,
            "matrix": cm_top10.tolist(),
            "note": f"Confusion counts for the 10 most supported held-out test classes using {best_algo}.",
        },
        "class_performance": class_perf_all[:40],
    }
    (trained_dir / "evaluation_report.json").write_text(json.dumps(eval_report, indent=2), encoding="utf-8")

    _save_evaluation_plots(version_dir, model_rows, top_labels, cm_top10)

    # Sync model versions, metrics, and dataset symptom catalog into SQLite
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        db.query(ModelMetric).delete()
        db.query(ModelVersion).delete()
        db.flush()

        for row in model_rows:
            mv = ModelVersion(
                version_tag=row["version_tag"],
                algorithm_name=row["algorithm_name"],
                is_active=row["is_active"],
                dataset_version=DATASET_ORIGIN[:115],
                feature_count=len(prepared.feature_columns),
                class_count=n_classes,
                trained_at=evaluated_at,
                artifact_path=artifact_rel if row["is_active"] else "benchmarked_only",
                metadata_json=json.dumps(
                    {
                        "cv_accuracy": row["cv_accuracy_mean"],
                        "cv_f1_macro": row["cv_f1_macro_mean"],
                        "artifact_bytes": artifact_size if row["is_active"] else None,
                    }
                ),
            )
            db.add(mv)
            db.flush()
            db.add(
                ModelMetric(
                    model_version_id=mv.id,
                    split_type=row["split_type"],
                    accuracy=row["accuracy"],
                    precision_macro=row["precision_macro"],
                    recall_macro=row["recall_macro"],
                    f1_macro=row["f1_macro"],
                    precision_weighted=row["precision_weighted"],
                    recall_weighted=row["recall_weighted"],
                    f1_weighted=row["f1_weighted"],
                    metrics_payload_json=json.dumps(row),
                    evaluated_at=evaluated_at,
                )
            )
        db.commit()
        sync_symptoms_from_columns(db, prepared.feature_columns)
    finally:
        db.close()

    print(
        f"[train] Completed. Winning model: {best_algo} ({best_row['version_tag']}) | "
        f"Artifact size: {artifact_size / 1024:.1f} KB",
        flush=True,
    )
    return eval_report


if __name__ == "__main__":
    train_and_evaluate()
