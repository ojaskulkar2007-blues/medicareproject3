# MediCare — Project Specification & Implementation Plan

> **Product:** MediCare — AI-Based Disease Prediction System Using Machine Learning  
> **Tagline:** *Understand Your Symptoms. Make Informed Health Decisions.*  
> **Classification:** Educational Healthcare Awareness & ML Decision-Support Prototype (Not a diagnostic medical device)  
> **Repository:** `D:\EDI\MEDICARE` (`https://github.com/Om290908/MediCare.git`)

---

## 1. Product Mission & Medical Safety Charter

MediCare is an AI-powered healthcare awareness platform designed to help individuals explore how machine learning models map combinations of clinical symptoms to possible health conditions, read verified educational disease references, inspect transparent ML evaluation metrics, and recognize urgent warning signs that require immediate clinical care.

### Non-Negotiable Safety Principles
1. **Educational Boundary:** MediCare never confirms diagnoses, replaces licensed clinicians, prescribes treatments, or declares a user "healthy."
2. **Uncalibrated Score Transparency:** Classifier outputs are presented strictly as *model similarity/confidence scores* rather than calibrated clinical disease probabilities.
3. **Abstention & Out-of-Distribution Handling:** Inputs with insufficient symptoms, unsupported symptom terms, or low-margin predictions explicitly trigger an *insufficient-information / uncertain result* state rather than overconfident ranking.
4. **Independent Red-Flag Screening:** Urgent emergency red flags (e.g., severe chest pain, severe shortness of breath, sudden neurological deficit/weakness/slurred speech, loss of consciousness) trigger an immediate non-dismissible emergency care alert **independently of and prior to** ML inference, defaulting to Indian emergency services (`112` / `108`) with localized numbers (`911`, `999`, `000`, `112`).
5. **Privacy & Data Minimization:** Symptom analysis works fully without account creation. Sensitive demographic attributes (age, sex, full medical history) are not collected unless strictly required and explicitly justified. Server logs never record raw symptom arrays or personal health records.

---

## 2. Visual Identity & Design System ("Premium Clinical Intelligence")

### Aesthetic Direction
*Editorial Healthcare Meets Next-Generation AI* — calm, clinical trust paired with crisp architectural layout, asymmetric hero composition, purposeful Framer Motion transitions, and zero generic hospital templates.

### Colour Tokens
| Role | Token | Hex | Usage |
| :--- | :--- | :--- | :--- |
| Primary Deep | Midnight Navy | `#101D35` | Dark editorial sections, primary headings on light |
| Primary Ink | Deep Ink | `#17243B` | High-contrast body/headings, dark card surfaces |
| Primary Action | Royal Cobalt | `#355CEB` | Primary CTAs, active rings, chart primary series |
| Clinical Accent | Medical Teal | `#21A89A` | Secondary clinical accent, positive ML indicator |
| Canvas Light | Porcelain | `#F8F9F7` | Main application canvas |
| Elevated Light | Pure White | `#FFFFFF` | Cards, panels, modals |
| Subtle Surface | Soft Blue Grey | `#EFF3F8` | Secondary containers, table headers, chips |
| Canvas Dark | Dark Surface | `#111A2C` | Hero accent cards, dark analytics & architecture strips |
| Accent Soft | Mint | `#DFF5EE` | Positive educational badges & match highlights |
| Accent Soft | Ice Blue | `#E5EEFF` | Information callouts, active symptom chips |
| Accent Soft | Warm Sand | `#F3EFE7` | Editorial medical disclaimer & reading panels |
| Status | Positive Green | `#15803D` | Informational positive status (paired with icons/text) |
| Status | Caution Amber | `#B45309` | Caution & low-confidence notices (paired with icons/text) |
| Status | Urgent Red | `#B91C1C` | Emergency red-flag alerts (never delayed by animation) |

### Typography
- **Headings:** `Manrope` (600, 700, 800) with tight editorial tracking
- **UI & Body:** `Inter` (400, 500, 600) with tabular numerals for ML metrics
- **Editorial Subheads:** `DM Sans` (500, 700) for metadata tags and clinical callouts

### Motion & Accessibility Rules
- Powered by `Framer Motion` wrapped in `<MotionConfig reducedMotion="user">`.
- Route transitions, staggered section reveals, interactive chip springs, and step-synchronized AI analysis progress.
- **Safety Exception:** Emergency red-flag warnings render instantaneously with zero entrance delay and never animate out of view.
- WCAG 2.2 AA compliance: semantic landmarks, visible focus rings, ARIA live regions, keyboard navigation, and non-color-only status indicators.

---

## 3. Information Architecture (13 Routes)

1. `/` — **Home**: Asymmetric editorial hero with custom medical-intelligence visual, trust & safety strip, 4-step workflow, feature showcase, ML pipeline diagram (`Input → Preprocessing → Classification → Ranking → Results`), final CTA, and comprehensive footer.
2. `/symptom-checker` — **Symptom Checker**: Two-column desktop layout (stacked mobile) with dataset-backed symptom search, 7 clinical category filters, selected symptom chips, duration/severity/frequency context (explicitly marking which fields feed the ML vector vs educational guidance), independent red-flag screening, and multi-stage real-API analysis view.
3. `/results` (and `/results/:sessionId`) — **Prediction Results**: Ranked top-5 (or fewer if low support) ML predictions with uncalibrated model scores, matched symptom overlap, model metadata, abstention/uncertainty notices, clinical limitations, and educational symptom summary download (Markdown/JSON/printable view clearly labeled as non-diagnostic).
4. `/diseases` & `/diseases/:slug` — **Disease Library**: Searchable, category-filtered, A–Z browsable condition encyclopedia backed by curated verified WHO/NHS/CDC references with source URLs and review dates.
5. `/analytics` — **Model Analytics**: Real evaluation metrics loaded exclusively from trained model metadata (Decision Tree, Random Forest, Bernoulli Naive Bayes): accuracy, macro/weighted precision, recall, F1, confusion matrix view, class-wise breakdown, dataset split stats, and informative empty state if artifacts are absent.
6. `/insights` — **Health Insights**: Preventive health guidance, symptom literacy modules, FAQs, and an educational Medical Terminology & Navigation Assistant (non-diagnostic, backend-guarded, clearly labeled).
7. `/about` — **About MediCare**: Methodology, limitations, ethical framework, and open-source dataset provenance.
8. `/contact` — **Contact / Feedback**: Validated feedback submission connected to `POST /api/feedback` and SQLite persistence.
9. `/login` — **Login**: Optional user authentication form.
10. `/register` — **Registration**: Optional account creation with consent & data minimization notice.
11. `/dashboard` — **User Dashboard**: Authenticated user's analysis history, timestamps, selected symptom sets, and quick re-open of saved educational summaries.
12. `/profile` — **User Profile**: Account metadata, saved summary overview, password update.
13. `/settings` (+ `/privacy`, `/terms`, `/disclaimer`) — **Privacy & Settings**: Emergency region localization, clear analysis history, account deletion, and policy disclosures.

---

## 4. Technical Stack & Monorepo Structure

### Stack
- **Frontend:** React 19, Vite, TypeScript, Tailwind CSS, Framer Motion, React Router, Lucide React, Recharts, React Hook Form, Zod, Vitest, React Testing Library.
- **Backend:** Python 3.14, FastAPI, Pydantic v2, Uvicorn, SlowAPI rate limiting, Argon2 password hashing (`argon2-cffi`), HTTPX + Pytest.
- **Database:** SQLAlchemy 2.x + Alembic migrations on SQLite (`medicare.db`) designed with standard SQL types/foreign keys/indexes compatible with future MySQL migration.
- **Machine Learning:** Scikit-learn, Pandas, NumPy, Joblib, Matplotlib, Seaborn.

### Directory Layout
```text
D:\EDI\MEDICARE\
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── app/
│   │   ├── animations/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── types/
│   │   └── utils/
│   ├── package.json
│   └── vite.config.ts
├── backend/
│   ├── alembic/
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── database/
│   │   ├── ml/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   ├── utils/
│   │   └── main.py
│   ├── datasets/
│   ├── trained_models/
│   ├── tests/
│   ├── alembic.ini
│   └── requirements.txt
├── docs/
│   ├── architecture.md
│   ├── api-documentation.md
│   ├── ml-methodology.md
│   └── dataset-information.md
├── .env.example
├── .gitignore
├── PRIVACY.md
├── PROJECT_SPECIFICATION.md
├── README.md
└── SECURITY.md
```

---

## 5. Dataset & Machine Learning Pipeline Strategy

### Verified Public Dataset
- **Primary Source:** Mendeley Data — *"Disease and symptoms dataset 2023"* (`DOI: 10.17632/2cxccsxydc.1`, License: CC BY 4.0) mirrored cleanly at Hugging Face `dhivyeshrk/Disease-Symptom-Extensive-Clean` (`Final_Augmented_dataset_Diseases_and_Symptoms.csv`, License: MIT).
- **Schema:** 383 columns — `diseases` target label + 382 binary symptom indicator columns (`0`/`1`).
- **Acquisition & Git Policy:** Because the unmodified raw CSV is ~191 MB (exceeding GitHub's 100 MB file limit), `backend/datasets/raw/` is excluded via `.gitignore` and reproduced deterministically via `backend/app/ml/fetch_dataset.py`, which logs source URL, license, and SHA-256 checksum.

### Rigorous ML Hygiene
1. **Audit Before Training:** Report raw row count, missing values, exact duplicate rows, class imbalance (minimum/median/max samples per disease), and flag ultra-rare/under-supported labels.
2. **Leakage-Free Deduplication & Split:** Deduplicate exact feature+label records before splitting (or report both raw and deduplicated evaluations transparently), filter/document classes below minimum stratified split support, and enforce identical symptom vocabulary & normalization in training and inference.
3. **Models Compared:** `DecisionTreeClassifier`, `RandomForestClassifier`, and `BernoulliNB` (chosen specifically for binary `0`/`1` symptom presence vectors).
4. **Evaluation & Artifacts:** Stratified train/test split + k-fold cross-validation where supported; compute Accuracy, Macro & Weighted Precision/Recall/F1, Confusion Matrix, and top-k accuracy. Persist versioned artifacts (`joblib`), preprocessing vocabulary schema, training config, dataset hash, and full evaluation JSON/plots under `backend/trained_models/v1/` (kept compact via depth/leaf regularization and documented checksums).

---

## 6. Database & API Architecture

### Database Tables (`SQLAlchemy` + `Alembic`, MySQL-compatible)
- `users`: `id`, `email` (unique), `full_name`, `password_hash`, `preferred_emergency_region`, `created_at`, `updated_at`, `is_active`
- `user_sessions`: `id`, `user_id` (FK), `token_hash` (unique indexed), `expires_at`, `created_at`, `revoked_at`
- `symptom_catalog`: `id`, `slug` (unique), `display_name`, `dataset_column`, `category`, `is_red_flag`, `description`, `created_at`
- `disease_catalog`: `id`, `slug` (unique), `name`, `category`, `overview`, `common_symptoms_json`, `causes_json`, `risk_factors_json`, `when_to_seek_care`, `references_json`, `last_reviewed_at`, `in_ml_model`
- `model_versions`: `id`, `version_tag` (unique), `algorithm_name`, `is_active`, `dataset_version`, `feature_count`, `class_count`, `trained_at`, `artifact_path`, `metadata_json`
- `model_metrics`: `id`, `model_version_id` (FK), `split_type`, `accuracy`, `precision_macro`, `recall_macro`, `f1_macro`, `precision_weighted`, `recall_weighted`, `f1_weighted`, `metrics_payload_json`, `evaluated_at`
- `prediction_sessions`: `id`, `session_uuid` (unique), `user_id` (nullable FK), `model_version_id` (nullable FK), `selected_symptoms_json`, `context_metadata_json`, `emergency_triggered`, `abstention_triggered`, `created_at`
- `prediction_results`: `id`, `prediction_session_id` (FK), `rank`, `disease_name`, `disease_slug`, `model_score`, `matched_symptoms_json`, `explanation`
- `feedback`: `id`, `user_id` (nullable FK), `category`, `subject`, `message`, `rating`, `created_at`

### Core REST Endpoints
- `GET /api/health` — Service health, DB readiness, ML artifact status
- `GET /api/symptoms` — Validated symptom catalog (filterable by category/query)
- `GET /api/diseases` & `GET /api/diseases/{slug}` — Curated disease knowledge library
- `GET /api/models` — Trained model registry & metadata
- `GET /api/analytics` — Real held-out test metrics, confusion matrix summary, dataset stats
- `POST /api/predict` — Symptom validation, independent emergency check, ML inference & ranked educational output
- `POST /api/feedback` — Validated user feedback persistence
- `GET /api/insights` & `POST /api/assistant/explain` — Educational health modules & safe terminology helper
- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- `GET /api/account/history`, `DELETE /api/account/history`, `PATCH /api/account/profile`, `DELETE /api/account`

---

## 7. Phased Implementation Plan & Status

| Phase | Scope | Status |
| :--- | :--- | :--- |
| **Phase 1** | Repository inspection, toolchain verification, dataset provenance & plan | **Completed** |
| **Phase 2** | Design system tokens, typography, layouts, components, Framer Motion primitives | **Completed** |
| **Phase 3** | Frontend 13 pages, custom hero/clinical assets, responsive & accessible UI | **Completed** |
| **Phase 4** | FastAPI app, SQLAlchemy models, Alembic migrations, auth, security middleware | **Completed** |
| **Phase 5** | Dataset fetch/audit, preprocessing, Decision Tree / Random Forest / Naive Bayes training | **Completed** |
| **Phase 6** | Full React–FastAPI integration, real ML inference, live history & analytics | **Completed** |
| **Phase 7** | Independent emergency red-flag system, privacy/security docs & hardening | **Completed** |
| **Phase 8** | Pytest, Vitest, Playwright/browser visual QA across viewports, defect fixes | **Completed** |
| **Phase 9** | Complete documentation, file verification, Git diff review & push preparation | **Completed** |
