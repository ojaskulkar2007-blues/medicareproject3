"""Curated educational disease profiles, symptom categorization, and health insights."""

import json
import re
from typing import Any
from sqlalchemy.orm import Session

from app.models.entities import DiseaseCatalog, SymptomCatalog
from app.services.emergency import is_red_flag_symptom


def slugify(text: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", text.strip().lower()).strip("-")
    return slug or "item"


def categorize_symptom(symptom_col: str) -> str:
    """Assign each dataset symptom into one of the 7 MediCare clinical categories."""
    s = symptom_col.lower()
    if any(k in s for k in ("chest", "heart", "palpitation", "pulse", "blood pressure", "edema", "cyanosis", "vein")):
        return "Cardiovascular"
    if any(k in s for k in ("breath", "cough", "wheez", "throat", "nasal", "sinus", "sputum", "sneez", "lung", "voice", "hoarse", "phlegm")):
        return "Respiratory"
    if any(k in s for k in ("abdom", "stomach", "nausea", "vomit", "diarr", "constipat", "stool", "rectal", "appetite", "heartburn", "swallow", "liver", "bowel", "indigestion")):
        return "Digestive"
    if any(k in s for k in ("headache", "dizz", "seizure", "speech", "vision", "blurred", "memory", "numb", "tingl", "confus", "tremor", "migraine", "consciousness", "faint", "anxiety", "depress", "insomnia", "hallucin")):
        return "Neurological"
    if any(k in s for k in ("skin", "rash", "itch", "acne", "blister", "lesion", "ulcer", "mole", "nail", "scalp", "hair", "dryness", "bruis", "flushing", "yellow")):
        return "Skin"
    if any(k in s for k in ("joint", "muscle", "back pain", "neck pain", "knee", "hip", "shoulder", "ankle", "wrist", "stiff", "cramp", "spasm", "weakness", "swelling", "bone")):
        return "Musculoskeletal"
    return "General"


CURATED_DISEASES: list[dict[str, Any]] = [
    {
        "slug": "asthma",
        "name": "Asthma",
        "category": "Respiratory",
        "overview": "Asthma is a common chronic inflammatory condition affecting the airways of the lungs, causing them to narrow, swell, and produce extra mucus in response to triggers.",
        "common_symptoms": ["Wheezing", "Shortness of breath", "Chest tightness", "Persistent coughing"],
        "causes": ["Airway hypersensitivity and chronic inflammation", "Allergens such as pollen, dust mites, or pet dander", "Respiratory viral infections", "Airborne irritants such as smoke or cold air"],
        "risk_factors": ["Family history of asthma or atopy", "Childhood allergic conditions such as eczema", "Occupational exposure to airway irritants", "Tobacco smoke exposure"],
        "when_to_seek_care": "Seek urgent emergency care if reliever inhalers do not ease breathlessness, speaking full sentences becomes difficult, or lips/fingernails look bluish.",
        "references": [
            {"title": "Asthma Fact Sheet", "organization": "World Health Organization (WHO)", "url": "https://www.who.int/news-room/fact-sheets/detail/asthma"},
            {"title": "Asthma Overview", "organization": "UK National Health Service (NHS)", "url": "https://www.nhs.uk/conditions/asthma/"},
        ],
        "last_reviewed_at": "2026-10-15",
    },
    {
        "slug": "migraine",
        "name": "Migraine",
        "category": "Neurological",
        "overview": "Migraine is a prevalent neurological disorder characterized by recurring moderate-to-severe throbbing headaches, commonly affecting one side of the head and often accompanied by sensory sensitivity.",
        "common_symptoms": ["Throbbing unilateral headache", "Nausea or vomiting", "Sensitivity to light and sound", "Visual aura before headache"],
        "causes": ["Neurovascular signaling changes in the trigeminal pain pathway", "Genetic predisposition", "Triggers such as sleep disruption, dehydration, stress, or sensory glare"],
        "risk_factors": ["Family history of migraine", "Hormonal fluctuations", "Irregular sleep or meal patterns"],
        "when_to_seek_care": "Seek immediate emergency care for a sudden explosive ('thunderclap') headache, headache with fever and stiff neck, confusion, sudden weakness, or slurred speech.",
        "references": [
            {"title": "Headache Disorders Fact Sheet", "organization": "World Health Organization (WHO)", "url": "https://www.who.int/news-room/fact-sheets/detail/headache-disorders"},
            {"title": "Migraine Guidance", "organization": "UK National Health Service (NHS)", "url": "https://www.nhs.uk/conditions/migraine/"},
        ],
        "last_reviewed_at": "2026-10-15",
    },
    {
        "slug": "pneumonia",
        "name": "Pneumonia",
        "category": "Respiratory",
        "overview": "Pneumonia is an acute infection of one or both lungs in which the alveoli (tiny air sacs) become inflamed and fill with fluid or pus, reducing oxygen exchange.",
        "common_symptoms": ["Cough with phlegm", "Fever and chills", "Shortness of breath", "Sharp chest pain when breathing"],
        "causes": ["Bacterial pathogens (commonly Streptococcus pneumoniae)", "Respiratory viruses including influenza or RSV", "Fungal infections in immunocompromised hosts"],
        "risk_factors": ["Adults aged 65+ or young children under 5", "Chronic lung, heart, or kidney conditions", "Smoking or weakened immune response"],
        "when_to_seek_care": "Seek prompt medical care for persistent high fever, rapid breathing, chest pain, confusion, or coughing up blood.",
        "references": [
            {"title": "Pneumonia Fact Sheet", "organization": "World Health Organization (WHO)", "url": "https://www.who.int/news-room/fact-sheets/detail/pneumonia"},
            {"title": "Pneumonia Overview", "organization": "UK National Health Service (NHS)", "url": "https://www.nhs.uk/conditions/pneumonia/"},
        ],
        "last_reviewed_at": "2026-10-15",
    },
    {
        "slug": "type-2-diabetes",
        "name": "Type 2 Diabetes",
        "category": "General",
        "overview": "Type 2 diabetes is a metabolic condition where the body becomes resistant to insulin or does not produce sufficient insulin to maintain normal blood glucose levels.",
        "common_symptoms": ["Increased thirst", "Frequent urination", "Persistent fatigue", "Blurred vision"],
        "causes": ["Peripheral insulin resistance", "Progressive decline in pancreatic beta-cell insulin output", "Complex genetic and lifestyle interactions"],
        "risk_factors": ["Elevated waist circumference or visceral adiposity", "Physical inactivity", "Family history of diabetes", "History of gestational diabetes"],
        "when_to_seek_care": "Seek urgent clinical attention for extreme drowsiness, rapid breathing, fruity-smelling breath, severe dehydration, or persistent vomiting.",
        "references": [
            {"title": "Diabetes Fact Sheet", "organization": "World Health Organization (WHO)", "url": "https://www.who.int/news-room/fact-sheets/detail/diabetes"},
            {"title": "Type 2 Diabetes Guide", "organization": "UK National Health Service (NHS)", "url": "https://www.nhs.uk/conditions/type-2-diabetes/"},
        ],
        "last_reviewed_at": "2026-10-15",
    },
    {
        "slug": "hypertension",
        "name": "Hypertension (High Blood Pressure)",
        "category": "Cardiovascular",
        "overview": "Hypertension occurs when blood pressure against arterial walls stays consistently elevated. Often asymptomatic, sustained hypertension strains the heart, kidneys, and blood vessels.",
        "common_symptoms": ["Often asymptomatic", "Occasional headache", "Dizziness", "Chest tightness or breathlessness when severe"],
        "causes": ["Primary essential hypertension linked to vascular stiffness and renal sodium balance", "Secondary causes including kidney disease or endocrine disorders"],
        "risk_factors": ["High dietary sodium intake", "Low physical activity", "Chronic stress and smoking", "Family history and advancing age"],
        "when_to_seek_care": "Seek emergency care immediately if severely elevated blood pressure occurs alongside chest pain, severe headache, shortness of breath, numbness, or vision loss.",
        "references": [
            {"title": "Hypertension Fact Sheet", "organization": "World Health Organization (WHO)", "url": "https://www.who.int/news-room/fact-sheets/detail/hypertension"},
            {"title": "High Blood Pressure Overview", "organization": "UK National Health Service (NHS)", "url": "https://www.nhs.uk/conditions/high-blood-pressure-hypertension/"},
        ],
        "last_reviewed_at": "2026-10-15",
    },
    {
        "slug": "gastroenteritis",
        "name": "Gastroenteritis",
        "category": "Digestive",
        "overview": "Gastroenteritis is inflammation of the stomach and intestinal lining, typically triggered by viral or bacterial infections, leading to fluid loss through vomiting or diarrhea.",
        "common_symptoms": ["Watery diarrhea", "Nausea and vomiting", "Abdominal cramps", "Low-grade fever"],
        "causes": ["Viral pathogens such as norovirus or rotavirus", "Bacterial foodborne pathogens", "Contaminated water or unsafe food handling"],
        "risk_factors": ["Consuming unwashed produce or contaminated water", "Close household or institutional contact", "Infancy, older age, or fragile immune status"],
        "when_to_seek_care": "Seek urgent care for inability to keep fluids down, signs of severe dehydration (confusion, minimal urination), blood in stool, or severe abdominal pain.",
        "references": [
            {"title": "Diarrhoeal Disease Fact Sheet", "organization": "World Health Organization (WHO)", "url": "https://www.who.int/news-room/fact-sheets/detail/diarrhoeal-disease"},
            {"title": "Diarrhoea and Vomiting Advice", "organization": "UK National Health Service (NHS)", "url": "https://www.nhs.uk/conditions/diarrhoea-and-vomiting/"},
        ],
        "last_reviewed_at": "2026-10-15",
    },
    {
        "slug": "eczema",
        "name": "Atopic Eczema",
        "category": "Skin",
        "overview": "Atopic eczema (atopic dermatitis) is a non-contagious inflammatory skin condition marked by dry, itchy, cracked, and irritated patches due to impaired skin barrier function.",
        "common_symptoms": ["Dry itchy skin", "Red or darkened inflamed skin patches", "Skin flaking or crusting", "Disrupted sleep from itching"],
        "causes": ["Skin barrier protein variations (such as filaggrin)", "Immune hyper-reactivity to environmental triggers", "Harsh soaps, allergens, or cold dry air"],
        "risk_factors": ["Personal or family history of eczema, asthma, or hay fever", "Dry climate exposure", "Irritating detergents or fragrances"],
        "when_to_seek_care": "Seek medical evaluation if skin develops spreading warmth, yellow crusting, painful blisters, or fever indicating secondary infection.",
        "references": [
            {"title": "Atopic Eczema Overview", "organization": "UK National Health Service (NHS)", "url": "https://www.nhs.uk/conditions/atopic-eczema/"},
        ],
        "last_reviewed_at": "2026-10-15",
    },
    {
        "slug": "urinary-tract-infection",
        "name": "Urinary Tract Infection (UTI)",
        "category": "General",
        "overview": "A urinary tract infection occurs when bacteria enter and multiply within the urinary system, most commonly affecting the bladder (cystitis) or urethra.",
        "common_symptoms": ["Burning pain during urination", "Frequent urge to urinate", "Cloudy or strong-smelling urine", "Lower abdominal discomfort"],
        "causes": ["Bacterial entry into the urinary tract (most often Escherichia coli)", "Incomplete bladder emptying"],
        "risk_factors": ["Short urethral anatomy", "Dehydration", "Urinary tract obstruction or catheter use"],
        "when_to_seek_care": "Seek prompt clinical evaluation if symptoms include flank or lower back pain, high fever, chills, nausea, or blood in urine—signs of kidney involvement.",
        "references": [
            {"title": "Urinary Tract Infections (UTIs)", "organization": "UK National Health Service (NHS)", "url": "https://www.nhs.uk/conditions/urinary-tract-infections-utis/"},
        ],
        "last_reviewed_at": "2026-10-15",
    },
    {
        "slug": "influenza",
        "name": "Seasonal Influenza",
        "category": "Respiratory",
        "overview": "Seasonal influenza is an acute contagious viral respiratory illness caused by influenza A or B viruses, capable of causing sudden systemic fever, myalgia, and airway inflammation.",
        "common_symptoms": ["Sudden high fever", "Body aches and muscle pain", "Dry cough", "Fatigue and chills"],
        "causes": ["Infection with Influenza A or B viruses transmitted via respiratory droplets"],
        "risk_factors": ["Older adults, pregnant individuals, and young children", "Chronic cardiovascular, respiratory, or metabolic conditions"],
        "when_to_seek_care": "Seek urgent care for chest pain, shortness of breath, persistent dizziness, confusion, or fever returning worse after brief improvement.",
        "references": [
            {"title": "Influenza (Seasonal) Fact Sheet", "organization": "World Health Organization (WHO)", "url": "https://www.who.int/news-room/fact-sheets/detail/influenza-(seasonal)"},
            {"title": "Flu Overview", "organization": "UK National Health Service (NHS)", "url": "https://www.nhs.uk/conditions/flu/"},
        ],
        "last_reviewed_at": "2026-10-15",
    },
    {
        "slug": "dengue",
        "name": "Dengue Fever",
        "category": "General",
        "overview": "Dengue is a mosquito-borne viral illness prevalent in tropical and subtropical regions, characterized by acute high fever, headache behind the eyes, and severe musculoskeletal pain.",
        "common_symptoms": ["High fever", "Severe headache behind the eyes", "Joint and muscle pain", "Skin rash and nausea"],
        "causes": ["Dengue virus (DENV 1–4) transmitted primarily by Aedes mosquitoes"],
        "risk_factors": ["Living in or traveling to tropical/subtropical areas", "Standing freshwater mosquito breeding sites"],
        "when_to_seek_care": "Seek immediate emergency care for severe abdominal pain, persistent vomiting, rapid breathing, bleeding gums/nose, or extreme restlessness as fever subsides.",
        "references": [
            {"title": "Dengue and Severe Dengue Fact Sheet", "organization": "World Health Organization (WHO)", "url": "https://www.who.int/news-room/fact-sheets/detail/dengue-and-severe-dengue"},
        ],
        "last_reviewed_at": "2026-10-15",
    },
    {
        "slug": "panic-disorder",
        "name": "Panic Disorder & Acute Anxiety",
        "category": "Neurological",
        "overview": "Panic disorder involves recurrent, unexpected surges of intense fear accompanied by physical autonomic symptoms that can closely mimic cardiac or respiratory crises.",
        "common_symptoms": ["Anxiety and nervousness", "Palpitations or rapid heart rate", "Shortness of breath", "Dizziness and chest tightness"],
        "causes": ["Interaction of neurobiological stress response, genetics, and life stressors"],
        "risk_factors": ["Chronic high stress", "Family history of anxiety disorders", "Major life transitions"],
        "when_to_seek_care": "Because chest tightness and breathlessness overlap with heart and lung emergencies, seek urgent medical evaluation on first occurrence or whenever symptoms differ from prior episodes.",
        "references": [
            {"title": "Panic Disorder Overview", "organization": "UK National Health Service (NHS)", "url": "https://www.nhs.uk/mental-health/conditions/panic-disorder/"},
        ],
        "last_reviewed_at": "2026-10-15",
    },
    {
        "slug": "osteoarthritis",
        "name": "Osteoarthritis",
        "category": "Musculoskeletal",
        "overview": "Osteoarthritis is a progressive joint condition in which protective articular cartilage gradually wears down, causing localized stiffness, discomfort, and reduced joint mobility.",
        "common_symptoms": ["Joint pain during or after movement", "Morning joint stiffness", "Reduced range of motion", "Localized joint swelling"],
        "causes": ["Mechanical cartilage wear and joint tissue remodeling over time", "Prior joint injury or repetitive joint strain"],
        "risk_factors": ["Advancing age", "Previous joint trauma", "High joint mechanical load or family predisposition"],
        "when_to_seek_care": "Seek prompt care if a joint suddenly becomes hot, severely swollen, red, and accompanied by fever, or cannot bear weight.",
        "references": [
            {"title": "Osteoarthritis Fact Sheet", "organization": "World Health Organization (WHO)", "url": "https://www.who.int/news-room/fact-sheets/detail/osteoarthritis"},
            {"title": "Osteoarthritis Overview", "organization": "UK National Health Service (NHS)", "url": "https://www.nhs.uk/conditions/osteoarthritis/"},
        ],
        "last_reviewed_at": "2026-10-15",
    },
]

# Core clinical vocabulary seed (guarantees catalog availability even before full dataset import;
# training/fetch sync replaces or enriches this from the verified dataset columns).
DEFAULT_SYMPTOMS: list[str] = [
    "anxiety and nervousness",
    "depression",
    "shortness of breath",
    "sharp chest pain",
    "burning chest pain",
    "dizziness",
    "insomnia",
    "chest tightness",
    "palpitations",
    "irregular heartbeat",
    "breathing fast",
    "difficulty breathing",
    "hoarse voice",
    "sore throat",
    "cough",
    "nasal congestion",
    "fever",
    "chills",
    "headache",
    "fatigue",
    "nausea",
    "vomiting",
    "diarrhea",
    "sharp abdominal pain",
    "burning abdominal pain",
    "skin rash",
    "itching of skin",
    "back pain",
    "neck pain",
    "muscle pain",
    "weakness",
    "focal weakness",
    "fainting",
    "seizures",
    "painful urination",
    "frequent urination",
    "excessive thirst",
    "wheezing",
]

HEALTH_INSIGHTS_DATA = {
    "modules": [
        {
            "id": "symptom-literacy",
            "category": "Symptom Literacy",
            "title": "Why Pattern Matching Differs From Clinical Diagnosis",
            "summary": "Machine learning classifiers compare reported symptom combinations against historical tabular labels. Clinicians integrate vital signs, physical exams, labs, and timelines.",
            "takeaways": [
                "Uncalibrated model scores show relative statistical alignment within the dataset, never certainty.",
                "Many unrelated conditions share early symptoms like fever, fatigue, or headache.",
                "Bring written symptom onset timelines and medication lists to clinical appointments.",
            ],
            "source_name": "WHO Patient Safety & Primary Care Guidance",
            "source_url": "https://www.who.int/teams/integrated-health-services/patient-safety",
        },
        {
            "id": "emergency-recognition",
            "category": "Emergency Awareness",
            "title": "Recognizing Time-Critical Warning Symptoms Early",
            "summary": "Symptoms affecting heart, lungs, or neurological function require direct medical evaluation regardless of any digital educational tool output.",
            "takeaways": [
                "Sudden chest pressure, severe breathlessness, fainting, or slurred speech are red flags.",
                "In India, emergency ambulance and integrated emergency services are reachable via 112 and 108.",
                "Never wait out worsening red-flag symptoms while browsing online resources.",
            ],
            "source_name": "NHS When to Call Emergency Services",
            "source_url": "https://www.nhs.uk/nhs-services/urgent-and-emergency-care-services/when-to-call-999/",
        },
        {
            "id": "preventive-foundations",
            "category": "Preventive Health",
            "title": "Evidence-Backed Preventive Health Pillars",
            "summary": "Routine blood pressure checks, clean hydration, regular physical movement, vaccination updates, and sleep regularity reduce chronic and infectious risk.",
            "takeaways": [
                "Check blood pressure and blood sugar periodically if risk factors are present.",
                "Practice hand hygiene and safe food/water handling to reduce enteric and respiratory spread.",
                "Follow recommended immunization schedules for seasonal influenza and preventable diseases.",
            ],
            "source_name": "WHO Health Promotion & Prevention",
            "source_url": "https://www.who.int/westernpacific/health-topics/health-promotion",
        },
        {
            "id": "visit-preparation",
            "category": "Care Navigation",
            "title": "Making the Most of a Doctor Consultation",
            "summary": "Structured preparation helps clinicians identify what matters most within limited consultation time.",
            "takeaways": [
                "Note exact symptom start date, triggers, and whether symptoms are constant or intermittent.",
                "Download MediCare's educational summary to keep your symptom list organized—not as a diagnosis.",
                "Share allergies, chronic conditions, and current over-the-counter medicines clearly.",
            ],
            "source_name": "NHS Preparing for an Appointment",
            "source_url": "https://www.nhs.uk/nhs-services/gps/what-to-expect-at-your-gp-appointment/",
        },
    ],
    "faqs": [
        {
            "question": "Does MediCare confirm whether I have a disease?",
            "answer": "No. MediCare is an educational prototype only. It uses supervised machine learning to rank possible matches from a public dataset and must never replace evaluation by a licensed physician.",
        },
        {
            "question": "Why are model scores not medical probabilities?",
            "answer": "Tree-based and Naive Bayes classifiers output uncalibrated decision frequencies or likelihood scores biased by training dataset distributions—not real-world population prevalence or diagnostic certainty.",
        },
        {
            "question": "Do I need an account to check my symptoms?",
            "answer": "No. The Symptom Checker, Prediction Results, Disease Library, and ML Analytics pages work completely without signing up or sharing personal identity details.",
        },
        {
            "question": "What happens if I select an emergency red-flag symptom?",
            "answer": "An independent emergency warning banner renders immediately—before and regardless of ML predictions—with localized emergency numbers such as 112 / 108 in India.",
        },
    ],
}


def seed_initial_catalog(db: Session) -> None:
    """Seed Disease Knowledge Library and initial symptom catalog idempotently."""
    existing_diseases = {
        row.slug: row for row in db.query(DiseaseCatalog).all()
    }
    for entry in CURATED_DISEASES:
        if entry["slug"] not in existing_diseases:
            db.add(
                DiseaseCatalog(
                    slug=entry["slug"],
                    name=entry["name"],
                    category=entry["category"],
                    overview=entry["overview"],
                    common_symptoms_json=json.dumps(entry["common_symptoms"]),
                    causes_json=json.dumps(entry["causes"]),
                    risk_factors_json=json.dumps(entry["risk_factors"]),
                    when_to_seek_care=entry["when_to_seek_care"],
                    references_json=json.dumps(entry["references"]),
                    last_reviewed_at=entry["last_reviewed_at"],
                    in_ml_model=True,
                )
            )

    if db.query(SymptomCatalog).count() == 0:
        for col in DEFAULT_SYMPTOMS:
            db.add(
                SymptomCatalog(
                    slug=slugify(col),
                    display_name=col.strip().title(),
                    dataset_column=col.strip().lower(),
                    category=categorize_symptom(col),
                    is_red_flag=is_red_flag_symptom(col),
                    description=f"Clinical symptom indicator: {col.strip()}.",
                )
            )

    db.commit()


def sync_symptoms_from_columns(db: Session, columns: list[str]) -> int:
    """Replace/update symptom catalog strictly from verified trained dataset columns."""
    norm_cols = {col.strip().lower() for col in columns if col.strip()}
    existing_rows = db.query(SymptomCatalog).all()
    existing: dict[str, SymptomCatalog] = {}

    for row in existing_rows:
        if row.dataset_column not in norm_cols:
            db.delete(row)
        else:
            row.category = categorize_symptom(row.dataset_column)
            row.is_red_flag = is_red_flag_symptom(row.dataset_column)
            existing[row.dataset_column] = row

    db.flush()
    added = 0
    seen_slugs = {row.slug for row in existing.values()}

    for col in sorted(norm_cols):
        if col in existing:
            continue
        base_slug = slugify(col)
        slug = base_slug
        suffix = 2
        while slug in seen_slugs:
            slug = f"{base_slug}-{suffix}"
            suffix += 1
        seen_slugs.add(slug)
        db.add(
            SymptomCatalog(
                slug=slug,
                display_name=col.title(),
                dataset_column=col,
                category=categorize_symptom(col),
                is_red_flag=is_red_flag_symptom(col),
                description=f"Validated dataset symptom feature: {col}.",
            )
        )
        added += 1

    db.commit()
    return added
