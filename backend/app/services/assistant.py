"""Safe educational medical terminology and navigation helper (never diagnoses or prescribes)."""

import requests
from app.core.config import get_settings
from app.schemas.schemas import AssistantExplainOut
from app.services.emergency import evaluate_red_flags

DISCLAIMER = (
    "Educational information only. MediCare cannot diagnose medical conditions, prescribe "
    "medications, or replace urgent clinical evaluation."
)

VERIFIED_GLOSSARY: list[tuple[list[str], str, str]] = [
    (
        ["score", "uncalibrated", "probability", "percentage", "confidence"],
        "Uncalibrated Model Scores",
        "MediCare model scores reflect how closely your selected symptom pattern aligned with a class inside the training dataset. Because dataset disease frequencies do not reflect real-world clinical prevalence, these scores are not calibrated medical probabilities.",
    ),
    (
        ["palpitation", "tachycardia", "heartbeat", "irregular"],
        "Palpitations & Tachycardia",
        "Palpitations feel like a racing, pounding, fluttering, or skipped heartbeat. Tachycardia refers to a resting heart rate typically above 100 beats per minute. Seek urgent care if palpitations occur with chest pain, fainting, or shortness of breath.",
    ),
    (
        ["fever", "cough", "chills", "urgent", "doctor"],
        "Fever & Cough Evaluation",
        "Fever is a temporary rise in body temperature often triggered by infection. Seek prompt medical evaluation if a fever stays high, lasts several days, or occurs with breathing difficulty, chest pain, confusion, or stiff neck.",
    ),
    (
        ["appointment", "prepare", "visit", "summary"],
        "Preparing for a Doctor Visit",
        "Write down when each symptom began, whether it is constant or intermittent, what eases or worsens it, and any medications or allergies. You can download MediCare's educational symptom summary from the Results page to bring organized notes.",
    ),
    (
        ["abstention", "insufficient", "low confidence", "unknown"],
        "Model Abstention State",
        "When too few symptoms match the trained vocabulary or the top model score lacks clear separation, MediCare displays an insufficient-information notice instead of forcing an overconfident ranking.",
    ),
]


def explain_educational_query(question: str) -> AssistantExplainOut:
    """Provide verified terminology explanations without diagnostic or prescribing behavior."""
    # Always run independent red-flag check first—never let assistant override emergency warnings
    emergency = evaluate_red_flags([], free_text=question, severity="moderate", region="IN")
    if emergency.triggered:
        return AssistantExplainOut(
            answer=(
                f"Your question mentions potential emergency warning indicators ({', '.join(emergency.matched_red_flags)}). "
                f"{emergency.guidance}"
            ),
            source_type="verified_glossary",
            matched_topics=["Emergency Red-Flag Guidance"],
            disclaimer=DISCLAIMER,
        )

    lower_q = question.lower()
    matched_topics: list[str] = []
    matched_answers: list[str] = []

    for keywords, topic, explanation in VERIFIED_GLOSSARY:
        if any(kw in lower_q for kw in keywords):
            matched_topics.append(topic)
            matched_answers.append(explanation)

    if matched_answers:
        return AssistantExplainOut(
            answer=" ".join(matched_answers),
            source_type="verified_glossary",
            matched_topics=matched_topics,
            disclaimer=DISCLAIMER,
        )

    # Optional server-side LLM adapter ONLY if configured explicitly via env secret
    settings = get_settings()
    if settings.medicare_openai_api_key:
        try:
            resp = requests.post(
                "https://api.openai.com/v1/chat/completions",
                headers={
                    "Authorization": f"Bearer {settings.medicare_openai_api_key}",
                    "Content-Type": "application/json",
                },
                json={
                    "model": "gpt-4o-mini",
                    "temperature": 0.2,
                    "max_tokens": 220,
                    "messages": [
                        {
                            "role": "system",
                            "content": (
                                "You are MediCare's educational health literacy assistant. Explain medical terms "
                                "and platform navigation clearly in 2-4 plain sentences. NEVER diagnose diseases, "
                                "NEVER recommend medications or dosages, and always advise consulting a clinician."
                            ),
                        },
                        {"role": "user", "content": question},
                    ],
                },
                timeout=10,
            )
            if resp.ok:
                content = resp.json()["choices"][0]["message"]["content"].strip()
                return AssistantExplainOut(
                    answer=content,
                    source_type="llm_assisted",
                    matched_topics=["Educational Terminology"],
                    disclaimer=DISCLAIMER,
                )
        except Exception:
            pass

    return AssistantExplainOut(
        answer=(
            "MediCare's educational assistant explains clinical terms (such as palpitations, uncalibrated model scores, "
            "or abstention) and helps you prepare questions for a doctor visit. Try asking about a specific symptom "
            "term, how ML ranking works, or browse the Disease Library for verified WHO and NHS summaries."
        ),
        source_type="verified_glossary",
        matched_topics=["Platform Navigation"],
        disclaimer=DISCLAIMER,
    )
