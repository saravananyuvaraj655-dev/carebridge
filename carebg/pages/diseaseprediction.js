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

  return(

<Box
sx={{
bgcolor:"#F5F8FC",
minHeight:"100vh",
p:5
}}
>

<Fade
in={!loading}
timeout={800}
>

<Box>

<Paper
sx={{
maxWidth:950,
mx:"auto",
borderRadius:5,
p:5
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
  mb={5}
>
  Based on the symptoms entered,
  CareBridge AI predicts the following
  possible diseases.
</Typography>
</Paper>
{/* Top 3 Disease Predictions */}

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

          <Typography color="text.secondary">
            Prediction Confidence
          </Typography>

        </Box>

        <Chip
          label={`${item.confidence}%`}
          color={getColor(item.confidence)}
          sx={{
            fontWeight: "bold",
            fontSize: 15,
          }}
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

{/* Symptoms Entered */}

<Paper
  sx={{
    mt: 5,
    p: 3,
    borderRadius: 4,
    boxShadow: 2,
  }}
>

  <Box
    display="flex"
    alignItems="center"
    mb={2}
  >

    <VaccinesIcon
      color="primary"
      sx={{ mr: 1 }}
    />

    <Typography
      variant="h6"
      fontWeight="bold"
    >
      Symptoms Entered
    </Typography>

  </Box>

  <Typography
    color="text.secondary"
    mb={2}
  >
    The following symptoms were selected for AI analysis.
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
          color="primary"
          variant="outlined"
        />

      ))

    ) : (

      <Typography color="error">
        No symptoms available.
      </Typography>

    )}

  </Box>
</Paper>
{/* Disease Description */}

<Paper
  sx={{
    mt: 5,
    p: 4,
    borderRadius: 4,
    boxShadow: 2,
  }}
>
  <Box display="flex" alignItems="center" mb={2}>
    <CoronavirusIcon
      color="error"
      sx={{ mr: 1 }}
    />

    <Typography
      variant="h6"
      fontWeight="bold"
    >
      Disease Description
    </Typography>
  </Box>

  <Typography
    color="text.secondary"
    lineHeight={2}
  >
    {diseaseInfo?.description ||
      "Disease information is not available."}
  </Typography>
</Paper>

{/* AI Risk Level */}

<Paper
  sx={{
    mt: 4,
    p: 4,
    borderRadius: 4,
    boxShadow: 2,
  }}
>
  <Box
    display="flex"
    justifyContent="space-between"
    alignItems="center"
  >
    <Typography
      variant="h6"
      fontWeight="bold"
    >
      AI Risk Assessment
    </Typography>

    <Chip
      label={diseaseInfo?.risk || "Unknown"}
      color={
        diseaseInfo?.risk === "High"
          ? "error"
          : diseaseInfo?.risk === "Medium"
          ? "warning"
          : "success"
      }
      sx={{
        fontWeight: "bold",
        fontSize: 15,
        px: 1,
      }}
    />
  </Box>

  <LinearProgress
    variant="determinate"
    value={
      diseaseInfo?.risk === "High"
        ? 100
        : diseaseInfo?.risk === "Medium"
        ? 65
        : 30
    }
    color={
      diseaseInfo?.risk === "High"
        ? "error"
        : diseaseInfo?.risk === "Medium"
        ? "warning"
        : "success"
    }
    sx={{
      mt: 3,
      height: 10,
      borderRadius: 5,
    }}
  />

  <Typography
    mt={3}
    color="text.secondary"
  >
    {diseaseInfo?.risk === "High" &&
      "Immediate medical consultation is recommended."}

    {diseaseInfo?.risk === "Medium" &&
      "Consult a doctor within 24 hours for further evaluation."}

    {diseaseInfo?.risk === "Low" &&
      "No immediate medical emergency detected. Continue monitoring your symptoms."}
  </Typography>
</Paper>

{/* Recommended Specialist */}

<Paper
  sx={{
    mt: 4,
    p: 4,
    borderRadius: 4,
    boxShadow: 2,
  }}
>
  <Box
    display="flex"
    alignItems="center"
    mb={2}
  >
    <LocalHospitalIcon
      color="primary"
      sx={{ mr: 1 }}
    />

    <Typography
      variant="h6"
      fontWeight="bold"
    >
      Recommended Specialist
    </Typography>
  </Box>

  <Typography
    variant="h5"
    color="primary"
    fontWeight="bold"
  >
    👨‍⚕️ {diseaseInfo?.specialist || "General Physician"}
  </Typography>

  <Typography
    mt={2}
    color="text.secondary"
  >
    Based on the AI prediction, CareBridge recommends
    consulting the above specialist for proper diagnosis
    and treatment.
  </Typography>
</Paper>

{/* Recommended Precautions */}

<Paper
  sx={{
    mt: 4,
    p: 4,
    borderRadius: 4,
    boxShadow: 2,
  }}
>
  <Typography
    variant="h6"
    fontWeight="bold"
    mb={3}
  >
    💊 Recommended Precautions
  </Typography>

  {diseaseInfo?.precautions?.length ? (

    diseaseInfo.precautions.map((item, index) => (

      <Box
        key={index}
        display="flex"
        alignItems="center"
        mb={2}
      >
        <Chip
          color="success"
          size="small"
          label="✔"
          sx={{ mr: 2 }}
        />

        <Typography>
          {item}
        </Typography>
      </Box>

    ))

  ) : (

    <Typography color="text.secondary">
      No precautions available.
    </Typography>

  )}

</Paper>

</Box>

</Fade>

</Box>

);

}