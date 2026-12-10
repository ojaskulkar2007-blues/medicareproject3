# MediCare REST API Documentation

Base URL (local dev): `http://127.0.0.1:8000/api`  
Interactive OpenAPI docs (local development only, `MEDICARE_ENV=development`): `http://127.0.0.1:8000/docs` (`/docs`, `/redoc`, and `/openapi.json` are disabled automatically in `production`).

---

## 1. Public Endpoints

### `GET /api/health`
Returns service readiness, database status, whether ML artifacts are loaded (`ml_ready`), active model name, and catalog counts.

### `GET /api/symptoms`
Query params:
- `category` (optional): `General | Respiratory | Digestive | Neurological | Skin | Musculoskeletal | Cardiovascular`
- `q` (optional): substring filter against symptom column names

Returns `{ "items": [...], "total": int }`.

### `GET /api/diseases` & `GET /api/diseases/{slug}`
Lists curated educational disease guides with search (`q`), category (`category`), and A–Z (`letter`) filtering, or returns full detail (`overview`, `common_symptoms`, `causes`, `risk_factors`, `when_to_seek_care`, `references`, `last_reviewed_at`).

### `GET /api/models`
Returns registered model versions and active classifier status.

### `GET /api/analytics`
Returns held-out evaluation metrics loaded strictly from `evaluation_report.json` (`models_trained`, `dataset_info`, `models`, `confusion_matrix_sample`, `class_performance`). When untrained, returns `models_trained: false` with empty arrays.

### `POST /api/predict`
Rate limit: `30/minute`.

Request body:
```json
{
  "symptoms": ["headache", "fatigue", "nausea"],
  "context": {
    "duration": "1-3 days",
    "severity": "moderate",
    "frequency": "Intermittent",
    "emergency_region": "IN"
  }
}
```

Response includes:
- `validated_symptoms` & `unsupported_symptoms`
- `emergency_notice` (evaluated independently prior to ML inference)
- `result_status`: `ranked | insufficient_information | emergency_flagged`
- `abstention_reason` (if low signal or low margin)
- `predictions`: up to 5 ranked conditions with uncalibrated `model_score`, `matched_symptoms`, and `explanation`
- `limitations` & `safety_notice`

### `POST /api/feedback`
Rate limit: `10/minute`. Persists validated user feedback (`category`, `subject`, `message`, `rating`).

### `GET /api/insights` & `POST /api/assistant/explain`
Serves curated preventive health modules/FAQs and a safeguarded educational terminology helper that never diagnoses, prescribes, or overrides emergency notices.

---

## 2. Optional Authentication & Account Endpoints

Sessions use `HttpOnly`, `SameSite=Lax` cookies backed by HMAC-hashed tokens in `user_sessions`.

- `POST /api/auth/register` — Create optional user account (`201 Created`)
- `POST /api/auth/login` — Authenticate and issue session cookie (`200 OK`)
- `POST /api/auth/logout` — Revoke server session & clear cookie (`200 OK`)
- `GET /api/auth/me` — Return active user or `{ "user": null }`
- `GET /api/account/history` — List authenticated user's past prediction sessions (`401` if unauthenticated)
- `DELETE /api/account/history` — Clear all saved prediction sessions for authenticated user
- `PATCH /api/account/profile` — Update display name and emergency region preference
- `DELETE /api/account` — Permanently delete user account, sessions, and history
