import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import {
  Box,
  Paper,
  Typography,
  CircularProgress,
  LinearProgress,
  Chip,
  Fade,
} from "@mui/material";

import PsychologyIcon from "@mui/icons-material/Psychology";
import CoronavirusIcon from "@mui/icons-material/Coronavirus";
import VaccinesIcon from "@mui/icons-material/Vaccines";
import axios from "axios";

const API_URL = "http://localhost:5000";

export default function DiseasePrediction() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [predictions, setPredictions] = useState([]);
  const [symptoms, setSymptoms] = useState([]);
  const [diseaseInfo, setDiseaseInfo] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadPrediction = async () => {
      try {
        const storedPrediction = localStorage.getItem("prediction");
        const storedSymptoms = localStorage.getItem("selectedSymptoms");

        const predictionData = storedPrediction
          ? JSON.parse(storedPrediction)
          : [];

        const symptomData = storedSymptoms
          ? JSON.parse(storedSymptoms)
          : [];

        const validPredictions = Array.isArray(predictionData)
          ? predictionData
          : predictionData
          ? [predictionData]
          : [];

        const validSymptoms = Array.isArray(symptomData)
          ? symptomData
          : [];

        if (!active) return;

        setPredictions(validPredictions);
        setSymptoms(validSymptoms);

        if (validPredictions.length === 0) {
          setError(
            "No prediction found. Please enter your symptoms and try again."
          );
          return;
        }

        const disease = validPredictions[0]?.disease;
        console.log(disease);

        if (!disease || typeof disease !== "string") {
          setError("The predicted disease name is unavailable.");
          return;
        }

        try {
          const response = await axios.get(
            `${API_URL}/diseaseInfo/${encodeURIComponent(
              disease.trim()
            )}`
          );

          if (!active) return;

          console.log("Predicted disease:", disease);
          console.log("Disease information response:", response.data);

          const rawInfo =
            response.data?.diseaseInfo || response.data || {};

          const normalizedRisk = String(
            rawInfo.risk ||
              rawInfo.riskLevel ||
              rawInfo.severity ||
              "Not assessed"
          ).trim();

          const normalizedInfo = {
            description:
              rawInfo.description ||
              "Disease information is not available.",
            risk: normalizedRisk,
            specialist:
              rawInfo.specialist || "General Physician",
            precautions: Array.isArray(rawInfo.precautions)
              ? rawInfo.precautions
              : [],
          };

          setDiseaseInfo(normalizedInfo);

          localStorage.setItem(
            "diseaseInfo",
            JSON.stringify(normalizedInfo)
          );
        } catch (apiError) {
          console.error(
            "Disease information API error:",
            apiError.response?.data || apiError.message
          );

          if (!active) return;

          setDiseaseInfo({
            description:
              "Disease information could not be loaded. Please try again later.",
            risk: "Not assessed",
            specialist: "General Physician",
            precautions: [],
          });

          setError(
            "Disease details could not be loaded. The prediction is still available."
          );
        }
      } catch (err) {
        console.error("Unable to load prediction:", err);

        if (active) {
          setError(
            "Unable to read prediction data. Please enter your symptoms again."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadPrediction();

    return () => {
      active = false;
    };
  }, []);

  const getConfidenceColor = (confidence) => {
    const value = Number(confidence);

    if (value >= 50) return "success";
    if (value >= 20) return "warning";

    return "error";
  };

  const getRiskColor = (risk) => {
    const normalizedRisk = String(risk || "")
      .trim()
      .toLowerCase();

    if (normalizedRisk === "high" || normalizedRisk === "critical") {
      return "error";
    }

    if (
      normalizedRisk === "medium" ||
      normalizedRisk === "moderate" ||
      normalizedRisk === "not assessed"
    ) {
      return "warning";
    }

    if (normalizedRisk === "low") {
      return "success";
    }

    return "warning";
  };

  const formatSymptom = (symptom) => {
    if (typeof symptom !== "string") {
      return String(symptom);
    }

    return symptom
      .replace(/_/g, " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  };

  const risk = String(diseaseInfo?.risk || "Not assessed").trim();
  const normalizedRisk = risk.toLowerCase();

  const riskMessage =
    normalizedRisk === "high" || normalizedRisk === "critical"
      ? "A high-risk label was returned by the disease information service. Please seek prompt medical evaluation."
      : normalizedRisk === "medium" ||
        normalizedRisk === "moderate"
      ? "A moderate-risk label was returned. Consider consulting a healthcare professional."
      : normalizedRisk === "low"
      ? "The service returned a low-risk label. Continue monitoring your symptoms and seek medical advice if they worsen."
      : "Risk level could not be assessed from the available data. Consult a healthcare professional if you are concerned.";

  if (loading) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          bgcolor: "#F5F8FC",
          p: 2,
        }}
      >
        <Paper
          sx={{
            p: 6,
            borderRadius: 5,
            width: "100%",
            maxWidth: 450,
            textAlign: "center",
          }}
        >
          <PsychologyIcon
            sx={{
              fontSize: 70,
              color: "#1976d2",
            }}
          />

          <Typography variant="h4" fontWeight="bold" mt={2}>
            AI Disease Analysis
          </Typography>

          <Typography color="text.secondary" mt={2}>
            Loading your CareBridge prediction...
          </Typography>

          <CircularProgress size={50} sx={{ mt: 4 }} />
        </Paper>
      </Box>
    );
  }
    return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "#F3F7FC",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        px: 2,
        py: 3,
      }}
    >
      <Fade in timeout={500}>
        <Paper
          elevation={3}
          sx={{
            width: "100%",
            maxWidth: 1200,
            borderRadius: 4,
            p: { xs: 2, md: 3 },
          }}
        >
          {/* HEADER */}

          <Box
            sx={{
              mb: 3,
              borderBottom: "1px solid #e5e7eb",
              pb: 2,
            }}
          >
            <Typography
              variant="h4"
              fontWeight="bold"
              color="primary"
              sx={{ fontSize: { xs: 23, md: 30 } }}
            >
              🤖 AI Disease Prediction
            </Typography>

            <Typography color="text.secondary" mt={1}>
              CareBridge AI health analysis based on the symptoms entered.
            </Typography>
          </Box>

          {error && (
            <Paper
              variant="outlined"
              sx={{
                p: 2,
                mb: 2,
                bgcolor: "#fff7ed",
                borderColor: "#fdba74",
              }}
            >
              <Typography color="text.primary">
                {error}
              </Typography>
            </Paper>
          )}

          {/* MAIN CONTENT */}

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                md: "1fr 1fr",
              },
              gap: 2,
            }}
          >
            {/* LEFT COLUMN */}

            <Box>
              {/* TOP PREDICTION */}

              <Paper
                variant="outlined"
                sx={{
                  p: 2,
                  borderRadius: 3,
                  mb: 2,
                }}
              >
                <Typography
                  color="text.secondary"
                  fontSize={13}
                  fontWeight="bold"
                >
                  🥇 TOP PREDICTION
                </Typography>

                {predictions.length > 0 ? (
                  <>
                    <Box
                      display="flex"
                      justifyContent="space-between"
                      alignItems="center"
                      gap={2}
                      mt={1}
                    >
                      <Typography
                        variant="h5"
                        fontWeight="bold"
                      >
                        {predictions[0].disease}
                      </Typography>

                      <Chip
                        label={`${Number(
                          predictions[0].confidence || 0
                        ).toFixed(2)}%`}
                        color={getConfidenceColor(
                          predictions[0].confidence
                        )}
                        sx={{ fontWeight: "bold" }}
                      />
                    </Box>

                    <LinearProgress
                      variant="determinate"
                      value={Math.min(
                        100,
                        Math.max(
                          0,
                          Number(predictions[0].confidence) || 0
                        )
                      )}
                      color={getConfidenceColor(
                        predictions[0].confidence
                      )}
                      sx={{
                        mt: 2,
                        height: 8,
                        borderRadius: 5,
                      }}
                    />
                  </>
                ) : (
                  <Typography mt={2}>
                    No disease predictions are available.
                  </Typography>
                )}
              </Paper>

              {/* OTHER PREDICTIONS */}

              <Paper
                variant="outlined"
                sx={{
                  p: 2,
                  borderRadius: 3,
                  mb: 2,
                }}
              >
                <Typography fontWeight="bold" mb={1}>
                  📊 Other Possible Predictions
                </Typography>

                {predictions.slice(1, 3).length > 0 ? (
                  predictions.slice(1, 3).map((item, index) => (
                    <Box
                      key={`${item.disease}-${index}`}
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 2,
                        py: 1,
                        borderBottom:
                          index === 0
                            ? "1px solid #eee"
                            : "none",
                      }}
                    >
                      <Typography>
                        {index === 0 ? "🥈" : "🥉"}{" "}
                        {item.disease}
                      </Typography>

                      <Chip
                        label={`${Number(
                          item.confidence || 0
                        ).toFixed(2)}%`}
                        size="small"
                        color={getConfidenceColor(item.confidence)}
                      />
                    </Box>
                  ))
                ) : (
                  <Typography color="text.secondary">
                    No additional predictions available.
                  </Typography>
                )}
              </Paper>

              {/* SYMPTOMS */}

              <Paper
                variant="outlined"
                sx={{ p: 2, borderRadius: 3 }}
              >
                <Box
                  display="flex"
                  alignItems="center"
                  mb={1}
                >
                  <VaccinesIcon
                    color="primary"
                    sx={{ mr: 1 }}
                  />

                  <Typography fontWeight="bold">
                    Symptoms Entered
                  </Typography>
                </Box>

                <Box
                  sx={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 0.7,
                  }}
                >
                  {symptoms.length > 0 ? (
                    symptoms.map((symptom, index) => (
                      <Chip
                        key={`${symptom}-${index}`}
                        size="small"
                        label={formatSymptom(symptom)}
                        color="primary"
                        variant="outlined"
                      />
                    ))
                  ) : (
                    <Typography color="text.secondary">
                      No symptoms available.
                    </Typography>
                  )}
                </Box>
              </Paper>
            </Box>

            {/* RIGHT COLUMN */}

            <Box>
              {/* DISEASE INFORMATION */}

              <Paper
                variant="outlined"
                sx={{
                  p: 2,
                  borderRadius: 3,
                  mb: 2,
                }}
              >
                <Box
                  display="flex"
                  alignItems="center"
                  mb={1}
                >
                  <CoronavirusIcon
                    color="error"
                    sx={{ mr: 1 }}
                  />

                  <Typography fontWeight="bold">
                    Disease Information
                  </Typography>
                </Box>

                <Typography
                  color="text.secondary"
                  fontSize={14}
                  lineHeight={1.7}
                >
                  {diseaseInfo?.description ||
                    "Disease information is not available."}
                </Typography>
              </Paper>

              {/* RISK AND SPECIALIST */}

              <Paper
                variant="outlined"
                sx={{
                  p: 2,
                  borderRadius: 3,
                  mb: 2,
                }}
              >
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: {
                      xs: "1fr 1fr",
                      sm: "1fr 1fr",
                    },
                    gap: 2,
                  }}
                >
                  <Box>
                    <Typography fontWeight="bold" fontSize={14}>
                      🛡️ AI Risk Level
                    </Typography>

                    <Chip
                      label={risk}
                      color={getRiskColor(risk)}
                      size="small"
                      sx={{
                        mt: 1,
                        fontWeight: "bold",
                      }}
                    />
                  </Box>

                  <Box>
                    <Typography fontWeight="bold" fontSize={14}>
                      🩺 Recommended Specialist
                    </Typography>

                    <Typography
                      color="primary"
                      fontWeight="bold"
                      mt={1}
                      fontSize={15}
                    >
                      {diseaseInfo?.specialist ||
                        "General Physician"}
                    </Typography>
                  </Box>
                </Box>
              </Paper>

              {/* PRECAUTIONS */}

              <Paper
                variant="outlined"
                sx={{ p: 2, borderRadius: 3 }}
              >
                <Typography fontWeight="bold" mb={1}>
                  💊 Recommended Precautions
                </Typography>

                {diseaseInfo?.precautions?.length > 0 ? (
                  diseaseInfo.precautions.map((item, index) => (
                    <Box
                      key={index}
                      sx={{
                        display: "flex",
                        alignItems: "flex-start",
                        py: 0.5,
                      }}
                    >
                      <Typography
                        sx={{
                          color: "success.main",
                          mr: 1,
                          fontWeight: "bold",
                        }}
                      >
                        ✓
                      </Typography>

                      <Typography fontSize={14}>
                        {item}
                      </Typography>
                    </Box>
                  ))
                ) : (
                  <Typography color="text.secondary" fontSize={14}>
                    No precautions are available from the disease
                    information service.
                  </Typography>
                )}
              </Paper>
            </Box>
          </Box>
                    {/* RISK MESSAGE */}

          <Box
            sx={{
              mt: 2,
              p: 2,
              borderRadius: 2,
              bgcolor:
                normalizedRisk === "high" ||
                normalizedRisk === "critical"
                  ? "#FFF1F1"
                  : normalizedRisk === "low"
                  ? "#EDF7ED"
                  : "#FFF8E1",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Typography
              align="center"
              sx={{
                fontSize: 14,
                lineHeight: 1.7,
              }}
            >
              {riskMessage}
            </Typography>
          </Box>

          {/* RISK ASSESSMENT AND APPOINTMENT BUTTONS */}

          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              flexWrap: "wrap",
              gap: 2,
              mt: 3,
            }}
          >
            <Box
              component="button"
              type="button"
              onClick={() => {
                localStorage.setItem(
                  "prediction",
                  JSON.stringify(predictions[0].disease)
                );

                localStorage.setItem(
                  "selectedSymptoms",
                  JSON.stringify(symptoms)
                );

                router.push("/riskassessment");
              }}
              sx={{
                border: "none",
                bgcolor: "#0f766e",
                color: "white",
                px: 4,
                py: 1.5,
                borderRadius: 2,
                fontSize: 15,
                fontWeight: "bold",
                cursor: "pointer",
                "&:hover": {
                  bgcolor: "#115e59",
                },
              }}
            >
              🛡️ Risk Assessment
            </Box>

            <Box
              component="button"
              type="button"
              onClick={() => router.push("/nearbyhospitals")}
              sx={{
                border: "none",
                bgcolor: "#1976d2",
                color: "white",
                px: 4,
                py: 1.5,
                borderRadius: 2,
                fontSize: 15,
                fontWeight: "bold",
                cursor: "pointer",
                "&:hover": {
                  bgcolor: "#125aa3",
                },
              }}
            >
              🏥 Book Appointment
            </Box>
          </Box>

          {/* DISCLAIMER */}

          <Typography
            sx={{
              textAlign: "center",
              mt: 2,
              fontSize: 12,
              color: "text.secondary",
            }}
          >
            AI-generated preliminary screening only. This
            information is not a medical diagnosis.
          </Typography>
        </Paper>
      </Fade>
    </Box>
  );
}