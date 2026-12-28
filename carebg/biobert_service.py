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
# =====================================================
# MEDICAL ENTITY EXTRACTION - CLEANED
# =====================================================

MEDICAL_KEYWORDS = {

    # Symptoms
    "fever", "cough", "headache", "dizziness",
    "fatigue", "tiredness", "weakness",
    "vomiting", "nausea", "pain", "chest pain",
    "shortness of breath", "breathlessness",
    "thirst", "frequent urination",
    "abdominal pain", "diarrhea", "constipation",

    # Blood tests
    "hemoglobin", "haemoglobin", "wbc",
    "platelet", "rbc", "neutrophils",
    "lymphocytes", "glucose", "cholesterol",
    "triglycerides", "creatinine", "urea",
    "bilirubin", "sgot", "sgpt", "ast", "alt",

    # Medical conditions
    "anemia", "anaemia", "diabetes",
    "hypertension", "hypotension",
    "infection", "inflammation",
    "asthma", "pneumonia",
    "kidney disease", "liver disease",
    "heart disease", "cardiovascular disease",

    # Medical terms
    "blood pressure", "blood sugar",
    "heart rate", "oxygen saturation",
    "respiratory rate", "ecg",
    "infection", "diagnosis"
}


def extract_entities(text):

    if not text or not text.strip():
        return []

    try:

        model_results = ner_pipeline(text)

        # Sort entities by their original text position

        model_results = sorted(
            model_results,
            key=lambda item: item.get("start", 0)
        )

        merged_entities = []

        current_group = None

        # Combine adjacent fragmented tokens

        for item in model_results:

            start = item.get("start")
            end = item.get("end")

            if start is None or end is None:
                continue

            label = item.get("entity_group", "UNKNOWN")

            confidence = float(item.get("score", 0))

            if confidence < CONFIDENCE_THRESHOLD:
                continue

            if current_group is None:

                current_group = {
                    "start": start,
                    "end": end,
                    "label": label,
                    "scores": [confidence]
                }

            elif (
                start <= current_group["end"] + 2
                and label == current_group["label"]
            ):

                current_group["end"] = max(
                    current_group["end"],
                    end
                )

                current_group["scores"].append(confidence)

            else:

                merged_entities.append(current_group)

                current_group = {
                    "start": start,
                    "end": end,
                    "label": label,
                    "scores": [confidence]
                }

        if current_group:
            merged_entities.append(current_group)

        # Reconstruct text and filter irrelevant entities

        cleaned_entities = []

        seen = set()

        for group in merged_entities:

            entity_text = text[
                group["start"]:group["end"]
            ].strip()

            entity_text = re.sub(
                r"\s+",
                " ",
                entity_text
            )

            if len(entity_text) < 3:
                continue

            normalized_text = entity_text.lower()

            # Keep only medically relevant terms

            is_medical = any(
                keyword in normalized_text
                for keyword in MEDICAL_KEYWORDS
            )

            if not is_medical:
                continue

            if normalized_text in seen:
                continue

            seen.add(normalized_text)

            cleaned_entities.append({

                "text": entity_text,

                "label": group["label"],

                "confidence": round(
                    sum(group["scores"]) /
                    len(group["scores"]),
                    4
                )

            })

        return cleaned_entities

    except Exception as e:

        print("Entity Extraction Error:", str(e))

        return []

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
        "patientId": [
            r"Patient\s*ID\s*[:\-]?\s*([A-Za-z0-9_-]+)",
            r"Patient\s*No\.?\s*[:\-]?\s*([A-Za-z0-9_-]+)",
            r"ID\s*[:\-]?\s*([A-Za-z0-9_-]+)"
        ],

        "age": [
            r"\bAge\s*[:\-]?\s*(\d+\s*(?:years?|yrs?)?)",
            r"\bAge\s*[:\-]?\s*(\d+)"
        ],

        "gender": [
            r"\bGender\s*[:\-]?\s*(Male|Female)\b",
            r"\bSex\s*[:\-]?\s*(Male|Female)\b"
        ],

        "reportDate": [
            r"Report\s*Date\s*[:\-]?\s*([^\n]+)",
            r"Date\s*of\s*Report\s*[:\-]?\s*([^\n]+)",
            r"Collection\s*Date\s*[:\-]?\s*([^\n]+)"
        ]
    }

    for key, pattern_list in patterns.items():

        for pattern in pattern_list:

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
                break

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

    unit_defaults = {
        "RBC Count": "million cells/mcL",
        "Neutrophils": "%",
        "Lymphocytes": "%"
    }

    number_pattern = re.compile(
        r"([-+]?\d+(?:,\d{3})*(?:\.\d+)?)"
    )

    matched_tests = set()

    for i, line in enumerate(lines):

        matched_test = None
        matched_alias = None

        # Find matching laboratory test name

        for test_name, aliases in LAB_TESTS.items():

            for alias in sorted(aliases, key=len, reverse=True):

                pattern = (
                    r"^\s*" +
                    re.escape(alias) +
                    r"(?:\s*[:\-]|\s+|$)"
                )

                if re.search(pattern, line, re.IGNORECASE):

                    matched_test = test_name
                    matched_alias = alias
                    break

            if matched_test:
                break

        if not matched_test:
            continue

        if matched_test in matched_tests:
            continue

        # Check same line first

        remaining_text = re.sub(
            r"^\s*" + re.escape(matched_alias),
            "",
            line,
            count=1,
            flags=re.IGNORECASE
        )

        value_match = number_pattern.search(remaining_text)

        source_line = line

        # If no value on the same line, check next lines

        if not value_match:

            for j in range(i + 1, min(i + 4, len(lines))):

                candidate = lines[j]

                value_match = number_pattern.search(candidate)

                if value_match:
                    source_line += " | " + candidate
                    break

        if not value_match:
            continue

        value = value_match.group(1).replace(",", "")

        # Extract unit from source text

        unit_match = re.search(
            r"(g/dL|mg/dL|cells/mcL|million cells/mcL|U/L|"
            r"mmol/L|%|mIU/L|mL/min)",
            source_line,
            re.IGNORECASE
        )

        unit = (
            unit_match.group(1)
            if unit_match
            else unit_defaults.get(matched_test, "")
        )

        results.append({

            "testName": matched_test,

            "value": value,

            "unit": unit,

            "sourceLine": source_line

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
# =====================================================
# MEDICAL REPORT ANALYSIS API
# =====================================================

@app.route("/analyzeReport", methods=["POST"])
def analyze_report():

    temporary_file = None

    try:

        # ---------------------------------------------
        # STEP 1: VALIDATE UPLOADED FILE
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
        # STEP 2: SAVE TEMPORARY FILE
        # ---------------------------------------------

        temporary_file = os.path.join(

            os.getcwd(),

            "temp_report_" + str(uuid.uuid4()) + extension

        )

        uploaded_file.save(temporary_file)

        print("\n========== MEDICAL REPORT ANALYSIS ==========")

        print("Uploaded File:", uploaded_file.filename)

        # ---------------------------------------------
        # STEP 3: EXTRACT REPORT TEXT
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
                    "Unable to extract text from this report. "
                    "Please upload a clearer PDF or image."
                )

            }), 422

        # ---------------------------------------------
        # STEP 4: LIMIT TEXT LENGTH
        # ---------------------------------------------

        extracted_text = extracted_text[
            :MAX_TEXT_LENGTH
        ]

        print("\nEXTRACTED REPORT TEXT:")
        print(extracted_text[:5000])

        # ---------------------------------------------
        # STEP 5: EXTRACT PATIENT INFORMATION
        # ---------------------------------------------

        patient_info = extract_patient_info(
            extracted_text
        )

        print("\nPATIENT INFORMATION:")
        print(patient_info)

        # ---------------------------------------------
        # STEP 6: BIOMEDICAL ENTITY EXTRACTION
        # ---------------------------------------------

        medical_entities = extract_entities(
            extracted_text
        )

        print("\nMEDICAL ENTITIES:")
        print(medical_entities)

        # ---------------------------------------------
        # STEP 7: EXTRACT LABORATORY VALUES
        # ---------------------------------------------

        lab_results = extract_lab_values(
            extracted_text
        )

        print("\nEXTRACTED LABORATORY RESULTS:")
        print(lab_results)

        # ---------------------------------------------
        # STEP 8: INTERPRET LABORATORY RESULTS
        # ---------------------------------------------

        interpreted_results = interpret_lab_results(

            lab_results,

            gender=patient_info.get("gender")

        )

        print("\nINTERPRETED LAB RESULTS:")
        print(interpreted_results)

        # ---------------------------------------------
        # STEP 9: GENERATE MEDICAL SUMMARY
        # ---------------------------------------------

        medical_summary = generate_medical_summary(
            interpreted_results
        )

        print("\nMEDICAL FINDINGS SUMMARY:")
        print(medical_summary)

        # ---------------------------------------------
        # STEP 10: BUILD ANALYSIS RESPONSE
        # ---------------------------------------------

        analysis = {

            # Patient information

            "patientInfo": patient_info,

            # Original extracted report text

            "extractedText": extracted_text,

            # BioBERT entities

            "medicalEntities": medical_entities,

            "entityCount": len(
                medical_entities
            ),

            # Laboratory results

            "labResults": interpreted_results,

            "labResultCount": len(
                interpreted_results
            ),

            # Medical findings summary

            "medicalSummary": medical_summary

        }

        # ---------------------------------------------
        # STEP 11: FINAL JSON RESPONSE
        # ---------------------------------------------

        print("\nAnalysis completed successfully.")

        print("=============================================\n")

        return jsonify({

            "success": True,

            "message": (
                "Medical report analysis completed successfully."
            ),

            "analysis": analysis,

            "disclaimer": (

                "This AI-assisted analysis extracts information "
                "from the uploaded medical report. Laboratory "
                "reference ranges are general screening values "
                "and may differ from the reporting laboratory. "
                "Some extracted values or entities may contain "
                "errors. All results must be verified against "
                "the original report and reviewed by a qualified "
                "healthcare professional. This system does not "
                "provide a medical diagnosis or treatment."

            )

        }), 200

    # ---------------------------------------------
    # ERROR HANDLING
    # ---------------------------------------------

    except Exception as e:

        print("\nMEDICAL REPORT ANALYSIS ERROR:")
        print(str(e))

        return jsonify({

            "success": False,

            "message": (
                "Medical report analysis failed."
            ),

            "error": str(e)

        }), 500

    # ---------------------------------------------
    # DELETE TEMPORARY FILE
    # ---------------------------------------------

    finally:

        if (
            temporary_file and
            os.path.exists(temporary_file)
        ):

            try:

                os.remove(temporary_file)

                print("Temporary report file removed.")

            except Exception as cleanup_error:

                print(
                    "Temporary file cleanup error:",
                    str(cleanup_error)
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
# MEDICAL FINDINGS SUMMARY
# =====================================================

def generate_medical_summary(lab_results):

    categories = {

        "Blood Count": [
            "Hemoglobin",
            "Total WBC Count",
            "Platelet Count",
            "RBC Count",
            "Neutrophils",
            "Lymphocytes"
        ],

        "Blood Glucose": [
            "Fasting Blood Sugar",
            "Random Blood Sugar"
        ],

        "Lipid Profile": [
            "Total Cholesterol",
            "HDL Cholesterol",
            "LDL Cholesterol",
            "Triglycerides"
        ],

        "Kidney Function": [
            "Blood Urea",
            "Serum Creatinine"
        ],

        "Liver Function": [
            "SGOT (AST)",
            "SGPT (ALT)",
            "Total Bilirubin"
        ]

    }

    summary = []

    total_results = len(lab_results)

    abnormal_results = [
        item for item in lab_results
        if item["status"] in [
            "Above Reference Range",
            "Below Reference Range"
        ]
    ]

    normal_results = [
        item for item in lab_results
        if item["status"] == "Within Reference Range"
    ]

    unavailable_results = [
        item for item in lab_results
        if item["status"] == "Reference Range Unavailable"
    ]

    for category, test_names in categories.items():

        category_results = [
            item for item in lab_results
            if item["testName"] in test_names
        ]

        if not category_results:
            continue

        abnormal = [
            item for item in category_results
            if item["status"] in [
                "Above Reference Range",
                "Below Reference Range"
            ]
        ]

        normal = [
            item for item in category_results
            if item["status"] == "Within Reference Range"
        ]

        unavailable = [
            item for item in category_results
            if item["status"] == "Reference Range Unavailable"
        ]

        if abnormal:

            description = (
                f"{len(abnormal)} of "
                f"{len(category_results)} extracted values "
                "are outside the configured reference ranges."
            )

        elif unavailable and not normal:

            description = (
                "Reference range comparison is unavailable "
                "for these extracted values."
            )

        else:

            description = (
                "No extracted values in this category "
                "were outside the configured reference ranges."
            )

        summary.append({

            "category": category,

            "description": description,

            "totalTests": len(category_results),

            "abnormalCount": len(abnormal),

            "normalCount": len(normal),

            "unavailableCount": len(unavailable),

            "findings": abnormal,

            "normalResults": normal,

            "unavailableResults": unavailable

        })

    return {

        "totalResults": total_results,

        "abnormalCount": len(abnormal_results),

        "normalCount": len(normal_results),

        "unavailableCount": len(unavailable_results),

        "categories": summary,

        "abnormalResults": abnormal_results,

        "message": (
            "Laboratory findings have been grouped "
            "for clinician review."
        )

    }

# =====================================================
# RUN SERVER
# =====================================================

if __name__ == "__main__":

    app.run(

        host="0.0.0.0",

        port=8001,

        debug=True

    )