import { useEffect, useState } from "react";
import axios from "axios";

import {
  Box,
  Card,
  Typography,
  Avatar,
  Chip,
  CircularProgress,
} from "@mui/material";

import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import ShieldIcon from "@mui/icons-material/HealthAndSafety";

export default function PatientDashboard() {
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPatient();
  }, []);

  const fetchPatient = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        "http://localhost:5000/patient/profile",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setPatient(res.data.patient);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  const today = new Date();

  const date = today.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const time = today.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  if (loading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        height="100vh"
      >
        <CircularProgress size={60} />
      </Box>
    );
  }

  return (
    <Box
      sx={{
        background: "#F4F8FC",
        minHeight: "100vh",
        p: 4,
      }}
    >
      <Card
        sx={{
          borderRadius: 5,
          background:
            "linear-gradient(135deg,#2F80ED 0%, #3A8DFF 55%, #1E5ED7 100%)",
          color: "white",
          p: 4,
          position: "relative",
          overflow: "hidden",
          boxShadow: "0 12px 30px rgba(0,0,0,.15)",
        }}
      >
        {/* Decorative Circle */}
        <Box
          sx={{
            position: "absolute",
            width: 250,
            height: 250,
            borderRadius: "50%",
            background: "rgba(255,255,255,.06)",
            top: -80,
            right: -70,
          }}
        />

        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
        >
          {/* Left Side */}
          <Box display="flex" alignItems="center">

            <Box style={{ marginLeft: 450 }}>
              <Typography
                variant="h4"
                fontWeight="bold"
               >
                Good Morning, {patient?.name}
              </Typography>

              <Typography
                sx={{
                  mt: 1,
                  fontSize: 20,
                  opacity: .95,}}>
                Welcome back to CareBridge</Typography>

              <Typography
                sx={{
                  mt: 1,
                  opacity: .9,
                }}
              >
                Take care of your health and stay safe.
              </Typography>

              <Box
                display="flex"
                gap={2}
                mt={4}
              >
                <Chip
                  icon={<CalendarTodayIcon />}
                  label={date}
                  sx={{
                    color: "white",
                    bgcolor: "rgba(255,255,255,.15)",
                    px: 1,
                  }}
                />

                <Chip
                  icon={<AccessTimeIcon />}
                  label={time}
                  sx={{
                    color: "white",
                    bgcolor: "rgba(255,255,255,.15)",
                    px: 1,
                  }}
                />
              </Box>
            </Box>
          </Box>

          {/* Right Side */}
          <Box
            sx={{
              textAlign: "center",
            }}
          >
           

            <Typography
              sx={{
                mt: 1,
                opacity: .85,
                fontWeight: "bold",
              }}
            >
              Your Health Companion
            </Typography>
          </Box>
        </Box>
      </Card>
    </Box>
  );
}