# Security Policy — MediCare

## Scope & Security Controls

MediCare treats user-selected symptoms and account data as sensitive information and enforces defense-in-depth controls across the frontend, API, database, and ML layers:

1. **Authentication & Session Management**
   - Passwords are hashed exclusively with **Argon2id** (`argon2-cffi`).
   - Session tokens are cryptographically random (`secrets.token_urlsafe(32)`) and stored in `user_sessions` only as keyed **HMAC-SHA256** digests using `MEDICARE_SECRET_KEY`.
   - Cookies are set `HttpOnly`, `SameSite=Lax`, with configurable `Secure` transport flag (`MEDICARE_COOKIE_SECURE=true` in HTTPS production).
   - Server-side expiration and revocation checks govern all `/api/account/*` endpoints.

2. **Input Validation & Injection Protection**
   - All request payloads are validated strictly via **Pydantic v2** schemas on the server and **Zod** on the client.
   - Database queries use **SQLAlchemy 2.x parameterized ORM queries**, preventing SQL injection.
   - React JSX auto-escaping and strict output rendering prevent cross-site scripting (XSS).

3. **Rate Limiting, CORS & Safe Logging**
   - `SlowAPI` enforces per-IP rate limits on prediction, authentication, feedback, and assistant endpoints.
   - CORS origins are explicitly restricted via `MEDICARE_CORS_ORIGINS`.
   - Request logging (`SafeRequestLoggingMiddleware`) logs HTTP method, path, status code, and latency only—**never raw symptom arrays, notes, emails, or passwords**.

4. **Trusted ML Artifact Loading**
   - Model artifacts are loaded strictly from `backend/trained_models/` verified against `active_manifest.json` path boundaries to prevent path traversal or loading untrusted serialized files.

5. **Production Surface Hardening & Secrets Management**
   - Setting `MEDICARE_ENV=production` automatically disables interactive Swagger UI (`/docs`), ReDoc (`/redoc`), and `/openapi.json` (`404 Not Found`) while preserving all `/api/*` endpoints.
   - Never commit `.env`, API keys, database files (`*.db`), or user records to version control. Use `.env.example` as a template.

## Reporting Security Issues

Please open a private security report or contact the repository maintainers before disclosing potential vulnerabilities publicly. Note that MediCare is an educational prototype and does not claim formal HIPAA, GDPR, or clinical regulatory certification without dedicated legal/compliance assessment.
