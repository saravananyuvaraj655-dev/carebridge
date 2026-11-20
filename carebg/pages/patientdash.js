import { useEffect, useState } from "react";
import axios from "axios";

import {
  Box,
  Card,
  Typography,
  Chip,
  CircularProgress,
} from "@mui/material";

import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import AccessTimeIcon from "@mui/icons-material/AccessTime";

import { Grid, Paper } from "@mui/material";
import { useRouter } from "next/router";

import SmartToyIcon from "@mui/icons-material/SmartToy";
import EventAvailableIcon from "@mui/icons-material/EventAvailable";
import DescriptionIcon from "@mui/icons-material/Description";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import LightbulbIcon from "@mui/icons-material/Lightbulb";
import FavoriteIcon from "@mui/icons-material/Favorite";

export default function PatientDashboard() {
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
const router = useRouter();

const quickActions = [
  {
    title: "AI Symptom\nChecker",
    icon: <SmartToyIcon sx={{ fontSize: 35, color: "#2ecc71" }} />,
    color: "#EAF9F1",
    route: "/symptomchecker",
  },
  {
    title: "Book\nAppointment",
    icon: <EventAvailableIcon sx={{ fontSize: 35, color: "#1976d2" }}/>,
    color: "#EEF5FF",
    route: "/appointments",
  },
  {
    title: "Upload\nMedical Report",
    icon: <DescriptionIcon sx={{ fontSize: 35, color: "#7C4DFF" }} />,
    color: "#F4F0FF",
    route: "/medicalreports",
  },
  {
    title: "Nearby\nHospitals",
    icon: <LocalHospitalIcon sx={{ fontSize: 35, color: "#FF9800" }} />,
    color: "#FFF6E8",
    route: "/nearbyhospitals",
  },
  {
    title: "AI Healthcare\nTips",
    icon: <LightbulbIcon sx={{ fontSize: 35, color: "#F44336" }} />,
    color: "#FFF0F0",
    route: "/healthtips",
  },
  {
    title: "Daily\nFollow-up",
    icon: <FavoriteIcon sx={{ fontSize: 35, color: "#009688" }} />,
    color: "#ECFAF8",
    route: "/followup",
  },
  {
  title: "My\nAppointments",
  icon: <EventAvailableIcon sx={{ fontSize: 35, color: "#1976d2" }} />,
  color: "#EEF5FF",
  route: "/Myappointments",
},
];
  useEffect(() => { fetchPatient(); }, []);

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

        {/* Date & Time */}
        <Box
          sx={{
            position: "absolute",
            top: 20,
            right: 25,
            display: "flex",
            gap: 1,
            zIndex: 10,
          }}
        >
          <Chip
            size="small"
            icon={<CalendarTodayIcon sx={{ color: "white !important" }} />}
            label={date}
            sx={{
              color: "white",
              bgcolor: "rgba(255,255,255,.15)",
            }}
          />

          <Chip
            size="small"
            icon={<AccessTimeIcon sx={{ color: "white !important" }} />}
            label={time}
            sx={{
              color: "white",
              bgcolor: "rgba(255,255,255,.15)",
            }}
          />
        </Box>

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
                  opacity: .95,
                }}
              >
                Welcome back to CareBridge
              </Typography>

             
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
      <Box
  sx={{
    mt: 4,
    bgcolor: "white",
    borderRadius: 4,
    p: 4,
    boxShadow: "0 5px 15px rgba(0,0,0,0.08)",
  }}
>
  <Typography
    variant="h5"
    fontWeight="bold"
    color="#1E3A8A"
    mb={4}
  >
    Quick Actions
  </Typography>

  <Grid
    container
    spacing={3}
    justifyContent="space-between"
    alignItems="center"
  >
    {quickActions.map((item, index) => (
      <Grid
        item
        xs={6}
        sm={4}
        md={2}
        key={index}
      >
        <Paper
          elevation={0}
          onClick={() => router.push(item.route)}
          sx={{
            borderRadius: 3,
            p: 3,
            textAlign: "center",
            cursor: "pointer",
            transition: "0.3s",
            bgcolor: "transparent",

            "&:hover": {
              transform: "translateY(-8px)",
            },
          }}
        >
          {/* Circle */}
          <Box
            sx={{
              width: 78,
              height: 78,
              borderRadius: "50%",
              bgcolor: item.color,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              mx: "auto",
              mb: 2,
            }}
          >
            {item.icon}
          </Box>

          <Typography
            sx={{
              fontWeight: 600,
              fontSize: 17,
              lineHeight: 1.4,
              whiteSpace: "pre-line",
            }}
          >
            {item.title}
          </Typography>
        </Paper>
      </Grid>
    ))}
  </Grid>
</Box>

    </Box>
  );
}