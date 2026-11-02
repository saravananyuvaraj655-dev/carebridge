import { useEffect, useState } from "react";
import axios from "axios";
import { useRouter } from "next/router";
import EmergencyEscalation from "../components/EmergencyEscalation";

const API_URL = "http://localhost:5000";

// Extract the disease name from different prediction formats.
function getDiseaseName(value) {
  if (!value) return "";

  if (typeof value === "string") {
    const text = value.trim();

    if (!text) return "";

    try {
      return getDiseaseName(JSON.parse(text));
    } catch {
      return text;
    }
  }

  if (Array.isArray(value)) {
    return getDiseaseName(value[0]);
  }

  return (
    value.disease ||
    value.predictedDisease ||
    value.predicted_disease ||
    value.predictedDiseaseName ||
    value.name ||
    value.predictions?.[0]?.disease ||
    value.predictions?.[0]?.predictedDisease ||
    value.prediction?.disease ||
    value.result?.disease ||
    value.result?.predictions?.[0]?.disease ||
    value.data?.disease ||
    value.data?.predictions?.[0]?.disease ||
    ""
  );
}

// Extract confidence from the prediction when available.
function getConfidence(value) {
  if (!value) return null;

  const item = Array.isArray(value) ? value[0] : value;

  if (!item || typeof item !== "object") {
    return null;
  }

  const rawConfidence =
    item.confidence ??
    item.probability ??
    item.predictions?.[0]?.confidence ??
    item.predictions?.[0]?.probability ??
    item.prediction?.confidence ??
    item.result?.confidence ??
    item.result?.predictions?.[0]?.confidence ??
    item.data?.confidence;

  if (rawConfidence === undefined || rawConfidence === null) {
    return null;
  }

  const number = Number(rawConfidence);

  return Number.isFinite(number) ? number : null;
}

// Read saved JSON or plain text safely.
function readStoredValue(key) {
  if (typeof window === "undefined") return null;

  const value = window.localStorage.getItem(key);

  if (!value) return null;

  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}

export default function RiskAssessment() {
  const router = useRouter();

  const [patientId, setPatientId] = useState("");
  const [prediction, setPrediction] = useState(null);
  const [symptoms, setSymptoms] = useState([]);
  const [severity, setSeverity] = useState("moderate");

  const [assessment, setAssessment] = useState(null);

  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  const [error, setError] = useState("");
  const [saveMessage, setSaveMessage] = useState("");

  // Load prediction information and patient details.
  useEffect(() => {
    async function loadPageData() {
      try {
        setError("");

        // Load prediction from the previous page.
        const storedPrediction = readStoredValue("prediction");

        const storedSymptoms =
          readStoredValue("selectedSymptoms") ??
          readStoredValue("symptoms");

        const storedSeverity = readStoredValue("severity");

        if (storedPrediction) {
          setPrediction(
            typeof storedPrediction === "string"
              ? { disease: storedPrediction }
              : storedPrediction
          );
        }

        if (Array.isArray(storedSymptoms)) {
          setSymptoms(storedSymptoms);
        } else if (typeof storedSymptoms === "string") {
          setSymptoms(
            storedSymptoms
              .split(",")
              .map((item) => item.trim())
              .filter(Boolean)
          );
        }

        if (storedSeverity) {
          setSeverity(String(storedSeverity));
        }

        // Get patient ID from the backend's latest-login API.
        const response = await axios.get(
          `${API_URL}/lastlogin`
        );

        if (!response.data?.success) {
          throw new Error(
            response.data?.message ||
              "Unable to retrieve the latest login."
          );
        }

        const login = response.data;

        if (!login.patientId) {
          throw new Error(
            "Patient ID is missing from the /lastlogin response."
          );
        }

        if (
          login.role &&
          String(login.role).toLowerCase() !== "patient"
        ) {
          throw new Error(
            "The latest login does not belong to a patient."
          );
        }

        setPatientId(login.patientId);
      } catch (err) {
        console.error(
          "Risk Assessment page loading error:",
          err.response?.data || err.message
        );

        setError(
          err.response?.data?.message ||
            err.message ||
            "Unable to load patient information."
        );
      } finally {
        setPageLoading(false);
      }
    }

    loadPageData();
  }, []);

  // Extract the disease name for display and API requests.
  const predictedDisease =
    getDiseaseName(prediction) ||
    getDiseaseName(assessment);

  const predictionConfidence = getConfidence(prediction);

  // Calculate risk using the backend API.
  async function calculateRisk() {
    setLoading(true);
    setError("");
    setSaveMessage("");
    setAssessment(null);

    try {
      if (!patientId) {
        throw new Error(
          "Patient ID is missing. Check your /lastlogin API."
        );
      }

      if (!symptoms.length) {
        throw new Error(
          "No symptoms were loaded. Return to the Symptom Checker and try again."
        );
      }

      // Send the extracted disease as well as the full prediction.
      const response = await axios.post(
        `${API_URL}/riskAssessment`,
        {
          patientId,
          symptoms,
          severity,
          prediction,
          predictedDisease,
          disease: predictedDisease,
        }
      );

      if (
        !response.data?.success ||
        !response.data?.assessment
      ) {
        throw new Error(
          response.data?.message ||
            "The server did not return a risk assessment."
        );
      }

      const result = response.data.assessment;

      setAssessment(result);

      const activePatientId =
        result.patientId || patientId;

      const riskScore = Number(result.riskScore);

      // Save the assessment to patient health history.
      try {
        if (!Number.isFinite(riskScore)) {
          throw new Error(
            "The backend returned an invalid risk score."
          );
        }

        const historyResponse = await axios.post(
          `${API_URL}/api/health-assessments`,
          {
            patientId: activePatientId,
            symptoms,
            predictedDisease:
              predictedDisease ||
              getDiseaseName(result) ||
              "Not available",
            riskScore,
            riskLevel:
              result.risk ||
              result.severity ||
              "Unknown",
            recommendations: Array.isArray(
              result.recommendation
            )
              ? result.recommendation
              : [],
            assessmentSource: "online",
          }
        );

        if (historyResponse.data?.success) {
          setSaveMessage(
            "Assessment saved to patient health history successfully."
          );
        } else {
          setSaveMessage(
            "Risk calculated, but health-history saving was not confirmed."
          );
        }
      } catch (saveError) {
        console.error(
          "Health history saving error:",
          saveError.response?.data ||
            saveError.message
        );

        setSaveMessage(
          "Risk calculated, but saving to patient history failed. Check the health-assessments API."
        );
      }

      // Emergency escalation for High and Critical scores only.
      if (riskScore >= 70) {
        try {
          const emergencyResponse = await axios.post(
            `${API_URL}/api/emergency-escalation`,
            {
              patientId: activePatientId,
              riskScore,
              riskLevel:
                result.risk ||
                result.severity ||
                (riskScore >= 90 ? "Critical" : "High"),
              symptoms,
            }
          );

          console.log(
            "Emergency escalation response:",
            emergencyResponse.data
          );
        } catch (emergencyError) {
          console.error(
            "Emergency escalation error:",
            emergencyError.response?.data ||
              emergencyError.message
          );
        }
      } else {
        console.log(
          "Emergency escalation not triggered. Risk score:",
          riskScore
        );
      }
    } catch (err) {
      console.error(
        "Risk assessment error:",
        err.response?.data || err.message
      );

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to calculate the risk assessment."
      );
    } finally {
      setLoading(false);
    }
  }

  const riskScore = Number(
    assessment?.riskScore ?? 0
  );

  // Risk colours aligned with EmergencyEscalation.js.
  const riskColor =
    riskScore >= 90
      ? "#dc2626"
      : riskScore >= 70
      ? "#ea580c"
      : riskScore >= 40
      ? "#ca8a04"
      : "#16a34a";

  return (
    <main style={styles.page}>
      <div style={styles.container}>
        <button
          type="button"
          onClick={() => router.back()}
          style={styles.backButton}
        >
          ← Back
        </button>

        <header style={styles.header}>
          <h1 style={styles.title}>
            CareBridge Risk Assessment
          </h1>

          <p style={styles.subtitle}>
            Review symptoms, calculate a risk score, and save
            the assessment to the patient health history.
          </p>
        </header>

        {/* PATIENT INFORMATION */}
        <section style={styles.card}>
          <h2 style={styles.sectionTitle}>
            Patient Information
          </h2>

          {pageLoading ? (
            <p>Loading patient information...</p>
          ) : (
            <>
              <p>
                <strong>Patient ID:</strong>{" "}
                {patientId || "Not available"}
              </p>

              <p>
                <strong>Predicted Disease:</strong>{" "}
                {predictedDisease || "Not available"}
              </p>

              {predictionConfidence !== null && (
                <p>
                  <strong>Prediction Confidence:</strong>{" "}
                  {predictionConfidence}%
                </p>
              )}

              <p>
                <strong>Symptoms:</strong>{" "}
                {symptoms.length
                  ? symptoms.join(", ")
                  : "No symptoms loaded"}
              </p>

              <p>
                <strong>Severity selected:</strong>{" "}
                {severity}
              </p>
            </>
          )}

          {!pageLoading && !patientId && (
            <p style={styles.warning}>
              Patient ID could not be retrieved. Check your
              backend /lastlogin API.
            </p>
          )}

          {!pageLoading &&
            !predictedDisease && (
              <p style={styles.warning}>
                The disease prediction was not received from
                the previous page. Make sure the AI Disease
                Prediction page saves the prediction before
                navigating here.
              </p>
            )}

          <button
            type="button"
            onClick={calculateRisk}
            disabled={
              loading ||
              pageLoading ||
              !patientId
            }
            style={{
              ...styles.primaryButton,
              opacity:
                loading || pageLoading || !patientId
                  ? 0.65
                  : 1,
            }}
          >
            {loading
              ? "Calculating..."
              : "Calculate Risk Assessment"}
          </button>

          {error && (
            <p role="alert" style={styles.error}>
              {error}
            </p>
          )}

          {saveMessage && (
            <p role="status" style={styles.message}>
              {saveMessage}
            </p>
          )}
        </section>

        {/* RISK ASSESSMENT RESULT */}
        {assessment && (
          <section style={styles.resultCard}>
            <h2 style={styles.sectionTitle}>
              Assessment Result
            </h2>

            <div
              style={{
                ...styles.scoreCircle,
                borderColor: riskColor,
              }}
            >
              <span
                style={{
                  ...styles.score,
                  color: riskColor,
                }}
              >
                {Number.isFinite(riskScore)
                  ? riskScore
                  : 0}
              </span>

              <span style={styles.outOf}>
                / 100
              </span>
            </div>

            <h3
              style={{
                color: riskColor,
                textAlign: "center",
              }}
            >
              {assessment.risk ||
                assessment.severity ||
                "Risk level unavailable"}
            </h3>

            <p>
              <strong>Patient ID:</strong>{" "}
              {assessment.patientId || patientId}
            </p>

            <p>
              <strong>Predicted Disease:</strong>{" "}
              {predictedDisease || "Not available"}
            </p>

            <p>
              <strong>Confidence:</strong>{" "}
              {assessment.confidence != null
                ? `${assessment.confidence}%`
                : predictionConfidence !== null
                ? `${predictionConfidence}%`
                : "Not available"}
            </p>

            <h3>Recommendations</h3>

            {Array.isArray(
              assessment.recommendation
            ) &&
            assessment.recommendation.length > 0 ? (
              <ul>
                {assessment.recommendation.map(
                  (item, index) => (
                    <li
                      key={`${index}-${item}`}
                      style={styles.listItem}
                    >
                      {item}
                    </li>
                  )
                )}
              </ul>
            ) : (
              <p>
                Please consult a qualified healthcare
                professional for further advice.
              </p>
            )}

            <p style={styles.disclaimer}>
              Important: This is a demonstration risk estimate,
              not a medically validated diagnosis. It must not
              replace professional medical evaluation. If
              symptoms are severe or life-threatening, seek
              emergency medical care.
            </p>

            <EmergencyEscalation
              patientId={
                patientId ||
                assessment.patientId ||
                ""
              }
              riskScore={riskScore}
              riskLevel={
                assessment.risk ||
                assessment.severity ||
                ""
              }
              symptoms={symptoms}
            />

            <button
              type="button"
              onClick={() =>
                router.push("/appointments")
              }
              style={styles.primaryButton}
            >
              Continue to Book Appointment
            </button>
          </section>
        )}
      </div>
    </main>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f1f5f9",
    padding: "30px 16px",
    fontFamily: "Arial, sans-serif",
    color: "#1e293b",
  },

  container: {
    maxWidth: "800px",
    margin: "0 auto",
  },

  header: {
    textAlign: "center",
    marginBottom: "28px",
  },

  title: {
    color: "#0f766e",
    fontSize: "30px",
    marginBottom: "10px",
  },

  subtitle: {
    color: "#64748b",
    lineHeight: 1.6,
  },

  backButton: {
    border: "none",
    background: "transparent",
    color: "#0f766e",
    cursor: "pointer",
    fontSize: "16px",
    marginBottom: "15px",
  },

  card: {
    background: "#ffffff",
    padding: "25px",
    borderRadius: "14px",
    boxShadow: "0 4px 14px rgba(0,0,0,0.06)",
    marginBottom: "24px",
  },

  resultCard: {
    background: "#ffffff",
    padding: "25px",
    borderRadius: "14px",
    boxShadow: "0 4px 14px rgba(0,0,0,0.06)",
  },

  sectionTitle: {
    color: "#0f766e",
    marginTop: 0,
  },

  primaryButton: {
    width: "100%",
    padding: "14px",
    marginTop: "15px",
    border: "none",
    borderRadius: "8px",
    background: "#0f766e",
    color: "#ffffff",
    fontSize: "16px",
    fontWeight: "bold",
    cursor: "pointer",
  },

  scoreCircle: {
    width: "150px",
    height: "150px",
    margin: "25px auto",
    border: "8px solid",
    borderRadius: "50%",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
  },

  score: {
    fontSize: "42px",
    fontWeight: "bold",
  },

  outOf: {
    fontSize: "14px",
    color: "#64748b",
  },

  listItem: {
    marginBottom: "10px",
    lineHeight: 1.5,
  },

  error: {
    color: "#dc2626",
    marginTop: "15px",
  },

  warning: {
    background: "#fef3c7",
    color: "#92400e",
    padding: "10px",
    borderRadius: "6px",
    lineHeight: 1.5,
  },

  message: {
    color: "#0f766e",
    marginTop: "15px",
  },

  disclaimer: {
    marginTop: "25px",
    padding: "12px",
    borderRadius: "8px",
    background: "#fff7ed",
    color: "#9a3412",
    fontSize: "13px",
    lineHeight: 1.6,
  },
};