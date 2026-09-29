import {
  Alert,
  Box,
  Button,
  Paper,
  Typography
} from "@mui/material";

import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";

export default function EmergencyEscalation({
  riskScore,
  riskLevel,
  patientId,
  symptoms = []
}) {

  // ---------------------------------------------
  // Determine escalation level
  // ---------------------------------------------

  const isCritical =
    riskScore >= 80;

  const isHigh =
    riskScore >= 60 &&
    riskScore < 80;

  const isModerate =
    riskScore >= 40 &&
    riskScore < 60;

  // Low risk
  if (riskScore < 40) {

    return (

      <Alert
        severity="success"
        sx={{
          mt: 3,
          borderRadius: 3
        }}
      >

        <Typography
          fontWeight="bold"
        >
          No emergency escalation required
        </Typography>

        <Typography
          variant="body2"
        >
          Continue normal healthcare
          monitoring and consult a
          healthcare professional when needed.
        </Typography>

      </Alert>

    );

  }

  // ---------------------------------------------
  // Critical
  // ---------------------------------------------

  if (isCritical) {

    return (

      <Paper
        elevation={4}
        sx={{
          mt: 4,
          p: 4,
          borderRadius: 4,
          border:
            "2px solid #d32f2f",
          backgroundColor:
            "#fff5f5"
        }}
      >

        <Box
          display="flex"
          alignItems="center"
          gap={2}
        >

          <WarningAmberIcon
            sx={{
              fontSize: 48,
              color: "#d32f2f"
            }}
          />

          <Box>

            <Typography
              variant="h5"
              fontWeight="bold"
              color="error"
            >
              🚨 Immediate Medical Attention
            </Typography>

            <Typography
              color="text.secondary"
            >
              Critical screening result
            </Typography>

          </Box>

        </Box>

        <Typography
          mt={3}
          fontWeight="bold"
        >
          Risk Score: {riskScore}/100
        </Typography>

        <Typography
          mt={1}
        >
          The screening result indicates a
          potentially serious condition.
        </Typography>

        <Alert
          severity="error"
          sx={{ mt: 3 }}
        >

          Please seek immediate medical
          attention or contact your local
          emergency healthcare service.

        </Alert>

        <Button
          variant="contained"
          color="error"
          size="large"
          startIcon={
            <LocalHospitalIcon />
          }
          sx={{
            mt: 3,
            borderRadius: 3,
            textTransform: "none",
            fontWeight: "bold"
          }}
          onClick={() => {

            window.location.href =
              "/nearbyhospitals";

          }}
        >

          Find Nearby Emergency Hospital

        </Button>

      </Paper>

    );

  }

  // ---------------------------------------------
  // High Risk
  // ---------------------------------------------

  if (isHigh) {

    return (

      <Alert
        severity="warning"
        sx={{
          mt: 4,
          borderRadius: 3
        }}
      >

        <Typography
          fontWeight="bold"
        >
          ⚠️ High-Risk Screening Result
        </Typography>

        <Typography
          variant="body2"
          mt={0.5}
        >
          Risk Score: {riskScore}/100
        </Typography>

        <Typography
          variant="body2"
        >
          Prompt medical evaluation is recommended.
        </Typography>

      </Alert>

    );

  }

  // ---------------------------------------------
  // Moderate Risk
  // ---------------------------------------------

  if (isModerate) {

    return (

      <Alert
        severity="info"
        sx={{
          mt: 4,
          borderRadius: 3
        }}
      >

        <Typography
          fontWeight="bold"
        >
          ℹ️ Moderate Risk
        </Typography>

        <Typography
          variant="body2"
        >
          Risk Score: {riskScore}/100
        </Typography>

        <Typography
          variant="body2"
        >
          Consider scheduling a medical
          consultation and continue monitoring
          your symptoms.
        </Typography>

      </Alert>

    );

  }

  return null;
}