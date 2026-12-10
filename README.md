# MediCare — AI-Based Disease Prediction System Using Machine Learning

> **Understand Your Symptoms. Make Informed Health Decisions.**  
> *An educational healthcare awareness & machine learning platform powered by React, TypeScript, FastAPI, Scikit-learn, and SQLAlchemy.*

---

## 1. Project Overview

MediCare is an AI-powered healthcare awareness platform designed to help users explore symptom combinations using real supervised machine learning, inspect transparent evaluation metrics, read verified educational condition profiles, and recognize urgent warning signs that require immediate clinical care.

> **Important Educational Boundary:** MediCare is an **educational prototype, not a diagnostic medical device**. It does not confirm diagnoses, prescribe treatments, replace licensed physicians, or claim clinical validation.

---

## 2. Main Features

- **Symptom Analysis Workbench (`/symptom-checker`)**: Searchable dataset-backed symptom catalog (`328` validated features across `7` clinical categories), animated symptom chips, completeness indicator, and context transparency (zero invasive demographic collection).
- **Independent Emergency Red-Flag Screening**: Instant pre-ML warning system for critical signs (chest pain, breathing difficulty, fainting, seizures, focal weakness, bleeding) with localized emergency services (India `112 / 108` default, plus `US 911`, `UK 999`, `EU 112`, `AU 000`).
- **Prediction Results Dashboard (`/results`)**: Up to 5 ranked educational outputs with uncalibrated model scores, matched symptom overlap, abstention/uncertainty notices, and downloadable educational Markdown summaries.
- **Disease Knowledge Library (`/diseases`)**: Searchable, category-filtered, A–Z browsable condition encyclopedia citing verified **WHO** and **NHS** references with review dates.
- **ML Performance Analytics (`/analytics`)**: Real held-out test metrics (`Accuracy`, `Macro/Weighted Precision`, `Recall`, `F1`, `Top-3 Accuracy`, 3-fold CV), interactive Recharts comparisons, confusion matrix heatmap sample, class-wise table, and documented dataset limitations.
- **Health Insights & Terminology Assistant (`/insights`)**: Preventive health literacy modules, FAQs, and a safeguarded educational terminology guide.
- **Optional Accounts & Privacy Controls (`/login`, `/register`, `/dashboard`, `/profile`, `/settings`)**: Argon2id authentication, HTTPOnly expiring sessions, analysis history, clear history, and permanent account deletion.

---

## 3. Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 8, TypeScript, Tailwind CSS v4, Framer Motion 15, React Router 7, Lucide React, Recharts 3, React Hook Form, Zod |
| **Backend** | Python 3.14, FastAPI, Pydantic v2, Uvicorn, SlowAPI, Argon2 (`argon2-cffi`) |
| **Machine Learning** | Scikit-learn (`DecisionTreeClassifier`, `RandomForestClassifier`, `BernoulliNB`), Pandas, NumPy, SciPy Sparse, Joblib, Matplotlib, Seaborn |
| **Database** | SQLite (initial local persistence), SQLAlchemy 2.x ORM, Alembic migrations (MySQL-compatible schema) |
| **Testing** | Vitest, React Testing Library, Playwright (E2E & responsive QA), Pytest, HTTPX |

---

## 4. Folder Structure

```text
MediCare/
├── frontend/
│   ├── e2e/                     # Playwright full-stack E2E & responsive tests
│   ├── public/                  # Favicon & static public assets
│   ├── src/
│   │   ├── animations/          # Framer Motion variants & reduced-motion support
│   │   ├── assets/images/       # Local optimized WebP clinical photography
│   │   ├── components/          # UI primitives, layout shell, hero intelligence visual
│   │   ├── context/             # Auth & Analysis state providers
│   │   ├── hooks/               # Typed context hooks
│   │   ├── pages/               # 13+ route pages & Vitest specs
│   │   ├── services/            # Typed REST API client
│   │   ├── styles/              # Clinical Intelligence design tokens
│   │   ├── types/               # Shared TypeScript interfaces
│   │   └── utils/               # Independent red-flag logic & summary export
│   └── package.json
├── backend/
│   ├── alembic/                 # Database schema migrations
│   ├── app/
│   │   ├── api/routes/          # Public, auth, and account endpoints
│   │   ├── core/                # Config, Argon2/HMAC security, safe logging
│   │   ├── database/            # SQLAlchemy engine & session dependency
│   │   ├── ml/                  # Dataset fetcher, audit/preprocessing, training
│   │   ├── models/              # Normalized SQLAlchemy ORM entities
│   │   ├── schemas/             # Pydantic v2 validation schemas
│   │   ├── services/            # Emergency screening, knowledge base, ML loader, assistant
│   │   └── main.py              # FastAPI app entry point
│   ├── datasets/                # Dataset manifest & download instructions
│   ├── trained_models/          # Evaluation JSONs, plots & versioned model bundles
│   ├── tests/                   # Pytest API & ML test suites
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

## 5. Prerequisites

- **Node.js** `>= 22` and `npm`
- **Python** `>= 3.12` (tested on Python `3.14.7`)
- **Git**

---

## 6. Installation

Clone the repository and copy the environment template:

```bash
git clone https://github.com/Om290908/MediCare.git
cd MediCare
cp .env.example .env
```

*(On Windows PowerShell: `Copy-Item .env.example .env`)*  
Update `MEDICARE_SECRET_KEY` in `.env` with a strong random secret before production use.

---

## 7. Frontend Setup

```bash
cd frontend
npm install
```

Run frontend unit tests, lint, or build:

```bash
npm run lint
npm test
npm run build
```

---

## 8. Backend Setup

```bash
cd backend
py -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m alembic upgrade head
```

*(On macOS/Linux, replace `.\.venv\Scripts\python.exe` with `./.venv/bin/python`.)*

Run backend & ML tests:

```bash
.\.venv\Scripts\python.exe -m pytest -v
```

---

## 9. Dataset Configuration

MediCare uses the publicly available **Mendeley Data *"Disease and symptoms dataset 2023"*** (`DOI: 10.17632/2cxccsxydc.1`, CC BY 4.0) via its MIT-licensed distribution (`dhivyeshrk/Disease-Symptom-Extensive-Clean`). Raw CSVs (>100 MB) are excluded from Git via `.gitignore` and reproduced deterministically:

```bash
cd backend
.\.venv\Scripts\python.exe -m app.ml.fetch_dataset
```

See [docs/dataset-information.md](docs/dataset-information.md) for full schema, duplicate audit (`57,298` exact duplicates removed), zero-variance feature pruning (`49` columns removed -> `328` active symptoms), and class-imbalance notes.

---

## 10. Model Training

Train, cross-validate, and compare **Decision Tree**, **Random Forest**, and **Bernoulli Naive Bayes** on the deduplicated 80/20 stratified split:

```bash
cd backend
.\.venv\Scripts\python.exe -u -m app.ml.train
```

Artifacts saved under `backend/trained_models/`:
- `v1/active_model.joblib` (`88.0 KB` winning **Bernoulli Naive Bayes** bundle)
- `active_manifest.json`
- `evaluation_report.json` (served by `GET /api/analytics`)
- `v1/model_comparison.png` & `v1/confusion_matrix_top10.png`

---

## 11. Running the Prediction API

```bash
cd backend
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

Interactive OpenAPI docs are available at `http://127.0.0.1:8000/docs` in local development (`MEDICARE_ENV=development`). Setting `MEDICARE_ENV=production` disables `/docs`, `/redoc`, and `/openapi.json` while keeping all `/api/*` endpoints active.

---

## 12. Running the Website

In a second terminal:

```bash
cd frontend
npm run dev -- --port 5173
```

Open `http://localhost:5173/` in your browser. Vite proxies `/api/*` calls seamlessly to `http://127.0.0.1:8000`.

---

## 13. API Documentation

Full endpoint contracts and payload schemas are documented in [docs/api-documentation.md](docs/api-documentation.md). Key endpoints:

- `GET /api/health`
- `GET /api/symptoms`
- `GET /api/diseases` & `GET /api/diseases/{slug}`
- `GET /api/models` & `GET /api/analytics`
- `POST /api/predict`
- `POST /api/feedback`
- `GET /api/insights` & `POST /api/assistant/explain`
- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- `GET /api/account/history`, `DELETE /api/account/history`, `PATCH /api/account/profile`, `DELETE /api/account`

---

## 14. GitHub Synchronization

Review local status and changes carefully before committing (never commit `.env`, `*.db`, `*.joblib`, or `datasets/raw/`):

```bash
git status
git diff --stat
git add .
git commit -m "Build MediCare platform: clinical UI, FastAPI backend, ML pipeline, and QA suite"
git push
```

---

## 15. Limitations

1. **Educational Prototype Only:** Outputs are uncalibrated classifier scores rather than clinical disease probabilities.
2. **Dataset Scope:** Trained on synthetic/augmented tabular symptom co-occurrence profiles (`546` classes with `>=15` unique rows; `227` ultra-rare classes excluded).
3. **Missing Clinical Context:** Does not evaluate vital signs, lab panels, imaging, medications, or longitudinal physical exams.
4. **Non-Exhaustive Emergency Detection:** Red-flag screening detects common urgent terms only and is not a comprehensive triage system.

---

## 16. Future Scope

- Probability calibration (e.g., isotonic/Platt calibration) on verified real-world clinical cohorts.
- Expanding the curated Disease Knowledge Library to cover all 546 modeled labels with clinician review.
- Migration from SQLite to managed MySQL/PostgreSQL with Alembic deployment pipelines.
- Multilingual symptom localization and WCAG AAA high-contrast theme options.
