from flask import Flask, request, jsonify
from flask_cors import CORS

from transformers import pipeline
import joblib

from symptom_mapper import map_symptoms

app = Flask(__name__)
CORS(app)

# ===================================
# CONFIGURATION
# ===================================

MODEL_NAME = "MDDDDR/dmis_lab_biobert_v1.1_NER"

print("Loading BioBERT...")

ner_pipeline = pipeline(
    "token-classification",
    model=MODEL_NAME,
    aggregation_strategy="simple"
)

print("BioBERT loaded successfully!")

# Load the exact XGBoost feature names.
feature_columns = joblib.load(
    "models/feature_columns.joblib"
)

print("XGBoost feature columns loaded:", len(feature_columns))


# ===================================
# HOME
# ===================================

@app.route("/", methods=["GET"])
def home():

    return jsonify({
        "success": True,
        "message": "CareBridge BioBERT API Running",
        "port": 8001
    })


# ===================================
# BIOMEDICAL ENTITY EXTRACTION
# ===================================

@app.route("/extractSymptoms", methods=["POST"])
def extract_symptoms():

    try:

        data = request.get_json(silent=True) or {}

        patient_text = data.get("text", "").strip()

        if not patient_text:

            return jsonify({
                "success": False,
                "message": "Please provide patient text."
            }), 400

        results = ner_pipeline(patient_text)

        entities = []

        for item in results:

            entities.append({
                "text": item["word"],
                "label": item["entity_group"],
                "confidence": round(
                    float(item["score"]), 4
                )
            })

        return jsonify({
            "success": True,
            "input_text": patient_text,
            "extracted_entities": entities,
            "count": len(entities)
        })

    except Exception as e:

        print("BioBERT Error:", str(e))

        return jsonify({
            "success": False,
            "message": str(e)
        }), 500


# ===================================
# SYMPTOM MAPPING
# ===================================

@app.route("/mapSymptoms", methods=["POST"])
def map_patient_symptoms():

    try:

        data = request.get_json(silent=True) or {}

        patient_text = data.get("text", "").strip()

        if not patient_text:

            return jsonify({
                "success": False,
                "message": "Please provide patient text."
            }), 400

        # BioBERT extraction
        entities = ner_pipeline(patient_text)

        # Dictionary-based matching against
        # the exact XGBoost feature names.
        mapped = map_symptoms(
            patient_text,
            feature_columns
        )

        return jsonify({

            "success": True,

            "inputText": patient_text,

            "extractedEntities": [
                {
                    "text": item["word"],
                    "label": item["entity_group"],
                    "confidence": round(
                        float(item["score"]), 4
                    )
                }
                for item in entities
            ],

            "detectedSymptoms": mapped["detectedSymptoms"],

            "absentSymptoms": mapped["absentSymptoms"],

            "unmatchedSymptoms": mapped["unmatchedSymptoms"],

            "message": "Please review the detected symptoms before prediction."

        })

    except Exception as e:

        print("Mapping Error:", str(e))

        return jsonify({
            "success": False,
            "message": str(e)
        }), 500


# ===================================
# RUN SERVER
# ===================================

if __name__ == "__main__":

    app.run(
        host="0.0.0.0",
        port=8001,
        debug=True
    )