import { useEffect, useState } from "react";
import { useRouter } from "next/router";

import {
  Box,
  Paper,
  Typography,
  CircularProgress,
  LinearProgress,
  Chip,
  Stack,
  Fade,
} from "@mui/material";

import PsychologyIcon from "@mui/icons-material/Psychology";
import CoronavirusIcon from "@mui/icons-material/Coronavirus";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import VaccinesIcon from "@mui/icons-material/Vaccines";
import axios from "axios";
export default function DiseasePrediction() {

  const router = useRouter();

  const [loading, setLoading] = useState(true);

  const [predictions, setPredictions] = useState([]);

  const [symptoms, setSymptoms] = useState([]);
const [diseaseInfo, setDiseaseInfo] = useState(null);
  useEffect(() => {

    const predictionData =
      JSON.parse(localStorage.getItem("prediction")) || [];

    const symptomData =
      JSON.parse(localStorage.getItem("selectedSymptoms")) || [];

    setPredictions(predictionData);

    setSymptoms(symptomData);
   if (predictionData.length > 0) {

    axios
  .get(
    `http://localhost:5000/diseaseInfo/${encodeURIComponent(
      predictionData[0].disease.trim()
    )}`
  )
  .then((res) => {

    console.log("Predicted Disease:", predictionData[0].disease);
    console.log("Disease Info:", res.data);

    setDiseaseInfo(res.data);

  })
  .catch((err) => {

    console.log("Prediction:", predictionData[0].disease);
    console.log(err.response?.data);

  });

}

    setTimeout(() => {

      setLoading(false);

    },1800);

  }, []);

  const getColor=(confidence)=>{

    if(confidence>=50) return "success";

    if(confidence>=20) return "warning";

    return "error";

  };

  if(loading){

    return(

<Box
sx={{
minHeight:"100vh",
display:"flex",
justifyContent:"center",
alignItems:"center",
bgcolor:"#F5F8FC"
}}
>

<Paper
sx={{
p:6,
borderRadius:5,
width:450,
textAlign:"center"
}}
>

<PsychologyIcon
sx={{
fontSize:70,
color:"#1976d2"
}}
/>

<Typography
variant="h4"
fontWeight="bold"
mt={2}
>

AI Disease Analysis

</Typography>

<Typography
color="text.secondary"
mt={2}
>

Analyzing symptoms using
CareBridge AI Engine...

</Typography>

<CircularProgress
size={60}
sx={{mt:4}}
/>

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
      py: 2,
    }}
  >
    <Fade in={!loading} timeout={700}>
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
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 2,
            borderBottom: "1px solid #e5e7eb",
            pb: 2,
          }}
        >
          <Box>
            <Typography
              variant="h4"
              fontWeight="bold"
              color="primary"
              sx={{
                fontSize: { xs: 23, md: 30 },
              }}
            >
              🤖 AI Disease Prediction
            </Typography>

            <Typography
              color="text.secondary"
              sx={{
                fontSize: 14,
                mt: 0.5,
              }}
            >
              CareBridge AI health analysis based on the symptoms entered.
            </Typography>
          </Box>

          {diseaseInfo && (
            <Chip
              label={`${diseaseInfo.risk} Risk`}
              color={
                diseaseInfo.risk === "High"
                  ? "error"
                  : diseaseInfo.risk === "Medium"
                  ? "warning"
                  : "success"
              }
              sx={{
                fontWeight: "bold",
              }}
            />
          )}
        </Box>

        {/* MAIN TWO COLUMNS */}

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
          {/* ================= LEFT ================= */}

          <Box>
            {/* TOP PREDICTION */}

            {predictions.length > 0 && (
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

                <Box
                  display="flex"
                  justifyContent="space-between"
                  alignItems="center"
                  mt={1}
                >
                  <Typography
                    variant="h5"
                    fontWeight="bold"
                  >
                    {predictions[0].disease}
                  </Typography>

                  <Chip
                    label={`${predictions[0].confidence}%`}
                    color={getColor(
                      predictions[0].confidence
                    )}
                    sx={{
                      fontWeight: "bold",
                    }}
                  />
                </Box>

                <LinearProgress
                  variant="determinate"
                  value={predictions[0].confidence}
                  color={getColor(
                    predictions[0].confidence
                  )}
                  sx={{
                    mt: 1.5,
                    height: 7,
                    borderRadius: 5,
                  }}
                />
              </Paper>
            )}

            {/* OTHER PREDICTIONS */}

            <Paper
              variant="outlined"
              sx={{
                p: 2,
                borderRadius: 3,
                mb: 2,
              }}
            >
              <Typography
                fontWeight="bold"
                mb={1}
              >
                📊 Other Possible Predictions
              </Typography>

              {predictions
                .slice(1, 3)
                .map((item, index) => (
                  <Box
                    key={index}
                    sx={{
                      display: "flex",
                      justifyContent:
                        "space-between",
                      alignItems: "center",
                      py: 0.8,
                      borderBottom:
                        index === 0
                          ? "1px solid #eee"
                          : "none",
                    }}
                  >
                    <Typography>
                      {index === 0
                        ? "🥈"
                        : "🥉"}{" "}
                      {item.disease}
                    </Typography>

                    <Chip
                      label={`${item.confidence}%`}
                      size="small"
                      color={getColor(
                        item.confidence
                      )}
                    />
                  </Box>
                ))}
            </Paper>

            {/* SYMPTOMS */}

            <Paper
              variant="outlined"
              sx={{
                p: 2,
                borderRadius: 3,
              }}
            >
              <Box
                display="flex"
                alignItems="center"
                mb={1}
              >
                <VaccinesIcon
                  color="primary"
                  sx={{
                    mr: 1,
                    fontSize: 20,
                  }}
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
                  symptoms.map(
                    (symptom, index) => (
                      <Chip
                        key={index}
                        size="small"
                        label={symptom
                          .replace(/_/g, " ")
                          .replace(
                            /\b\w/g,
                            (letter) =>
                              letter.toUpperCase()
                          )}
                        color="primary"
                        variant="outlined"
                      />
                    )
                  )
                ) : (
                  <Typography
                    color="text.secondary"
                    fontSize={14}
                  >
                    No symptoms available
                  </Typography>
                )}
              </Box>
            </Paper>
          </Box>

          {/* ================= RIGHT ================= */}

          <Box>
            {/* DISEASE DESCRIPTION */}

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
                  sx={{
                    mr: 1,
                    fontSize: 20,
                  }}
                />

                <Typography fontWeight="bold">
                  Disease Information
                </Typography>
              </Box>

              <Typography
                color="text.secondary"
                fontSize={14}
                lineHeight={1.6}
              >
                {diseaseInfo?.description ||
                  "Disease information is not available."}
              </Typography>
            </Paper>

            {/* RISK + SPECIALIST */}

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
                  gridTemplateColumns: "1fr 1fr",
                  gap: 2,
                }}
              >
                {/* RISK */}

                <Box>
                  <Typography
                    fontWeight="bold"
                    fontSize={14}
                  >
                    🛡️ AI Risk Level
                  </Typography>

                  <Chip
                    label={
                      diseaseInfo?.risk ||
                      "Unknown"
                    }
                    color={
                      diseaseInfo?.risk ===
                      "High"
                        ? "error"
                        : diseaseInfo?.risk ===
                          "Medium"
                        ? "warning"
                        : "success"
                    }
                    size="small"
                    sx={{
                      mt: 1,
                      fontWeight: "bold",
                    }}
                  />
                </Box>

                {/* SPECIALIST */}

                <Box>
                  <Typography
                    fontWeight="bold"
                    fontSize={14}
                  >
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
              sx={{
                p: 2,
                borderRadius: 3,
              }}
            >
              <Typography
                fontWeight="bold"
                mb={1}
              >
                💊 Recommended Precautions
              </Typography>

              {diseaseInfo?.precautions?.length ? (
                diseaseInfo.precautions.map(
                  (item, index) => (
                    <Box
                      key={index}
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        py: 0.35,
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

                      <Typography
                        fontSize={14}
                      >
                        {item}
                      </Typography>
                    </Box>
                  )
                )
              ) : (
                <Typography
                  color="text.secondary"
                  fontSize={14}
                >
                  No precautions available.
                </Typography>
              )}
            </Paper>
          </Box>
        </Box>

        {/* RISK MESSAGE */}

        {diseaseInfo && (
          <Box
            sx={{
              mt: 2,
              px: 2,
              py: 1.3,
              borderRadius: 2,
              bgcolor:
                diseaseInfo.risk === "High"
                  ? "#FFF1F1"
                  : diseaseInfo.risk ===
                    "Medium"
                  ? "#FFF8E1"
                  : "#EDF7ED",
            }}
          >
            <Typography
              textAlign="center"
              fontSize={14}
              fontWeight="500"
            >
              {diseaseInfo.risk ===
                "High" &&
                "⚠️ High-risk condition detected. Medical consultation is strongly recommended."}

              {diseaseInfo.risk ===
                "Medium" &&
                "⚠️ Moderate risk detected. Consider consulting a healthcare professional."}

              {diseaseInfo.risk ===
                "Low" &&
                "✓ No immediate medical emergency detected. Continue monitoring your symptoms."}
            </Typography>
          </Box>
        )}

        {/* BUTTON */}

        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            mt: 2,
          }}
        >
          <Box
            component="button"
            onClick={() =>
              router.push("/appointments")
            }
            sx={{
              border: "none",
              bgcolor: "#1976d2",
              color: "white",
              px: 5,
              py: 1.4,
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
            mt: 1.5,
            fontSize: 11,
            color: "text.secondary",
          }}
        >
          AI-generated preliminary screening only.
          This information is not a medical diagnosis.
        </Typography>
      </Paper>
    </Fade>
  </Box>
);

}