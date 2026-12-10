# MediCare System Architecture

## 1. High-Level Overview

MediCare follows a decoupled three-tier monorepo architecture separating the React client, FastAPI REST API, SQLAlchemy persistence layer, and offline Scikit-learn training/evaluation pipeline.

```text
[React + Vite + TypeScript UI]
       │  HTTPS / REST JSON (Cookie Session Auth)
       ▼
[FastAPI Application]
  ├── Independent Red-Flag Safety Engine (Pre-ML)
  ├── SlowAPI Rate Limiter & Safe Request Logging
  ├── Pydantic v2 Schema Validation
  ├── ModelRegistryService (Joblib Artifact + Vocabulary Alignment)
  └── SQLAlchemy 2.x ORM ──► SQLite (Dev) / MySQL (Production Target)
```

## 2. Core Components

- **Frontend (`frontend/`)**:
  - React 19, TypeScript, Vite 8, Tailwind CSS v4, Framer Motion 15, Recharts 3, React Hook Form + Zod.
  - Route-based lazy code splitting (`React.lazy` + `Suspense`) for fast initial load.
  - Client-side immediate red-flag screening mirrors backend rules so urgent warnings never wait for network latency.
- **Backend (`backend/app/`)**:
  - FastAPI application with centralized validation and internal error handlers.
  - Argon2id (`argon2-cffi`) password hashing and keyed HMAC-SHA256 session tokens stored in `user_sessions`.
  - MySQL-compatible column specifications (`String(N)` lengths, explicit foreign key `ondelete` constraints, standard SQL types) managed with Alembic migrations (`backend/alembic/`).
- **Machine Learning (`backend/app/ml/`)**:
  - `fetch_dataset.py`: Downloads verified public data and records SHA-256 checksums.
  - `pipeline.py`: Audits missing values, deduplicates exact rows before splitting, removes zero-variance features, filters under-supported rare labels, and produces reproducible stratified train/test splits.
  - `train.py`: Compares `DecisionTreeClassifier`, `RandomForestClassifier`, and `BernoulliNB`, selects the winning classifier using balanced held-out Macro/Weighted F1 & Top-3 accuracy, generates evaluation plots, and persists `active_model.joblib`, `active_manifest.json`, and `evaluation_report.json`.
