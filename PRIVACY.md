# Privacy Notice — MediCare

**Effective Date:** December 2026  
**Classification:** Educational Prototype

## 1. Data Minimization

- **Anonymous Core Experience:** The Symptom Checker, Prediction Results, Disease Library, and ML Analytics features operate fully without requiring registration or login.
- **No Unnecessary Personal Identifiers:** MediCare intentionally avoids collecting age, biological sex, phone numbers, home addresses, or government IDs during symptom selection.
- **ML Input Separation:** Only validated dataset symptom indicators feed the machine learning feature vector. Optional duration, severity, and notes are used solely for independent emergency screening and user summary formatting.

## 2. Optional User Accounts

If you choose to create an optional account:
- We store your display name, normalized email, Argon2id password hash, preferred emergency contact region, and saved symptom analysis sessions so you can revisit them.
- We do not sell, share, or expose personal health records to third parties or server application logs.

## 3. User Controls & Deletion Rights

- **Clear History:** Signed-in users can permanently delete all saved analysis sessions from **Privacy & Settings** (`DELETE /api/account/history`).
- **Delete Account:** Signed-in users can permanently delete their account, active sessions, and saved history (`DELETE /api/account`).
- **Local Browser Storage:** Current session summaries are stored in `sessionStorage` for navigation convenience and cleared automatically when closing the browser tab or clicking **New Analysis**.

## 4. Regulatory Disclaimer

MediCare is designed with privacy-conscious engineering principles but is an educational research prototype and does not claim formal regulatory certification (such as HIPAA or GDPR compliance) without independent organizational audit.
