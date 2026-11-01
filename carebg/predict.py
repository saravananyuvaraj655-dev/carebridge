from flask import Flask, request, jsonify
from flask_cors import CORS

import joblib
import pandas as pd
import numpy as np

# ===========================================
# FLASK CONFIGURATION
# ===========================================

app = Flask(__name__)
CORS(app)

# ===========================================
# LOAD ML MODEL AND PREPROCESSING FILES
# ===========================================

model = joblib.load("models/disease_model.joblib")
encoder = joblib.load("models/label_encoder.joblib")
feature_columns = joblib.load("models/feature_columns.joblib")

# Create a case-insensitive symptom lookup
feature_lookup = {
    str(column).strip().lower(): column
    for column in feature_columns
}

print("===================================")
print("CareBridge Disease Prediction API")
print("Model Loaded Successfully")
print("Number of Symptoms:", len(feature_columns))
print("===================================")

# ===========================================
# HOME ROUTE
# ===========================================

@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "success": True,
        "message": "CareBridge Disease Prediction API Running"
    })


# ===========================================
# DISEASE PREDICTION
# ===========================================

@app.route("/predict", methods=["POST"])
def predict():

    try:

        data = request.get_json(silent=True) or {}

        symptoms = data.get("symptoms", [])

        # Validate symptoms
        if not isinstance(symptoms, list) or not symptoms:
            return jsonify({
                "success": False,
                "message": "Please provide a non-empty symptoms list."
            }), 400

        # ===================================
        # CREATE INPUT VECTOR
        # ===================================

        input_vector = np.zeros(
            len(feature_columns),
            dtype=np.float32
        )

        matched_symptoms = []
        unmatched_symptoms = []

        for symptom in symptoms:

            if not isinstance(symptom, str):
                continue

            normalized = symptom.strip().lower()

            if normalized in feature_lookup:

                original_column = feature_lookup[normalized]

                index = feature_columns.index(original_column)

                input_vector[index] = 1

                matched_symptoms.append(original_column)

            else:

                unmatched_symptoms.append(symptom)

        # Reject input if no symptom matches the model features
        if not matched_symptoms:

            return jsonify({
                "success": False,
                "message": "None of the supplied symptoms matched the model features.",
                "unmatchedSymptoms": unmatched_symptoms
            }), 400

        # ===================================
        # CREATE DATAFRAME
        # ===================================

        input_df = pd.DataFrame(
            [input_vector],
            columns=feature_columns
        )

        # ===================================
        # PREDICT PROBABILITIES
        # ===================================

        if not hasattr(model, "predict_proba"):

            return jsonify({
                "success": False,
                "message": "The loaded model does not support predict_proba."
            }), 500

        probabilities = model.predict_proba(input_df)[0]

        # IMPORTANT:
        # Probability columns correspond to model.classes_,
        # not necessarily to simple array indexes.

        model_classes = model.classes_

        # Sort probability indexes in descending order
        top_indexes = np.argsort(probabilities)[::-1][:3]

        predictions = []

        for probability_index in top_indexes:

            class_value = model_classes[probability_index]

            # Convert encoded class into disease name
            try:

                disease = encoder.inverse_transform(
                    [int(class_value)]
                )[0]

            except (ValueError, TypeError, IndexError):

                disease = str(class_value)

            confidence = round(
                float(probabilities[probability_index]) * 100,
                2
            )

            predictions.append({

                "disease": str(disease),

                "confidence": confidence

            })

        # ===================================
        # RESPONSE
        # ===================================

        print("\n========== PREDICTION ==========")
        print("Input Symptoms:", symptoms)
        print("Matched Symptoms:", matched_symptoms)
        print("Top Prediction:", predictions[0])
        print("Top 3:", predictions)
        print("================================\n")

        return jsonify({

            "success": True,

            "predictions": predictions,

            "matchedSymptoms": matched_symptoms,

            "unmatchedSymptoms": unmatched_symptoms

        })

    except Exception as e:

        print("Prediction Error:", str(e))

        return jsonify({

            "success": False,

            "message": str(e)

        }), 500


# ===========================================
# RUN SERVER
# ===========================================

if __name__ == "__main__":

    app.run(
        host="0.0.0.0",
        port=8000,
        debug=True
    )