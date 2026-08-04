import { useEffect, useState } from "react";
import axios from "axios";
import { useRouter } from "next/router";

import {
  Box,
  Paper,
  Typography,
  CircularProgress,
  Button,
  Chip,
  Stack,
  Alert,
  Divider,
  LinearProgress,
} from "@mui/material";

import ShieldIcon from "@mui/icons-material/HealthAndSafety";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

export default function RiskAssessment() {

  const router = useRouter();

  const [loading, setLoading] = useState(true);

  const [risk, setRisk] = useState(null);

  useEffect(() => {

    fetchRisk();

  }, []);

  const fetchRisk = async () => {

    try {

      const res = await axios.get(
        "http://localhost:5000/latestRisk"
      );

      setRisk(res.data.assessment);

    }

    catch (err) {

      console.log(err);

    }

    finally {

      setLoading(false);

    }

  };

  const getColor = () => {

    if (!risk) return "#4CAF50";

    if (risk.risk === "High")
      return "#F44336";

    if (risk.risk === "Medium")
      return "#FF9800";

    return "#4CAF50";

  };

  if (loading) {
  if (!risk) {

  return (

    <Box
      display="flex"
      justifyContent="center"
      alignItems="center"
      height="100vh"
    >

      <Typography variant="h5">

        No Risk Assessment Found

      </Typography>

    </Box>

  );

}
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

        <CircularProgress size={70} />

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
          color="primary"
          fontWeight="bold"
        >
          🛡 AI Risk Assessment
        </Typography>

        <Typography
          color="text.secondary"
          mt={1}
        >
          CareBridge AI evaluated your disease prediction
          and calculated your health risk level.
        </Typography>

        <Divider sx={{ my:4 }} />

        <Box
          display="flex"
          justifyContent="center"
        >

          <Box
            sx={{
              position:"relative",
              display:"inline-flex"
            }}
          >

            <CircularProgress

              variant="determinate"

              value={risk.riskScore}

              size={180}

              thickness={6}

              sx={{

                color:getColor()

              }}

            />

            <Box
              sx={{
                position:"absolute",
                top:0,
                left:0,
                bottom:0,
                right:0,
                display:"flex",
                flexDirection:"column",
                justifyContent:"center",
                alignItems:"center"
              }}
            >

              <Typography
                variant="h3"
                fontWeight="bold"
              >
                {risk.riskScore}
              </Typography>

              <Typography>

                /100

              </Typography>

            </Box>

          </Box>

        </Box>

        <Box
          textAlign="center"
          mt={4}
        >

          <Chip

            label={`${risk.risk} Risk`}

            sx={{

              bgcolor:getColor(),

              color:"white",

              fontSize:18,

              px:2,

              py:2

            }}

          />

        </Box>

        <Stack
          spacing={3}
          mt={5}
        >

          <Paper
            sx={{
              p:3,
              borderRadius:3
            }}
          >

            <Typography
              variant="h6"
              fontWeight="bold"
            >
              Predicted Disease
            </Typography>

            <Typography
              mt={1}
            >
              {risk.disease}
            </Typography>

          </Paper>

          <Paper
            sx={{
              p:3,
              borderRadius:3
            }}
          >

            <Typography
              variant="h6"
              fontWeight="bold"
            >
              Prediction Confidence
            </Typography>

            <LinearProgress

              variant="determinate"

              value={risk.confidence}

              sx={{

                mt:2,

                height:12,

                borderRadius:5

              }}

            />

            <Typography mt={1}>

              {risk.confidence}%

            </Typography>

          </Paper>

          <Paper
            sx={{
              p:3,
              borderRadius:3
            }}
          >

            <Typography
              variant="h6"
              fontWeight="bold"
            >
              AI Recommendation
            </Typography>

            <Stack
              mt={2}
              spacing={1}
            >

              {risk.recommendation.map((item,index)=>(

                <Typography key={index}>

                  <CheckCircleIcon

                    color="success"

                    sx={{

                      mr:1,

                      verticalAlign:"middle"

                    }}

                  />

                  {item}

                </Typography>

              ))}

            </Stack>

          </Paper>

        </Stack>

        <Alert

          severity="warning"

          icon={<WarningAmberIcon />}

          sx={{

            mt:4

          }}

        >

          This assessment is generated by the CareBridge
          AI Engine. It is not a final medical diagnosis.
          Please consult a qualified healthcare professional.

        </Alert>

        <Box
          textAlign="center"
          mt={5}
        >

          <Button

            variant="contained"

            size="large"

            endIcon={<ArrowForwardIcon />}

            sx={{

              px:6,

              py:1.6,

              borderRadius:3,

              textTransform:"none",

              fontWeight:"bold",

              fontSize:17

            }}

            onClick={()=>

              router.push("/doctorrecommendation")

            }

          >

            Continue to Doctor Recommendation

          </Button>

        </Box>

      </Paper>

    </Box>

  );

}