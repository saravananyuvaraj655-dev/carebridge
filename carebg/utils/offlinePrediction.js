// Offline disease prediction logic
// This is a lightweight fallback for situations where
// the CareBridge backend/ML API is unavailable.

const diseaseRules = {
  "Common Cold": [
    "cough",
    "runny_nose",
    "sneezing",
    "sore_throat"
  ],

  "Flu": [
    "high_fever",
    "headache",
    "chills",
    "sweating",
    "body_pain",
    "fatigue"
  ],

  "Migraine": [
    "headache",
    "nausea",
    "vomiting",
    "blurred_and_distorted_vision",
    "dizziness"
  ],

  "Gastroenteritis": [
    "nausea",
    "vomiting",
    "diarrhea",
    "stomach_pain"
  ],

  "Hypertension": [
    "headache",
    "dizziness",
    "blurred_and_distorted_vision"
  ]
};

export function predictOffline(symptoms = []) {

  const selected = symptoms.map((s) =>
    String(s).toLowerCase()
  );

  const results = [];

  for (const [disease, diseaseSymptoms] of Object.entries(
    diseaseRules
  )) {

    let matched = 0;

    diseaseSymptoms.forEach((symptom) => {

      if (selected.includes(symptom)) {
        matched++;
      }

    });

    if (matched > 0) {

      const confidence = Math.min(
        Math.round(
          (matched / diseaseSymptoms.length) * 100
        ),
        95
      );

      results.push({
        disease,
        confidence
      });

    }
  }

  results.sort(
    (a, b) => b.confidence - a.confidence
  );

  return results.slice(0, 3);
}


export function calculateOfflineRisk(
  symptoms = [],
  severity = 0
) {

  let score = Number(severity) * 10;

  const emergencySymptoms = [
    "chest_pain",
    "breathing_difficulty",
    "severe_breathlessness",
    "loss_of_consciousness",
    "confusion",
    "severe_bleeding"
  ];

  symptoms.forEach((symptom) => {

    if (emergencySymptoms.includes(symptom)) {
      score += 25;
    }

  });

  score = Math.min(score, 100);

  let level = "Low";

  if (score >= 70) {
    level = "High";
  } else if (score >= 40) {
    level = "Medium";
  }

  return {
    riskScore: score,
    riskLevel: level
  };
}