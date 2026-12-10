# MediCare Dataset Information & Audit Report

## 1. Provenance & Licensing

- **Original Dataset:** *Disease and symptoms dataset 2023*
- **Author / DOI:** Bran Stark — Mendeley Data (`DOI: 10.17632/2cxccsxydc.1`)
- **Original License:** Creative Commons Attribution 4.0 International (`CC BY 4.0`)
- **Clean Distribution Source:** Hugging Face [`dhivyeshrk/Disease-Symptom-Extensive-Clean`](https://huggingface.co/datasets/dhivyeshrk/Disease-Symptom-Extensive-Clean) (`Final_Augmented_dataset_Diseases_and_Symptoms.csv`)
- **Distribution License:** `MIT License`
- **Acquisition Script:** `backend/app/ml/fetch_dataset.py` (records byte size and SHA-256 checksum in `backend/datasets/dataset_manifest.json`)

---

## 2. Schema & Exploratory Audit Findings

An automated audit was executed against the downloaded CSV (`sha256: 8de90603ebada467fc2703db2ee4292856e52d64e94982ef926df22fa0c21320`):

| Metric | Observed Value |
| :--- | ---: |
| Raw rows | `246,945` |
| Raw columns | `378` (`1` target `diseases` + `377` binary symptom indicators) |
| Missing values (`NaN`) | `0` |
| Exact duplicate rows | `57,298` (`23.2%` of raw rows) |
| Deduplicated rows | `189,647` |
| Zero-variance symptom columns (all `0`) | `49` (`328` active non-zero features retained) |
| Raw unique disease labels | `773` |
| Deduplicated class frequency range | `1` to `1,219` rows (median `77`) |
| Rare classes with `< 15` unique rows | `227` (`115` classes had `< 5` rows, including singletons) |
| Evaluated classes (`>= 15` unique rows) | `546` |

---

## 3. Documented Limitations & Leakage Prevention

1. **Duplicate / Augmented Record Leakage Risk:** Because `57,298` exact duplicate rows exist in the raw CSV, splitting prior to deduplication causes identical symptom combinations to appear in both training and held-out test sets, inflating accuracy artificially. MediCare deduplicates strictly **before** stratified splitting.
2. **Dead / Zero-Variance Features:** `49` columns (such as `pus in sputum`, `underweight`, `arm cramps or spasms`, `pus in urine`) contain exclusively `0` across the entire dataset and carry zero predictive signal. They are filtered cleanly from the active feature space (`328` active symptoms).
3. **Class Imbalance & Rare Labels:** `227` conditions had fewer than `15` unique profiles after deduplication (many with only `1`–`4` samples). These under-supported labels are excluded from supervised classification and documented openly rather than silently overfit.
4. **Synthetic / Binary Feature Scope:** Records reflect augmented tabular co-occurrence profiles containing binary presence (`0`/`1`) flags only—omitting symptom onset timing, severity, clinical measurements, lab results, and patient demographics.
