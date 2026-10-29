import {
  Alert,
  Box,
  Button,
  Paper,
  Typography,
} from "@mui/material";

import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";

export default function EmergencyEscalation({
  riskScore = 0,
  riskLevel = "",
  patientId = "",
  symptoms = [],
}) {
  const parsedScore = Number(riskScore);

  const score = Number.isFinite(parsedScore)
    ? Math.max(0, Math.min(100, parsedScore))
    : 0;

  // Risk thresholds
  // Low: 0–39
  // Moderate: 40–69
  // High: 70–89
  // Critical: 90–100

  // CRITICAL RISK
  if (score >= 90) {
    return (
      <Paper
        elevation={4}
        sx={{
          mt: 4,
          p: 4,
          borderRadius: 4,
          border: "2px solid #d32f2f",
          backgroundColor: "#fff5f5",
        }}
      >
        <Box display="flex" alignItems="center" gap={2}>
          <WarningAmberIcon
            sx={{
              fontSize: 48,
              color: "#d32f2f",
            }}
          />

          <Box>
            <Typography
              variant="h5"
              fontWeight="bold"
              color="error"
            >
              Immediate Medical Attention
            </Typography>

            <Typography color="text.secondary">
              Critical screening result
            </Typography>
          </Box>
        </Box>

        <Typography mt={3} fontWeight="bold">
          Risk Score: {score}/100
        </Typography>

        <Alert severity="error" sx={{ mt: 3 }}>
          Seek immediate medical attention if you have
          severe or life-threatening symptoms.
        </Alert>

        <Button
          variant="contained"
          color="error"
          size="large"
          startIcon={<LocalHospitalIcon />}
          sx={{
            mt: 3,
            borderRadius: 3,
            textTransform: "none",
            fontWeight: "bold",
          }}
          onClick={() => {
            window.location.href = "/nearbyhospitals";
          }}
        >
          Find Nearby Emergency Hospital
        </Button>
      </Paper>
    );
  }

  // HIGH RISK
  if (score >= 70) {
    return (
      <Alert
        severity="warning"
        sx={{
          mt: 4,
          borderRadius: 3,
        }}
      >
        <Typography fontWeight="bold">
          High-Risk Screening Result
        </Typography>

        <Typography variant="body2" mt={0.5}>
          Risk Score: {score}/100
        </Typography>

        <Typography variant="body2">
          Prompt medical evaluation is recommended.
        </Typography>
      </Alert>
    );
  }

  // MODERATE RISK
  if (score >= 40) {
    return (
      <Alert
        severity="info"
        sx={{
          mt: 4,
          borderRadius: 3,
        }}
      >
        <Typography fontWeight="bold">
          Moderate-Risk Screening Result
        </Typography>

        <Typography variant="body2" mt={0.5}>
          Risk Score: {score}/100
        </Typography>

        <Typography variant="body2">
          Consider scheduling a medical consultation
          and continue monitoring your symptoms.
        </Typography>
      </Alert>
    );
  }

  // LOW RISK
  return (
    <Alert
      severity="success"
      sx={{
        mt: 3,
        borderRadius: 3,
      }}
    >
      <Typography fontWeight="bold">
        Low-Risk Screening Result
      </Typography>

      <Typography variant="body2">
        Risk Score: {score}/100
      </Typography>

      <Typography variant="body2">
        Continue monitoring your symptoms. Consult a
        healthcare professional if your symptoms persist
        or worsen.
      </Typography>
    </Alert>
  );
}