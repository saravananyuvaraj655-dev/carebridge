from flask import Flask, request, jsonify
from flask_cors import CORS

from transformers import pipeline
import joblib

import fitz
import pytesseract
import os
import re
import uuid

from PIL import Image

from symptom_mapper import map_symptoms


# =====================================================
# FLASK CONFIGURATION
# =====================================================

app = Flask(__name__)
CORS(app)

app.config["MAX_CONTENT_LENGTH"] = 5 * 1024 * 1024


# =====================================================
# CONFIGURATION
# =====================================================

MODEL_NAME = "MDDDDR/dmis_lab_biobert_v1.1_NER"

CONFIDENCE_THRESHOLD = 0.80

MAX_TEXT_LENGTH = 10000

ALLOWED_EXTENSIONS = [
    ".pdf",
    ".jpg",
    ".jpeg",
    ".png"
]


# Configure Tesseract OCR if installed
TESSERACT_PATH = r"C:\Program Files\Tesseract-OCR\tesseract.exe"

if os.path.exists(TESSERACT_PATH):
    pytesseract.pytesseract.tesseract_cmd = TESSERACT_PATH


# =====================================================
# LOAD BIOMEDICAL MODEL
# =====================================================

print("Loading BioBERT...")

ner_pipeline = pipeline(
    "token-classification",
    model=MODEL_NAME,
    aggregation_strategy="simple"
)

print("BioBERT loaded successfully!")


# =====================================================
# LOAD XGBOOST FEATURE COLUMNS
# =====================================================

feature_columns = joblib.load(
    "models/feature_columns.joblib"
)

print(
    "XGBoost feature columns loaded:",
    len(feature_columns)
)


# =====================================================
# LABORATORY REFERENCE RANGES
# GENERAL ADULT SCREENING RANGES
# =====================================================

LAB_REFERENCE_RANGES = {

    "Hemoglobin": {
        "male": (13.5, 17.5),
        "female": (12.0, 15.5),
        "unit": "g/dL"
    },

    "Total WBC Count": {
        "default": (4000, 11000),
        "unit": "cells/mcL"
    },

    "Platelet Count": {
        "default": (150000, 450000),
        "unit": "cells/mcL"
    },

    "RBC Count": {
        "male": (4.5, 5.9),
        "female": (4.1, 5.1),
        "unit": "million cells/mcL"
    },

    "Fasting Blood Sugar": {
        "default": (70, 99),
        "unit": "mg/dL"
    },

    "Random Blood Sugar": {
        "default": None,
        "unit": "mg/dL"
    },

    "Total Cholesterol": {
        "default": (0, 199),
        "unit": "mg/dL"
    },

    "HDL Cholesterol": {
        "default": (40, 999),
        "unit": "mg/dL"
    },

    "LDL Cholesterol": {
        "default": (0, 99),
        "unit": "mg/dL"
    },

    "Triglycerides": {
        "default": (0, 149),
        "unit": "mg/dL"
    },

    "Blood Urea": {
        "default": (15, 40),
        "unit": "mg/dL"
    },

    "Serum Creatinine": {
        "male": (0.7, 1.3),
        "female": (0.6, 1.1),
        "unit": "mg/dL"
    },

    "SGOT (AST)": {
        "default": (0, 40),
        "unit": "U/L"
    },

    "SGPT (ALT)": {
        "default": (0, 40),
        "unit": "U/L"
    },

    "Total Bilirubin": {
        "default": (0.1, 1.2),
        "unit": "mg/dL"
    }
}


# =====================================================
# LABORATORY TEST NAMES
# =====================================================

LAB_TESTS = {

    "Hemoglobin": [
        "Hemoglobin (Hb)",
        "Hemoglobin",
        "Haemoglobin",
        "Hb"
    ],

    "Total WBC Count": [
        "Total WBC Count",
        "WBC Count",
        "White Blood Cell Count",
        "Total Leukocyte Count"
    ],

    "Platelet Count": [
        "Platelet Count",
        "Platelets"
    ],

    "RBC Count": [
        "RBC Count",
        "Red Blood Cell Count"
    ],

    "Neutrophils": [
        "Neutrophils"
    ],

    "Lymphocytes": [
        "Lymphocytes"
    ],

    "Fasting Blood Sugar": [
        "Fasting Blood Sugar",
        "Fasting Glucose",
        "FBS"
    ],

    "Random Blood Sugar": [
        "Random Blood Sugar",
        "Random Glucose",
        "RBS"
    ],

    "Total Cholesterol": [
        "Total Cholesterol"
    ],

    "HDL Cholesterol": [
        "HDL Cholesterol"
    ],

    "LDL Cholesterol": [
        "LDL Cholesterol"
    ],

    "Triglycerides": [
        "Triglycerides",
        "Triglyceride"
    ],

    "Blood Urea": [
        "Blood Urea"
    ],

    "Serum Creatinine": [
        "Serum Creatinine"
    ],

    "SGOT (AST)": [
        "SGOT (AST)",
        "SGOT"
    ],

    "SGPT (ALT)": [
        "SGPT (ALT)",
        "SGPT"
    ],

    "Total Bilirubin": [
        "Total Bilirubin"
    ]
}


# =====================================================
# HOME API
# =====================================================

@app.route("/", methods=["GET"])
def home():

    return jsonify({

        "success": True,

        "message": "CareBridge BioBERT API Running",

        "port": 8001,

        "features": [
            "Biomedical Entity Extraction",
            "Symptom Mapping",
            "PDF Text Extraction",
            "Image OCR",
            "Medical Report Analysis",
            "Patient Information Extraction",
            "Laboratory Value Extraction",
            "Lab Result Interpretation"
        ]

    })


# =====================================================
# COMMON ENTITY EXTRACTION
# =====================================================

def extract_entities(text):

    results = ner_pipeline(text)

    entities = []

    seen_entities = set()

    for item in results:

        entity_text = item["word"].strip()

        entity_label = item["entity_group"]

        confidence = float(item["score"])

        entity_text = entity_text.replace("##", "")

        entity_text = re.sub(
            r"\s+",
            " ",
            entity_text
        ).strip()

        if not entity_text:
            continue

        if confidence < CONFIDENCE_THRESHOLD:
            continue

        unique_key = (
            entity_text.lower(),
            entity_label
        )

        if unique_key in seen_entities:
            continue

        seen_entities.add(unique_key)

        entities.append({

            "text": entity_text,

            "label": entity_label,

            "confidence": round(
                confidence,
                4
            )

        })

    return entities


# =====================================================
# PATIENT INFORMATION EXTRACTION
# =====================================================

def extract_patient_info(text):

    patient_info = {

        "patientId": None,

        "age": None,

        "gender": None,

        "reportDate": None

    }

    patterns = {

        "patientId": (
            r"Patient\s*ID\s*[:\-]?\s*"
            r"([A-Za-z0-9_-]+)"
        ),

        "age": (
            r"\bAge\s*[:\-]?\s*"
            r"(\d+\s*(?:years?|yrs?)?)"
        ),

        "gender": (
            r"\bGender\s*[:\-]?\s*"
            r"(Male|Female)\b"
        ),

        "reportDate": (
            r"\bReport\s*Date\s*[:\-]?\s*"
            r"([^\n]+)"
        )

    }

    for key, pattern in patterns.items():

        match = re.search(
            pattern,
            text,
            re.IGNORECASE
        )

        if match:

            value = match.group(1).strip()

            if key == "gender":
                value = value.lower()

            patient_info[key] = value

    return patient_info


# =====================================================
# SYMPTOM EXTRACTION API
# =====================================================

@app.route("/extractSymptoms", methods=["POST"])
def extract_symptoms():

    try:

        data = request.get_json(silent=True) or {}

        patient_text = data.get(
            "text",
            ""
        ).strip()

        if not patient_text:

            return jsonify({

                "success": False,

                "message": "Please provide patient text."

            }), 400

        entities = extract_entities(
            patient_text
        )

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


# =====================================================
# SYMPTOM MAPPING API
# =====================================================

@app.route("/mapSymptoms", methods=["POST"])
def map_patient_symptoms():

    try:

        data = request.get_json(silent=True) or {}

        patient_text = data.get(
            "text",
            ""
        ).strip()

        if not patient_text:

            return jsonify({

                "success": False,

                "message": "Please provide patient text."

            }), 400

        entities = extract_entities(
            patient_text
        )

        mapped = map_symptoms(
            patient_text,
            feature_columns
        )

        return jsonify({

            "success": True,

            "inputText": patient_text,

            "extractedEntities": entities,

            "detectedSymptoms": mapped[
                "detectedSymptoms"
            ],

            "absentSymptoms": mapped[
                "absentSymptoms"
            ],

            "unmatchedSymptoms": mapped[
                "unmatchedSymptoms"
            ],

            "message": (
                "Please review the detected symptoms "
                "before prediction."
            )

        })

    except Exception as e:

        print("Mapping Error:", str(e))

        return jsonify({

            "success": False,

            "message": str(e)

        }), 500


# =====================================================
# PDF TEXT EXTRACTION
# =====================================================

def extract_pdf_text(file_path):

    document = fitz.open(file_path)

    extracted_pages = []

    try:

        for page_number, page in enumerate(document):

            text = page.get_text("text").strip()

            if not text:

                print(
                    f"Running OCR on PDF page {page_number + 1}"
                )

                pix = page.get_pixmap(
                    matrix=fitz.Matrix(2, 2)
                )

                image = Image.frombytes(
                    "RGB",
                    [pix.width, pix.height],
                    pix.samples
                )

                text = pytesseract.image_to_string(
                    image
                )

            extracted_pages.append(text)

    finally:

        document.close()

    return "\n".join(extracted_pages)


# =====================================================
# IMAGE TEXT EXTRACTION
# =====================================================

def extract_image_text(file_path):

    image = Image.open(file_path)

    image = image.convert("RGB")

    extracted_text = pytesseract.image_to_string(
        image
    )

    return extracted_text


# =====================================================
# LABORATORY VALUE EXTRACTION
# Supports same-line and multi-line PDF layouts
# =====================================================

def extract_lab_values(text):

    results = []

    lines = [
        line.strip()
        for line in text.splitlines()
        if line.strip()
    ]

    number_pattern = re.compile(
        r"^[:\-]?\s*"
        r"([-+]?\d+(?:,\d{3})*(?:\.\d+)?)"
        r"\s*"
        r"([A-Za-z/%µμ]+(?:\s*/\s*[A-Za-z]+)?)?$",
        re.IGNORECASE
    )

    matched_tests = set()

    unit_defaults = {

        "RBC Count": "million cells/mcL",

        "Neutrophils": "%",

        "Lymphocytes": "%"

    }

    for i, line in enumerate(lines):

        matched_test = None

        # Find the longest matching test name
        for test_name, aliases in LAB_TESTS.items():

            for alias in sorted(
                aliases,
                key=len,
                reverse=True
            ):

                if line.lower() == alias.lower():

                    matched_test = test_name

                    break

            if matched_test:
                break

        if not matched_test:
            continue

        if matched_test in matched_tests:
            continue

        # Look for a result on the same line or next lines
        candidate_lines = [line]

        candidate_lines.extend(
            lines[i + 1:min(i + 4, len(lines))]
        )

        value_match = None

        for candidate in candidate_lines:

            if candidate == line:
                continue

            value_match = number_pattern.match(
                candidate
            )

            if value_match:
                break

        if not value_match:
            continue

        value = value_match.group(1)

        unit = (
            value_match.group(2) or ""
        ).replace(" ", "")

        # Check for unit on the following line
        if not unit and candidate != line:

            try:

                candidate_index = lines.index(
                    candidate,
                    i + 1
                )

                if candidate_index + 1 < len(lines):

                    possible_unit = lines[
                        candidate_index + 1
                    ]

                    if re.fullmatch(
                        r"[A-Za-z/%µμ]+(?:/[A-Za-z]+)?",
                        possible_unit
                    ):

                        unit = possible_unit

            except ValueError:
                pass

        # Use known unit when the report omits it
        if not unit:

            unit = unit_defaults.get(
                matched_test,
                ""
            )

        results.append({

            "testName": matched_test,

            "value": value,

            "unit": unit,

            "sourceLine": line + " | " + value

        })

        matched_tests.add(matched_test)

    return results[:100]


# =====================================================
# LAB RESULT INTERPRETATION
# =====================================================

def interpret_lab_results(
    lab_results,
    gender=None
):

    interpreted_results = []

    gender = (
        gender.lower()
        if gender
        else None
    )

    for result in lab_results:

        test_name = result["testName"]

        try:

            value = float(
                result["value"].replace(",", "")
            )

        except (ValueError, AttributeError):

            continue

        reference = LAB_REFERENCE_RANGES.get(
            test_name
        )

        if not reference:

            status = "Reference Range Unavailable"

            normal_range = None

        else:

            range_data = None

            if gender in ["male", "female"]:

                range_data = reference.get(
                    gender
                )

            if range_data is None:

                range_data = reference.get(
                    "default"
                )

            if range_data is None:

                status = "Reference Range Unavailable"

                normal_range = None

            else:

                low, high = range_data

                normal_range = {

                    "minimum": low,

                    "maximum": high,

                    "unit": reference["unit"]

                }

                if value < low:

                    status = "Below Reference Range"

                elif value > high:

                    status = "Above Reference Range"

                else:

                    status = "Within Reference Range"

        interpreted_results.append({

            **result,

            "referenceRange": normal_range,

            "status": status

        })

    return interpreted_results


# =====================================================
# MEDICAL REPORT ANALYSIS API
# =====================================================

@app.route("/analyzeReport", methods=["POST"])
def analyze_report():

    temporary_file = None

    try:

        # ---------------------------------------------
        # VALIDATE FILE
        # ---------------------------------------------

        if "report" not in request.files:

            return jsonify({

                "success": False,

                "message": "Please upload a medical report."

            }), 400

        uploaded_file = request.files["report"]

        if not uploaded_file.filename:

            return jsonify({

                "success": False,

                "message": "No file selected."

            }), 400

        extension = os.path.splitext(
            uploaded_file.filename
        )[1].lower()

        if extension not in ALLOWED_EXTENSIONS:

            return jsonify({

                "success": False,

                "message": (
                    "Only PDF, JPG, JPEG and PNG "
                    "files are allowed."
                )

            }), 400

        # ---------------------------------------------
        # SAVE TEMPORARY FILE
        # ---------------------------------------------

        temporary_file = os.path.join(

            os.getcwd(),

            "temp_report_" + str(uuid.uuid4()) + extension

        )

        uploaded_file.save(
            temporary_file
        )

        # ---------------------------------------------
        # EXTRACT TEXT
        # ---------------------------------------------

        if extension == ".pdf":

            extracted_text = extract_pdf_text(
                temporary_file
            )

        else:

            extracted_text = extract_image_text(
                temporary_file
            )

        extracted_text = extracted_text.strip()

        if not extracted_text:

            return jsonify({

                "success": False,

                "message": (
                    "Unable to extract text. "
                    "Please upload a clearer report."
                )

            }), 422

        # ---------------------------------------------
        # LIMIT MODEL INPUT
        # ---------------------------------------------

        extracted_text = extracted_text[
            :MAX_TEXT_LENGTH
        ]

        # ---------------------------------------------
        # PATIENT INFORMATION
        # ---------------------------------------------

        patient_info = extract_patient_info(
            extracted_text
        )

        # ---------------------------------------------
        # BIOMEDICAL ENTITY EXTRACTION
        # ---------------------------------------------

        medical_entities = extract_entities(
            extracted_text
        )

        # ---------------------------------------------
        # LAB VALUE EXTRACTION
        # ---------------------------------------------

        lab_results = extract_lab_values(
            extracted_text
        )

        # ---------------------------------------------
        # LAB RESULT INTERPRETATION
        # ---------------------------------------------

        interpreted_results = interpret_lab_results(

            lab_results,

            gender=patient_info["gender"]

        )

        # ---------------------------------------------
        # RESPONSE
        # ---------------------------------------------

        return jsonify({

            "success": True,

            "message": (
                "Medical report analysis completed."
            ),

            "analysis": {

                "patientInfo": patient_info,

                "extractedText": extracted_text,

                "medicalEntities": medical_entities,

                "labResults": interpreted_results,

                "entityCount": len(
                    medical_entities
                ),

                "labResultCount": len(
                    interpreted_results
                )

            },

            "disclaimer": (
                "AI-extracted information may contain errors. "
                "Reference ranges are general screening values "
                "and may not match the reporting laboratory. "
                "Verify all findings against the original report "
                "and obtain clinician review. This system does "
                "not provide a medical diagnosis."
            )

        }), 200

    except Exception as e:

        print(
            "Medical Report Analysis Error:",
            str(e)
        )

        return jsonify({

            "success": False,

            "message": str(e)

        }), 500

    finally:

        # ---------------------------------------------
        # REMOVE TEMPORARY FILE
        # ---------------------------------------------

        if (
            temporary_file and
            os.path.exists(temporary_file)
        ):

            os.remove(
                temporary_file
            )


# =====================================================
# FILE SIZE ERROR HANDLER
# =====================================================

@app.errorhandler(413)
def file_too_large(error):

    return jsonify({

        "success": False,

        "message": "File size exceeds the 5 MB limit."

    }), 413


# =====================================================
# RUN SERVER
# =====================================================

if __name__ == "__main__":

    app.run(

        host="0.0.0.0",

        port=8001,

        debug=True

    )