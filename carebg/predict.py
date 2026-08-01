from flask import Flask, request, jsonify
from flask_cors import CORS

import joblib
import pandas as pd
import numpy as np

# ===========================================
# Flask
# ===========================================

app = Flask(__name__)
CORS(app)

# ===========================================
# Load Files
# ===========================================

model = joblib.load("models/disease_model.joblib")

encoder = joblib.load("models/label_encoder.joblib")

feature_columns = joblib.load("models/feature_columns.joblib")

print("✅ Model Loaded Successfully")

# ===========================================
# Home
# ===========================================

@app.route("/")
def home():

    return "Disease Prediction API Running"

# ===========================================
# Predict Disease
# ===========================================
@app.route("/predict", methods=["POST"])
def predict():

    try:

        data = request.get_json()

        symptoms = data["symptoms"]

        # Create input vector
        input_vector = np.zeros(len(feature_columns))

        # Convert symptoms to binary vector
        for symptom in symptoms:

            symptom = symptom.strip().lower()

            if symptom in [x.lower() for x in feature_columns]:

                index = [x.lower() for x in feature_columns].index(symptom)

                input_vector[index] = 1

        # DataFrame
        input_df = pd.DataFrame(
            [input_vector],
            columns=feature_columns
        )

        # Predict probabilities
        probabilities = model.predict_proba(input_df)[0]

        # Top 3 predictions
        top3 = np.argsort(probabilities)[::-1][:3]

        predictions = []

        for idx in top3:

            disease = str(encoder.inverse_transform([idx])[0])

            confidence = round(float(probabilities[idx]) * 100, 2)

            predictions.append({
                "disease": disease,
                "confidence": confidence
            })

        return jsonify({
            "success": True,
            "predictions": predictions
        })

    except Exception as e:

        return jsonify({
            "success": False,
            "message": str(e)
        })
# ===========================================

if __name__ == "__main__":

    app.run(
        host="0.0.0.0",
        port=8000,
        debug=True
    )