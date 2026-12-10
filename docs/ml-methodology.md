# MediCare Machine Learning Methodology

## 1. Preprocessing & Feature Representation

- **Input Representation:** Each symptom selection is normalized (`strip().lower().replace("_", " ").replace("-", " ")`) and aligned against the exact `328` active non-zero binary (`0`/`1`) feature columns saved inside `active_model.joblib`.
- **Leakage Prevention:**
  - `57,298` exact duplicate feature-label rows were removed *before* train/test splitting.
  - Stratified splitting (`80%` train = `150,740` rows, `20%` held-out test = `37,686` rows) ensures identical class proportions across all `546` evaluated conditions.
  - Per-condition typical symptom profiles used for prediction explanation are computed exclusively from the training split.

---

## 2. Models Evaluated

| Algorithm | Hyperparameters | Held-Out Accuracy | Macro Precision | Macro Recall | Macro F1 | Weighted F1 | Top-3 Accuracy | 3-Fold CV Acc |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Decision Tree** | `max_depth=120, min_samples_leaf=2` | `66.73%` | `68.59%` | `51.60%` | `56.98%` | `71.23%` | `73.07%` | `66.48%` |
| **Random Forest** | `n_estimators=25, max_depth=85, min_samples_leaf=2` | `79.84%` | `82.49%` | `70.36%` | `74.09%` | `79.59%` | `92.95%` | `80.03%` |
| **Bernoulli Naive Bayes (Selected)** | `alpha=0.1` | **`84.39%`** | **`86.21%`** | **`79.47%`** | **`81.13%`** | **`84.51%`** | **`95.30%`** | **`84.08%`** |

### Why Bernoulli Naive Bayes Won
Because every clinical feature is a sparse binary presence vector (`~5.4` active symptoms per record across `328` dimensions and `546` classes), `BernoulliNB` explicitly models both symptom presence (`1`) and absence (`0`) likelihoods across all dimensions simultaneously without greedy tree-depth truncation. It achieved the highest held-out **Macro F1 (`81.13%`)**, **Weighted F1 (`84.51%`)**, and **Top-3 Accuracy (`95.30%`)**, while serializing cleanly to `88.0 KB` (`v1/active_model.joblib`).

---

## 3. Prediction Ranking, Uncertainty & Abstention

- **Uncalibrated Scores:** Output values from `predict_proba` are explicitly labeled as **Uncalibrated Model Scores** rather than medical probabilities.
- **Abstention Guard:**
  - Zero matched symptoms -> returns `insufficient_information` with empty prediction list.
  - Single symptom input (`< 2` validated symptoms) -> triggers an explicit uncertainty notice explaining single-symptom overlap.
  - Top score `< 0.08` -> triggers low-confidence abstention guidance.
- **Independent Emergency Guard:** Red-flag screening runs prior to ML vector encoding and is never delayed or overridden by classifier outputs.
