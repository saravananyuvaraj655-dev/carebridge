import re

# Maps common patient expressions to XGBoost feature names.
SYMPTOM_ALIASES = {
    "fever": "high_fever",
    "high temperature": "high_fever",
    "temperature": "high_fever",
    "mild temperature": "mild_fever",

    "headache": "headache",
    "head pain": "headache",

    "coughing": "cough",
    "cough": "cough",

    "sneezing": "continuous_sneezing",
    "continuous sneezing": "continuous_sneezing",

    "throwing up": "vomiting",
    "vomiting": "vomiting",
    "nausea": "nausea",

    "itchy skin": "itching",
    "itching": "itching",

    "skin rash": "skin_rash",
    "rash": "skin_rash",

    "joint pain": "joint_pain",
    "stomach pain": "stomach_pain",
    "abdominal pain": "abdominal_pain",

    "back pain": "back_pain",
    "chest pain": "chest_pain",
    "neck pain": "neck_pain",

    "tiredness": "fatigue",
    "fatigue": "fatigue",
    "weakness": "muscle_weakness",

    "breathing difficulty": "breathlessness",
    "difficulty breathing": "breathlessness",
    "shortness of breath": "breathlessness",

    "runny nose": "runny_nose",
    "blocked nose": "congestion",
    "nasal congestion": "congestion",

    "dizziness": "dizziness",
    "loose motion": "diarrhoea",
    "diarrhea": "diarrhoea",
    "diarrhoea": "diarrhoea",

    "constipation": "constipation",
    "sweating": "sweating",
    "chills": "chills",
    "shivering": "shivering",

    "loss of appetite": "loss_of_appetite",
    "weight loss": "weight_loss",
    "weight gain": "weight_gain",

    "blurred vision": "blurred_and_distorted_vision",
    "yellow eyes": "yellowing_of_eyes",
    "dark urine": "dark_urine",
    "yellow skin": "yellowish_skin",

    "heart palpitations": "palpitations",
    "palpitations": "palpitations",
    "fast heart rate": "fast_heart_rate",

    "muscle pain": "muscle_pain",
    "muscle weakness": "muscle_weakness",
}


def normalize_text(text):
    text = text.lower()
    text = re.sub(r"[^a-z0-9\s]", " ", text)
    return re.sub(r"\s+", " ", text).strip()


def is_negated(text, phrase):
    """
    Basic negation detection.
    This is a prototype, not a clinically validated NLP system.
    """

    normalized = normalize_text(text)

    for match in re.finditer(
        r"\b" + re.escape(phrase) + r"\b",
        normalized
    ):
        start = match.start()

        # Inspect the words immediately before the symptom.
        preceding_text = normalized[max(0, start - 45):start]

        negation_words = [
            "no",
            "not",
            "never",
            "without",
            "don't",
            "doesn't",
            "didn't",
            "denies",
            "denied"
        ]

        words = preceding_text.split()

        if any(word in negation_words for word in words[-5:]):
            return True

    return False


def map_symptoms(patient_text, feature_columns):

    normalized_text = normalize_text(patient_text)

    feature_lookup = {
        normalize_text(str(feature)).replace(" ", "_"): feature
        for feature in feature_columns
        if str(feature).strip().lower() != "unnamed: 133"
    }

    detected = []
    absent = []
    unmatched = []

    for phrase, feature in SYMPTOM_ALIASES.items():

        normalized_phrase = normalize_text(phrase)

        if not re.search(
            r"\b" + re.escape(normalized_phrase) + r"\b",
            normalized_text
        ):
            continue

        # Do not activate a symptom that is negated.
        if is_negated(patient_text, phrase):
            absent.append(feature)
            continue

        # Match against the actual model feature.
        normalized_feature = normalize_text(feature).replace(" ", "_")

        if normalized_feature in feature_lookup:

            actual_feature = feature_lookup[normalized_feature]

            if actual_feature not in detected:
                detected.append(actual_feature)

        else:
            unmatched.append(feature)

    return {
        "detectedSymptoms": detected,
        "absentSymptoms": list(set(absent)),
        "unmatchedSymptoms": list(set(unmatched))
    }