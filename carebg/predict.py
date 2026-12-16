from flask import Flask, request, jsonify
from flask_cors import CORS

import numpy as np
import pandas as pd
import joblib
import os
import traceback

app = Flask(__name__)
CORS(app)


# =====================================================
# LOAD TRAINED MODEL
# =====================================================

MODEL_PATH = "models/disease_model.joblib"
ENCODER_PATH = "models/label_encoder.joblib"
FEATURE_PATH = "models/feature_columns.joblib"

try:
    model = joblib.load(MODEL_PATH)
    label_encoder = joblib.load(ENCODER_PATH)
    feature_columns = joblib.load(FEATURE_PATH)

    # Convert feature columns into a normal Python list
    feature_columns = list(feature_columns)

    # Create feature lookup for faster matching
    feature_lookup = {
        str(column).strip().lower(): index
        for index, column in enumerate(feature_columns)
    }

    print("XGBoost model loaded successfully")
    print("Total features:", len(feature_columns))

except Exception as error:
    print("Model loading error:", error)
    raise


# =====================================================
# HOME ROUTE
# =====================================================

@app.route("/", methods=["GET"])
def home():

    return jsonify({
        "success": True,
        "message": "CareBridge Disease Prediction API is running",
        "model": "XGBoost",
        "totalFeatures": len(feature_columns)
    })


# =====================================================
# DISEASE PREDICTION API
# =====================================================

@app.route("/predict", methods=["POST"])
def predict():

    try:

        # ---------------------------------------------
        # GET REQUEST DATA
        # ---------------------------------------------

        data = request.get_json(silent=True) or {}

        symptoms = data.get("symptoms", [])

        # ---------------------------------------------
        # VALIDATE INPUT
        # ---------------------------------------------

        if not isinstance(symptoms, list) or len(symptoms) == 0:

            return jsonify({
                "success": False,
                "message": "Please provide a non-empty symptoms list."
            }), 400

        # ---------------------------------------------
        # CREATE EMPTY FEATURE VECTOR
        # ---------------------------------------------

        input_vector = np.zeros(
            len(feature_columns),
            dtype=int
        )

        matched_symptoms = []
        unmatched_symptoms = []

        # ---------------------------------------------
        # MATCH SYMPTOMS WITH MODEL FEATURES
        # ---------------------------------------------

        for symptom in symptoms:

            if not isinstance(symptom, str):

                unmatched_symptoms.append(str(symptom))
                continue

            normalized = symptom.strip().lower()

            if normalized in feature_lookup:

                index = feature_lookup[normalized]

                input_vector[index] = 1

                matched_symptoms.append(
                    feature_columns[index]
                )

            else:

                unmatched_symptoms.append(symptom)

        # ---------------------------------------------
        # CHECK MATCHED SYMPTOMS
        # ---------------------------------------------

        if len(matched_symptoms) == 0:

            return jsonify({
                "success": False,
                "message": "None of the supplied symptoms matched the model features.",
                "matchedSymptoms": matched_symptoms,
                "unmatchedSymptoms": unmatched_symptoms
            }), 400

        # ---------------------------------------------
        # CREATE DATAFRAME
        # ---------------------------------------------

        input_data = pd.DataFrame(
            [input_vector],
            columns=feature_columns
        )

        # ---------------------------------------------
        # MODEL PREDICTION
        # ---------------------------------------------

        probabilities = model.predict_proba(input_data)[0]

        # ---------------------------------------------
        # GET TOP 3 PREDICTIONS
        # ---------------------------------------------

        top_indices = np.argsort(probabilities)[::-1][:3]

        predictions = []

        for index in top_indices:

            encoded_class = model.classes_[index]

            disease_name = label_encoder.inverse_transform(
                [encoded_class]
            )[0]

            confidence = float(probabilities[index] * 100)

            predictions.append({
                "disease": str(disease_name),
                "confidence": round(confidence, 2)
            })

        # ---------------------------------------------
        # SUCCESS RESPONSE
        # ---------------------------------------------

        return jsonify({

            "success": True,

            "message": "Disease prediction completed successfully",

            "predictions": predictions,

            "matchedSymptoms": matched_symptoms,

            "unmatchedSymptoms": unmatched_symptoms

        }), 200

    except Exception as error:

        print("Prediction error:", error)
        traceback.print_exc()

        return jsonify({

            "success": False,

            "message": "Prediction failed",

            "error": str(error)

        }), 500


# =====================================================
# RUN FLASK SERVER
# =====================================================

if __name__ == "__main__":

    app.run(
        host="0.0.0.0",
        port=8000,
        debug=True
    )