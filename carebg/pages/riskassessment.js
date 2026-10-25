
import { useEffect, useState } from "react";
import axios from "axios";
import { useRouter } from "next/router";
import EmergencyEscalation from "../components/EmergencyEscalation";

const API_URL = "http://localhost:5000";

export default function RiskAssessment() {
  const router = useRouter();

  const [patientId, setPatientId] = useState("");
  const [prediction, setPrediction] = useState(null);
  const [symptoms, setSymptoms] = useState([]);
  const [severity, setSeverity] = useState("moderate");
  const [assessment, setAssessment] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [saveMessage, setSaveMessage] = useState("");

  useEffect(() => {
    try {
      const storedPrediction = localStorage.getItem("prediction");
      const storedSymptoms = localStorage.getItem("selectedSymptoms");
      const storedSeverity = localStorage.getItem("severity");
      const storedPatientId =
        localStorage.getItem("patientId") ||
        localStorage.getItem("userId");

      if (storedPrediction) {
        setPrediction(JSON.parse(storedPrediction));
      }

      if (storedSymptoms) {
        const parsedSymptoms = JSON.parse(storedSymptoms);

        setSymptoms(
          Array.isArray(parsedSymptoms) ? parsedSymptoms : []
        );
      }

      if (storedSeverity) {
        setSeverity(storedSeverity);
      }

      if (storedPatientId) {
        setPatientId(storedPatientId);
      }
    } catch (err) {
      console.error("Unable to read saved assessment data:", err);
      setError("Unable to load saved patient information.");
    }
  }, []);

  const calculateRisk = async () => {
    setLoading(true);
    setError("");
    setSaveMessage("");
    setAssessment(null);

    try {
      // Step 1: Calculate the risk using the backend.
      const response = await axios.post(
  `${API_URL}/riskAssessment`,
  {
   
    symptoms,
    severity,
    prediction,
  }
);

if (response.data?.success) {
  const result = response.data.assessment;

  setAssessment(result);

  console.log("Risk assessment:", result);
} else {
  throw new Error(
    response.data?.message || "Risk assessment failed."
  );
}

      if (!response.data?.success || !result) {
        throw new Error("The server did not return a risk assessment.");
      }

      setAssessment(result);

      const activePatientId = result.patientId || patientId;

      if (!activePatientId) {
        setSaveMessage(
          "Risk calculated, but patient ID is missing. Assessment history was not saved."
        );
        return;
      }

      // Step 2: Save the assessment to MongoDB.
      try {
        await axios.post(`${API_URL}/api/health-assessments`, {
          patientId: activePatientId,
          symptoms,
          predictedDisease:
            prediction?.disease ||
            result.disease ||
            "Not available",
          riskScore: Number(result.riskScore),
          riskLevel: result.risk || result.severity || "Unknown",
          recommendations: Array.isArray(result.recommendation)
            ? result.recommendation
            : [],
          assessmentSource: "online",
        });

        setSaveMessage("Assessment saved to patient history.");
      } catch (saveError) {
        console.error(
          "Failed to save health assessment:",
          saveError.response?.data || saveError.message
        );

        setSaveMessage(
          "Risk calculated, but saving to patient history failed. Check the backend and MongoDB connection."
        );
      }

      // Step 3: Request emergency escalation for a high risk score.
      // This request works only if the backend route exists.
      if (Number(result.riskScore) >= 60) {
        try {
          await axios.post(`${API_URL}/api/emergency-escalation`, {
            patientId: activePatientId,
            riskScore: Number(result.riskScore),
            riskLevel: result.risk || result.severity || "High",
            symptoms,
          });
        } catch (emergencyError) {
          console.error(
            "Emergency escalation request failed:",
            emergencyError.response?.data ||
              emergencyError.message
          );
        }
      }
    } catch (err) {
      console.error(
        "Risk assessment failed:",
        err.response?.data || err.message
      );

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to calculate risk. Check that the backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  const riskScore = Number(assessment?.riskScore ?? 0);

  const riskColor =
    riskScore >= 80
      ? "#dc2626"
      : riskScore >= 60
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
          <h1 style={styles.title}>CareBridge Risk Assessment</h1>
          <p style={styles.subtitle}>
            Review symptoms, calculate a risk score, and save the
            assessment to the patient health history.
          </p>
        </header>

        <section style={styles.card}>
          <h2 style={styles.sectionTitle}>Patient Information</h2>

          <p>
            <strong>Patient ID:</strong>{" "}
            {patientId || assessment?.patientId || "Not available"}
          </p>

          <p>
            <strong>Predicted Disease:</strong>{" "}
            {prediction?.disease ||
              assessment?.disease ||
              "Not available"}
          </p>

          <p>
            <strong>Symptoms:</strong>{" "}
            {symptoms.length > 0
              ? symptoms.join(", ")
              : "No symptoms loaded"}
          </p>

          <p>
            <strong>Severity selected:</strong> {severity}
          </p>

          {!patientId && (
            <p style={styles.warning}>
              Patient ID was not found in localStorage. Confirm that your
              login page stores it as "patientId" or "userId".
            </p>
          )}

          <button
            type="button"
            onClick={calculateRisk}
            disabled={loading}
            style={{
              ...styles.primaryButton,
              opacity: loading ? 0.65 : 1,
            }}
          >
            {loading ? "Calculating..." : "Calculate Risk Assessment"}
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

        {assessment && (
          <section style={styles.resultCard}>
            <h2 style={styles.sectionTitle}>Assessment Result</h2>

            <div
              style={{
                ...styles.scoreCircle,
                borderColor: riskColor,
              }}
            >
              <span style={{ ...styles.score, color: riskColor }}>
                {Number.isFinite(riskScore) ? riskScore : 0}
              </span>
              <span style={styles.outOf}>/ 100</span>
            </div>

            <h3 style={{ color: riskColor, textAlign: "center" }}>
              {assessment.risk || assessment.severity || "Risk level unavailable"}
            </h3>

            <p>
              <strong>Predicted Disease:</strong>{" "}
              {assessment.disease ||
                prediction?.disease ||
                "Not available"}
            </p>

            <p>
              <strong>Confidence:</strong>{" "}
              {assessment.confidence != null
                ? `${assessment.confidence}%`
                : "Not available"}
            </p>

            <h3>Recommendations</h3>

            {Array.isArray(assessment.recommendation) &&
            assessment.recommendation.length > 0 ? (
              <ul>
                {assessment.recommendation.map((item, index) => (
                  <li key={`${index}-${item}`} style={styles.listItem}>
                    {item}
                  </li>
                ))}
              </ul>
            ) : (
              <p>Follow up with a qualified healthcare professional.</p>
            )}

            <p style={styles.disclaimer}>
              Important: This is a demonstration risk estimate, not a
              medically validated diagnosis. It must not replace
              professional medical evaluation. If symptoms are severe
              or life-threatening, seek emergency medical care.
            </p>

            <EmergencyEscalation
              patientId={patientId || assessment.patientId || ""}
              riskScore={riskScore}
              riskLevel={assessment.risk || assessment.severity || ""}
              symptoms={symptoms}
            />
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

