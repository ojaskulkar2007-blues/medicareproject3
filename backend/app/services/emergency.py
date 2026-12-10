"""Independent emergency red-flag symptom evaluator (decoupled from ML inference)."""

import re
from app.schemas.schemas import EmergencyNoticeOut, EmergencyRegion

EMERGENCY_DIRECTORY: dict[str, dict[str, str]] = {
    "IN": {"number": "112 / 108", "primary": "112"},
    "US": {"number": "911", "primary": "911"},
    "UK": {"number": "999 / 111", "primary": "999"},
    "EU": {"number": "112", "primary": "112"},
    "AU": {"number": "000", "primary": "000"},
}

RED_FLAG_RULES: list[tuple[re.Pattern[str], str]] = [
    (
        re.compile(r"chest\s*pain|sharp\s*chest\s*pain|burning\s*chest\s*pain|chest\s*tightness", re.IGNORECASE),
        "Chest pain or tightness",
    ),
    (
        re.compile(
            r"shortness\s*of\s*breath|difficulty\s*breathing|breathing\s*fast|hurts\s*to\s*breath|cannot\s*breathe",
            re.IGNORECASE,
        ),
        "Severe breathing difficulty",
    ),
    (
        re.compile(r"loss\s*of\s*consciousness|fainting|unresponsive|seizure", re.IGNORECASE),
        "Fainting, seizures, or loss of consciousness",
    ),
    (
        re.compile(r"sudden\s*weakness|paralysis|focal\s*weakness|hemiplegia", re.IGNORECASE),
        "Sudden or focal weakness / paralysis",
    ),
    (
        re.compile(r"slurred\s*speech|speech\s*difficult|aphasia|trouble\s*speaking", re.IGNORECASE),
        "Sudden speech difficulty",
    ),
    (
        re.compile(r"coughing\s*up\s*blood|vomiting\s*blood|blood\s*in\s*stool|rectal\s*bleeding|hematemesis|hemoptysis", re.IGNORECASE),
        "Significant internal bleeding signs",
    ),
    (
        re.compile(r"suicidal|self[\s-]*harm", re.IGNORECASE),
        "Mental health crisis warning",
    ),
]


def is_red_flag_symptom(symptom_name: str) -> bool:
    normalized = re.sub(r"[_-]+", " ", symptom_name)
    return any(pattern.search(normalized) for pattern, _ in RED_FLAG_RULES)


def evaluate_red_flags(
    symptoms: list[str],
    free_text: str | None = None,
    severity: str = "moderate",
    region: EmergencyRegion = "IN",
) -> EmergencyNoticeOut:
    """Screen symptoms and context notes independently prior to ML model inference."""
    matched: list[str] = []
    seen: set[str] = set()

    candidates = list(symptoms)
    if free_text and free_text.strip():
        candidates.append(free_text.strip())

    for entry in candidates:
        normalized = re.sub(r"[_-]+", " ", entry)
        for pattern, label in RED_FLAG_RULES:
            if pattern.search(normalized) and label not in seen:
                seen.add(label)
                matched.append(label)

    triggered = len(matched) > 0
    directory = EMERGENCY_DIRECTORY.get(region, EMERGENCY_DIRECTORY["IN"])
    primary_num = directory["primary"]
    full_num = directory["number"]

    if triggered:
        headline = f"Urgent Symptom Warning — Contact Emergency Services ({primary_num})"
        if severity == "severe":
            guidance = (
                f"Potentially critical warning signs were selected alongside severe symptom intensity. "
                f"Do not wait for machine learning analysis—call {full_num} or visit the nearest emergency department immediately."
            )
        else:
            guidance = (
                f"One or more selected or described symptoms can signal urgent medical emergencies. "
                f"If symptoms are sudden, severe, or worsening, seek immediate emergency medical evaluation ({full_num})."
            )
    else:
        headline = "Emergency Awareness Notice"
        guidance = (
            f"If you develop sudden chest pain, severe shortness of breath, facial drooping, slurred speech, "
            f"or loss of consciousness, seek emergency care immediately ({full_num})."
        )

    return EmergencyNoticeOut(
        triggered=triggered,
        region=region,
        emergency_number=full_num,
        matched_red_flags=matched,
        headline=headline,
        guidance=guidance,
        disclaimer="This automated red-flag screening checks common emergency patterns only and is not an exhaustive emergency detector.",
    )
