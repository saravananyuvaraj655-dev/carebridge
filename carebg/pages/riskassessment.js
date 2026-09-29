import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import axios from "axios";

import {
  Box,
  Paper,
  Typography,
  Button,
  LinearProgress,
  Chip,
  CircularProgress,
  Divider,
} from "@mui/material";

import PsychologyIcon from "@mui/icons-material/Psychology";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import EmergencyEscalation from "../components/EmergencyEscalation";
export default function RiskAssessment() {

  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [assessment, setAssessment] = useState(null);
  const [severity, setSeverity] = useState(5);

  const [prediction, setPrediction] = useState(null);
  const [symptoms, setSymptoms] = useState([]);

  useEffect(() => {

    const storedPrediction =
      JSON.parse(localStorage.getItem("prediction")) || [];

    const storedSymptoms =
      JSON.parse(localStorage.getItem("selectedSymptoms")) || [];

    const storedSeverity =
      Number(localStorage.getItem("severity")) || 5;

    setPrediction(storedPrediction[0] || null);
    setSymptoms(storedSymptoms);
    setSeverity(storedSeverity);

    setLoading(false);

  }, []);
 
  useEffect(() => {

  const saveEmergencyAssessment =
    async () => {

      if (
        !risk ||
        risk.riskScore < 60
      ) {

        return;

      }

      try {

        const patientId =
          localStorage.getItem(
            "patientId"
          ) || "PATIENT_OFFLINE";

        const symptoms =
          JSON.parse(
            localStorage.getItem(
              "selectedSymptoms"
            ) || "[]"
          );

        await fetch(
          "http://localhost:5000/api/emergency-escalation",
          {

            method: "POST",

            headers: {
              "Content-Type":
                "application/json"
            },

            body: JSON.stringify({

              patientId,

              riskScore:
                risk.riskScore,

              riskLevel:
                risk.riskLevel,

              symptoms

            })

          }
        );

      }
      catch (error) {

        console.error(
          "Emergency escalation save failed:",
          error
        );

      }

    };

  saveEmergencyAssessment();

}, [risk]);

  const calculateRisk = async () => {

    try {

      setLoading(true);

      const response = await axios.post(
        "http://localhost:5000/riskAssessment",
        {
          severity: Number(severity),
        }
      );

      console.log("Risk Assessment:", response.data);

      setAssessment(response.data.assessment);

      setLoading(false);

    } catch (error) {

      console.log(
        "Risk Assessment Error:",
        error.response?.data || error.message
      );

      setLoading(false);

    }

  };

  const getRiskColor = (risk) => {

    if (risk === "High") return "error";

    if (risk === "Medium") return "warning";

    return "success";

  };

  const getRiskMessage = (risk) => {

    if (risk === "High") {

      return "⚠️ High-risk condition detected. Medical consultation is strongly recommended.";

    }

    if (risk === "Medium") {

      return "⚠️ Moderate risk detected. Consider consulting a healthcare professional.";

    }

    return "✓ No immediate medical emergency detected. Continue monitoring your symptoms.";

  };

  if (loading) {

    return (

      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          bgcolor: "#F5F8FC",
        }}
      >

        <Paper
          sx={{
            p: 6,
            borderRadius: 5,
            textAlign: "center",
            width: 430,
          }}
        >

          <PsychologyIcon
            sx={{
              fontSize: 65,
              color: "#1976d2",
            }}
          />

          <Typography
            variant="h5"
            fontWeight="bold"
            mt={2}
          >
            AI Risk Assessment
          </Typography>

          <Typography
            color="text.secondary"
            mt={2}
          >
            Analyzing your health information...
          </Typography>

          <CircularProgress
            sx={{ mt: 4 }}
          />

        </Paper>

      </Box>

    );

  }

  return (

    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "#F5F8FC",
        p: { xs: 2, md: 5 },
      }}
    >

      <Paper
        sx={{
          maxWidth: 1200,
          mx: "auto",
          p: { xs: 3, md: 5 },
          borderRadius: 5,
          boxShadow: 3,
        }}
      >

        {/* HEADER */}

        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          flexWrap="wrap"
          gap={2}
        >

          <Box>

            <Typography
              variant="h4"
              fontWeight="bold"
              color="primary"
            >
              🧠 AI Risk Assessment
            </Typography>

            <Typography
              color="text.secondary"
              mt={1}
            >
              CareBridge AI evaluates your symptoms and predicted
              disease to determine your health risk level.
            </Typography>

          </Box>

          {assessment && (

            <Chip
              label={`${assessment.risk} Risk`}
              color={getRiskColor(assessment.risk)}
              sx={{
                fontWeight: "bold",
                fontSize: 16,
                px: 2,
                py: 2.5,
              }}
            />

          )}

        </Box>

        <Divider sx={{ my: 4 }} />

        {/* TWO COLUMN AREA */}

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              md: "1fr 1fr",
            },
            gap: 3,
          }}
        >

          {/* LEFT */}

          <Paper
            variant="outlined"
            sx={{
              p: 3,
              borderRadius: 4,
            }}
          >

            <Typography
              variant="h6"
              fontWeight="bold"
              mb={2}
            >
              🥇 Predicted Disease
            </Typography>

            <Typography
              variant="h4"
              color="primary"
              fontWeight="bold"
            >
              {prediction?.disease || "Not available"}
            </Typography>

            <Typography
              color="text.secondary"
              mt={1}
            >
              Prediction Confidence
            </Typography>

            {prediction && (

              <>

                <Chip
                  label={`${prediction.confidence}%`}
                  color={
                    prediction.confidence >= 50
                      ? "warning"
                      : "error"
                  }
                  sx={{
                    mt: 1,
                    fontWeight: "bold",
                  }}
                />

                <LinearProgress
                  variant="determinate"
                  value={Number(prediction.confidence)}
                  sx={{
                    mt: 2,
                    height: 10,
                    borderRadius: 5,
                  }}
                />

              </>

            )}

          </Paper>

          {/* RIGHT */}

          <Paper
            variant="outlined"
            sx={{
              p: 3,
              borderRadius: 4,
            }}
          >

            <Typography
              variant="h6"
              fontWeight="bold"
              mb={2}
            >
              🩺 Symptoms Entered
            </Typography>

            <Box
              sx={{
                display: "flex",
                flexWrap: "wrap",
                gap: 1,
              }}
            >

              {symptoms.length > 0 ? (

                symptoms.map((symptom, index) => (

                  <Chip
                    key={index}
                    label={symptom.replace(/_/g, " ")}
                    variant="outlined"
                    color="primary"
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

        {/* SEVERITY */}

        <Paper
          variant="outlined"
          sx={{
            mt: 3,
            p: 3,
            borderRadius: 4,
          }}
        >

          <Typography
            variant="h6"
            fontWeight="bold"
          >
            ⚠️ Symptom Severity
          </Typography>

          <Typography
            color="text.secondary"
            mt={1}
          >
            Severity level: <b>{severity} / 10</b>
          </Typography>

          <LinearProgress
            variant="determinate"
            value={severity * 10}
            color={
              severity >= 8
                ? "error"
                : severity >= 5
                ? "warning"
                : "success"
            }
            sx={{
              mt: 2,
              height: 12,
              borderRadius: 6,
            }}
          />

          <Typography
            mt={2}
            color="text.secondary"
          >
            1 = Very Mild &nbsp;&nbsp; 10 = Very Severe
          </Typography>

        </Paper>

        {/* CALCULATE BUTTON */}

        {!assessment && (

          <Box
            display="flex"
            justifyContent="center"
            mt={4}
          >

            <Button
              variant="contained"
              size="large"
              onClick={calculateRisk}
              startIcon={<PsychologyIcon />}
              sx={{
                px: 6,
                py: 1.5,
                borderRadius: 3,
                fontWeight: "bold",
                fontSize: 16,
              }}
            >
              Calculate AI Risk
            </Button>

          </Box>

        )}

        {/* RESULT */}

        {assessment && (

          <>

            <Paper
              sx={{
                mt: 4,
                p: 4,
                borderRadius: 4,
                bgcolor:
                  assessment.risk === "High"
                    ? "#FFF1F1"
                    : assessment.risk === "Medium"
                    ? "#FFF8E1"
                    : "#EDF7ED",
              }}
            >

              <Box
                display="flex"
                alignItems="center"
                gap={2}
              >

                <WarningAmberIcon
                  color={getRiskColor(assessment.risk)}
                  sx={{ fontSize: 35 }}
                />

                <Typography
                  variant="h5"
                  fontWeight="bold"
                >
                  AI Risk Level: {assessment.risk}
                </Typography>

              </Box>

              <Typography
                variant="h6"
                mt={3}
              >
                Risk Score: {assessment.riskScore} / 100
              </Typography>

              <LinearProgress
                variant="determinate"
                value={assessment.riskScore}
                color={getRiskColor(assessment.risk)}
                sx={{
                  mt: 2,
                  height: 12,
                  borderRadius: 6,
                }}
              />

              <Typography
                mt={3}
                fontSize={16}
              >
                {getRiskMessage(assessment.risk)}
              </Typography>

            </Paper>
    <EmergencyEscalation
              riskScore={assessment.riskScore}
              riskLevel={assessment.risk}
              patientId={
                localStorage.getItem("patientId") ||
                "PATIENT_OFFLINE"
              }
              symptoms={symptoms}
            />
            {/* RECOMMENDATIONS */}

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  md: "1fr 1fr",
                },
                gap: 3,
                mt: 3,
              }}
            >

              <Paper
                variant="outlined"
                sx={{
                  p: 3,
                  borderRadius: 4,
                }}
              >

                <Typography
                  variant="h6"
                  fontWeight="bold"
                  mb={2}
                >
                  📋 Recommendations
                </Typography>

                {assessment.recommendation?.map(
                  (item, index) => (

                    <Box
                      key={index}
                      display="flex"
                      gap={1}
                      mb={1.5}
                    >

                      <Typography color="success.main">
                        ✓
                      </Typography>

                      <Typography>
                        {item}
                      </Typography>

                    </Box>

                  )
                )}

              </Paper>

              <Paper
                variant="outlined"
                sx={{
                  p: 3,
                  borderRadius: 4,
                }}
              >

                <Typography
                  variant="h6"
                  fontWeight="bold"
                  mb={2}
                >
                  👨‍⚕️ Next Step
                </Typography>

                <Typography
                  color="text.secondary"
                  mb={3}
                >
                  Based on your AI risk assessment, you can
                  proceed with a medical consultation.
                </Typography>

                <Button
                  variant="contained"
                  fullWidth
                  startIcon={<LocalHospitalIcon />}
                  onClick={() =>
                    router.push("/appointments")
                  }
                  sx={{
                    py: 1.4,
                    borderRadius: 2,
                    fontWeight: "bold",
                  }}
                >
                  Book Appointment
                </Button>

              </Paper>

            </Box>

          </>

        )}

        <Typography
          textAlign="center"
          color="text.secondary"
          fontSize={13}
          mt={4}
        >
          AI-generated preliminary screening only.
          This information is not a medical diagnosis.
        </Typography>

      </Paper>

    </Box>

  );
}