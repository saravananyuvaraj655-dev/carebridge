import { useEffect, useState } from "react";
import { useRouter } from "next/router";

import {
  Box,
  Paper,
  Typography,
  LinearProgress,
  Button,
  CircularProgress,
  Chip,
  Alert,
  Stack,
  Fade,
} from "@mui/material";

import PsychologyIcon from "@mui/icons-material/Psychology";
import MedicalServicesIcon from "@mui/icons-material/MedicalServices";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

export default function DiseasePrediction() {

  const router = useRouter();

  const [loading, setLoading] = useState(true);

  const [predictions, setPredictions] = useState([]);

  useEffect(() => {

    const data =
      JSON.parse(localStorage.getItem("prediction")) || [];

    setPredictions(data);

    const timer = setTimeout(() => {

      setLoading(false);

    }, 2000);

    return () => clearTimeout(timer);

  }, []);

  const getColor = (confidence) => {

    if (confidence >= 90) return "success";

    if (confidence >= 70) return "warning";

    return "error";

  };

  const handleContinue = () => {

    if (predictions.length > 0) {

      localStorage.setItem(
        "selectedDisease",
        JSON.stringify(predictions[0])
      );

    }

    router.push("/riskassessment");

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
            width: 450,
          }}
        >

          <PsychologyIcon
            sx={{
              fontSize: 70,
              color: "#1976d2",
              mb: 2,
            }}
          />

          <Typography
            variant="h4"
            fontWeight="bold"
          >
            AI Analyzing...
          </Typography>

          <Typography
            color="text.secondary"
            mt={2}
          >
            Processing your symptoms using the
            CareBridge AI Model
          </Typography>

          <CircularProgress
            sx={{ mt: 4 }}
            size={60}
          />

        </Paper>

      </Box>

    );

  }

  return (

    <Box
      sx={{
        bgcolor: "#F5F8FC",
        minHeight: "100vh",
        p: 5,
      }}
    >

      <Fade
        in={!loading}
        timeout={1000}
      >

        <Box>

          <Paper
            sx={{
              maxWidth: 900,
              mx: "auto",
              borderRadius: 5,
              p: 5,
            }}
          >

            <Typography
              variant="h4"
              fontWeight="bold"
              color="primary"
            >
              🤖 AI Disease Prediction
            </Typography>

            <Typography
              color="text.secondary"
              mt={1}
              mb={4}
            >
              Based on the symptoms you entered,
              CareBridge AI predicts the following
              possible diseases.
            </Typography>

            <Stack spacing={3}>

              {predictions.map((item, index) => (

                <Paper
                  key={index}
                  elevation={2}
                  sx={{
                    p: 3,
                    borderRadius: 4,
                  }}
                >

                  <Box
                    display="flex"
                    justifyContent="space-between"
                    alignItems="center"
                  >

                    <Box>

                      <Typography
                        variant="h6"
                        fontWeight="bold"
                      >

                        {index === 0 && "🥇 "}
                        {index === 1 && "🥈 "}
                        {index === 2 && "🥉 "}

                        {item.disease}

                      </Typography>

                      <Typography
                        color="text.secondary"
                      >

                        Confidence

                      </Typography>

                    </Box>

                    <Chip
                      color={getColor(item.confidence)}
                      label={`${item.confidence}%`}
                    />

                  </Box>

                  <LinearProgress
                    variant="determinate"
                    value={item.confidence}
                    color={getColor(item.confidence)}
                    sx={{
                      mt: 2,
                      height: 10,
                      borderRadius: 5,
                    }}
                  />

                </Paper>

              ))}

            </Stack>

            <Paper
              sx={{
                mt: 5,
                p: 3,
                bgcolor: "#F7FBFF",
                borderRadius: 4,
              }}
            >

              <Typography
                variant="h6"
                fontWeight="bold"
                mb={2}
              >
                <MedicalServicesIcon
                  sx={{
                    mr: 1,
                    verticalAlign: "middle",
                  }}
                />

                AI Recommendation

              </Typography>

              <Typography>

                ✔ Stay hydrated

              </Typography>

              <Typography>

                ✔ Get enough rest

              </Typography>

              <Typography>

                ✔ Consult a doctor for confirmation

              </Typography>

              <Typography>

                ✔ Continue monitoring your symptoms

              </Typography>

            </Paper>

            <Alert
              severity="warning"
              sx={{
                mt: 4,
              }}
            >

              This result is generated by the CareBridge
              AI Model. It is intended for preliminary
              screening only and is not a confirmed
              medical diagnosis. Please consult a
              qualified healthcare professional.

            </Alert>

            <Box
              textAlign="center"
              mt={5}
            >

              <Button
                variant="contained"
                size="large"
                endIcon={<ArrowForwardIcon />}
                onClick={handleContinue}
                sx={{
                  px: 6,
                  py: 1.5,
                  borderRadius: 3,
                  textTransform: "none",
                  fontSize: 17,
                  fontWeight: "bold",
                }}
              >

                Continue to Risk Assessment

              </Button>

            </Box>

          </Paper>

        </Box>

      </Fade>

    </Box>

  );

}