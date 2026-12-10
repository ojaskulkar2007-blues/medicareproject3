"""ML pipeline tests covering preprocessing, deduplication, leakage prevention, and inference."""

from pathlib import Path
import tempfile
import pandas as pd
import pytest

from app.ml.pipeline import load_and_prepare_dataset, normalize_symptom_name


def test_symptom_normalization():
    assert normalize_symptom_name("  Sharp_Chest-Pain ") == "sharp chest pain"
    assert normalize_symptom_name("SHORTNESS_OF_BREATH") == "shortness of breath"


def test_dataset_deduplication_and_rare_class_filtering():
    rows = []
    # 20 rows for Asthma (with duplicates!)
    for i in range(18):
        rows.append({
            "diseases": "Asthma",
            "cough": 1,
            "wheezing": 1,
            "shortness_of_breath": 1 if i % 2 == 0 else 0,
            "fever": 1 if i % 3 == 0 else 0,
            "headache": 1 if i % 4 == 0 else 0,
            "fatigue": 1 if i % 5 == 0 else 0,
        })
    # Add 4 exact duplicates of Asthma row 0 — must be deduplicated cleanly
    for _ in range(4):
        rows.append(dict(rows[0]))

    # Add distinct combinations for Migraine
    for i in range(16):
        rows.append({
            "diseases": "Migraine",
            "cough": 0,
            "wheezing": 0,
            "shortness_of_breath": 1 if i % 4 == 0 else 0,
            "fever": 1 if i % 5 == 0 else 0,
            "headache": 1,
            "fatigue": 1 if i % 2 == 0 else 0,
            "dizziness": 1 if i % 3 == 0 else 0,
            "nausea": 1 if (i // 3) % 2 == 0 else 0,
        })

    # Rare disease (< min_class_samples) must be dropped cleanly
    rows.append({
        "diseases": "Ultra Rare Label",
        "cough": 1,
        "wheezing": 0,
        "shortness_of_breath": 0,
        "fever": 0,
        "headache": 0,
        "fatigue": 0,
    })

    df = pd.DataFrame(rows).fillna(0)
    with tempfile.TemporaryDirectory() as tmpdir:
        csv_path = Path(tmpdir) / "sample.csv"
        df.to_csv(csv_path, index=False)

        prepared = load_and_prepare_dataset(csv_path, min_class_samples=5, test_size=0.25)
        assert prepared.audit_summary["exact_duplicates_removed"] >= 4
        assert prepared.audit_summary["dropped_rare_classes_count"] == 1
        assert set(prepared.label_encoder.classes_) == {"asthma", "migraine"}
        assert "sharp chest pain" not in prepared.feature_columns
        assert len(prepared.X_train) + len(prepared.X_test) == prepared.audit_summary["cleaned_row_count"]


def test_trained_model_bundle_reproducibility_and_ranking():
    from app.services.ml_inference import model_registry

    assert model_registry.reload() is True
    assert len(model_registry.feature_columns) == 328

    out1 = model_registry.predict(["cough", "fever", "shortness of breath"], top_k=5)
    out2 = model_registry.predict(["cough", "fever", "shortness of breath"], top_k=5)
    assert out1["predictions"] == out2["predictions"]
    assert 1 <= len(out1["predictions"]) <= 5
    scores = [p["model_score"] for p in out1["predictions"]]
    assert scores == sorted(scores, reverse=True)

    # Out-of-distribution / completely unknown symptoms
    ood = model_registry.predict(["totally_unsupported_symptom_123"])
    assert ood["abstention_triggered"] is True
    assert ood["predictions"] == []


def test_duplicate_normalized_columns_collapse_under_pandas_3():
    rows = []
    for i in range(6):
        rows.append(
            {
                "diseases": "Flu",
                "headache": 1,
                "Headache_": 0,
                "fever": 1 if i % 2 == 0 else 0,
                "cough": 1 if i % 3 == 0 else 0,
            }
        )
    for i in range(6):
        rows.append(
            {
                "diseases": "Migraine",
                "headache": 0,
                "Headache_": 1,
                "fever": 0,
                "cough": 1 if i % 2 == 0 else 0,
                "nausea": 1 if i % 3 == 0 else 0,
            }
        )
    df = pd.DataFrame(rows).fillna(0)
    with tempfile.TemporaryDirectory() as tmpdir:
        csv_path = Path(tmpdir) / "dup_cols.csv"
        df.to_csv(csv_path, index=False)
        prepared = load_and_prepare_dataset(csv_path, min_class_samples=2, test_size=0.3)
        assert prepared.feature_columns.count("headache") == 1
        assert int(prepared.X_train.shape[1]) == len(prepared.feature_columns)
