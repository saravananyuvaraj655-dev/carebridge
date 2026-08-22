import { useState } from "react";
import { useRouter } from "next/router";

import {
  Box,
  Paper,
  Typography,
  Button,
  Avatar,
  Chip,
  TextField,
  InputAdornment,
  IconButton,
  Divider,
  Stack,
} from "@mui/material";

import DashboardIcon from "@mui/icons-material/Dashboard";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import PeopleIcon from "@mui/icons-material/People";
import DescriptionIcon from "@mui/icons-material/Description";
import SmartToyIcon from "@mui/icons-material/SmartToy";
import MonitorHeartIcon from "@mui/icons-material/MonitorHeart";
import SettingsIcon from "@mui/icons-material/Settings";
import LogoutIcon from "@mui/icons-material/Logout";
import SearchIcon from "@mui/icons-material/Search";
import NotificationsIcon from "@mui/icons-material/Notifications";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import WarningIcon from "@mui/icons-material/Warning";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";

export default function DoctorDashboard() {
  const router = useRouter();

  const [activeMenu, setActiveMenu] = useState("Dashboard");

  // Temporary data
  // Later we will replace this with MongoDB data

  const appointments = [
    {
      id: "PAT001",
      name: "Rahul Kumar",
      time: "10:00 AM",
      disease: "Diabetes",
      risk: "High",
      status: "Waiting",
    },
    {
      id: "PAT002",
      name: "Priya Sharma",
      time: "11:00 AM",
      disease: "Migraine",
      risk: "Medium",
      status: "Confirmed",
    },
    {
      id: "PAT003",
      name: "Arun Verma",
      time: "12:00 PM",
      disease: "Fever",
      risk: "Low",
      status: "Confirmed",
    },
    {
      id: "PAT004",
      name: "Neha Patel",
      time: "02:00 PM",
      disease: "Hypertension",
      risk: "High",
      status: "Waiting",
    },
    {
      id: "PAT005",
      name: "Rohan Singh",
      time: "03:00 PM",
      disease: "Bronchitis",
      risk: "Medium",
      status: "Confirmed",
    },
  ];

  const recentPatients = [
    {
      name: "Rahul Kumar",
      id: "PAT001",
      age: 25,
      gender: "Male",
      disease: "Diabetes",
      risk: "High",
    },
    {
      name: "Priya Sharma",
      id: "PAT002",
      age: 28,
      gender: "Female",
      disease: "Migraine",
      risk: "Medium",
    },
    {
      name: "Arun Verma",
      id: "PAT003",
      age: 30,
      gender: "Male",
      disease: "Fever",
      risk: "Low",
    },
    {
      name: "Neha Patel",
      id: "PAT004",
      age: 35,
      gender: "Female",
      disease: "Hypertension",
      risk: "High",
    },
  ];

  const menuItems = [
    {
      name: "Dashboard",
      icon: <DashboardIcon />,
    },
    {
      name: "Appointments",
      icon: <CalendarMonthIcon />,
    },
    {
      name: "My Patients",
      icon: <PeopleIcon />,
    },
    {
      name: "Medical Records",
      icon: <DescriptionIcon />,
    },
    {
      name: "AI Reports",
      icon: <SmartToyIcon />,
    },
    {
      name: "Follow-up",
      icon: <MonitorHeartIcon />,
    },
    {
      name: "Settings",
      icon: <SettingsIcon />,
    },
  ];

  const getRiskColor = (risk) => {
    if (risk === "High") return "#E53935";
    if (risk === "Medium") return "#F59E0B";
    return "#16A34A";
  };

  const getStatusColor = (status) => {
    if (status === "Waiting") return "#2563EB";
    return "#16A34A";
  };

  const handleMenuClick = (name) => {
    setActiveMenu(name);

    // We will connect these pages later
    if (name === "Appointments") {
      router.push("/doctorappointments");
    }

    if (name === "My Patients") {
      router.push("/doctorpatients");
    }

    if (name === "Medical Records") {
      router.push("/medicalrecords");
    }

    if (name === "AI Reports") {
      router.push("/aireports");
    }

    if (name === "Follow-up") {
      router.push("/followup");
    }
  };

  const handleViewPatient = (patient) => {
    localStorage.setItem(
      "selectedPatient",
      JSON.stringify(patient)
    );

    router.push("/doctorpatient");
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        background: "#F5F8FC",
      }}
    >
      {/* =====================================================
          SIDEBAR
      ====================================================== */}

      <Box
        sx={{
          width: 260,
          minHeight: "100vh",
          background:
            "linear-gradient(180deg,#073B82 0%,#062F69 100%)",
          color: "white",
          position: "fixed",
          left: 0,
          top: 0,
          bottom: 0,
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Logo */}

        <Box
          sx={{
            px: 3,
            py: 3,
          }}
        >
          <Typography
            variant="h5"
            fontWeight="bold"
          >
            💙 CareBridge
          </Typography>

          <Typography
            sx={{
              color: "#BFD7FF",
              fontSize: 14,
              mt: 0.5,
            }}
          >
            Doctor Portal
          </Typography>
        </Box>

        <Divider
          sx={{
            borderColor: "rgba(255,255,255,0.15)",
          }}
        />

        {/* Menu */}

        <Box sx={{ px: 2, mt: 2 }}>
          {menuItems.map((item) => (
            <Box
              key={item.name}
              onClick={() =>
                handleMenuClick(item.name)
              }
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 2,
                px: 2,
                py: 1.6,
                mb: 0.7,
                borderRadius: 2,
                cursor: "pointer",

                background:
                  activeMenu === item.name
                    ? "rgba(66,153,225,0.9)"
                    : "transparent",

                "&:hover": {
                  background:
                    "rgba(255,255,255,0.12)",
                },
              }}
            >
              {item.icon}

              <Typography
                fontSize={15}
                fontWeight={
                  activeMenu === item.name
                    ? "bold"
                    : "normal"
                }
              >
                {item.name}
              </Typography>
            </Box>
          ))}
        </Box>

        <Box sx={{ flexGrow: 1 }} />

        {/* Doctor Profile */}

        <Box
          sx={{
            mx: 2,
            mb: 2,
            p: 2,
            borderRadius: 3,
            background:
              "rgba(255,255,255,0.10)",
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.5,
            }}
          >
            <Avatar
              sx={{
                width: 50,
                height: 50,
                background: "#E3F2FD",
                color: "#1976D2",
              }}
            >
              DR
            </Avatar>

            <Box>
              <Typography
                fontWeight="bold"
                fontSize={14}
              >
                Dr. Arun Kumar
              </Typography>

              <Typography
                fontSize={12}
                color="#C9DCFF"
              >
                Cardiologist
              </Typography>

              <Typography
                fontSize={11}
                color="#9FE6B8"
                mt={0.5}
              >
                ● Online
              </Typography>
            </Box>
          </Box>
        </Box>

        {/* Logout */}

        <Box
          onClick={() => {
            localStorage.removeItem("doctor");
            router.push("/doctorlogin");
          }}
          sx={{
            mx: 2,
            mb: 2,
            px: 2,
            py: 1.5,
            display: "flex",
            alignItems: "center",
            gap: 2,
            cursor: "pointer",
            borderRadius: 2,

            "&:hover": {
              background:
                "rgba(255,255,255,0.10)",
            },
          }}
        >
          <LogoutIcon />

          <Typography>
            Logout
          </Typography>
        </Box>
      </Box>

      {/* =====================================================
          MAIN CONTENT
      ====================================================== */}

      <Box
        sx={{
          marginLeft: "260px",
          width: "calc(100% - 260px)",
        }}
      >
        {/* =================================================
            TOP BAR
        ================================================== */}

        <Box
          sx={{
            height: 75,
            background: "white",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            px: 4,
            borderBottom:
              "1px solid #E5EAF0",
          }}
        >
          {/* Search */}

          <TextField
            placeholder="Search patient, appointment, reports..."
            size="small"
            sx={{
              width: 430,
              "& fieldset": {
                border: "none",
              },
              background: "#F4F7FB",
              borderRadius: 2,
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon color="disabled" />
                </InputAdornment>
              ),
            }}
          />

          {/* Doctor top profile */}

          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 2,
            }}
          >
            <IconButton>
              <NotificationsIcon />
            </IconButton>

            <Avatar
              sx={{
                background: "#1976D2",
              }}
            >
              DR
            </Avatar>

            <Box>
              <Typography
                fontWeight="bold"
                fontSize={14}
              >
                Dr. Arun Kumar
              </Typography>

              <Typography
                fontSize={12}
                color="text.secondary"
              >
                Cardiologist
              </Typography>
            </Box>
          </Box>
        </Box>

        {/* =================================================
            DASHBOARD CONTENT
        ================================================== */}

        <Box sx={{ p: 4 }}>
          {/* Greeting */}

          <Box
            sx={{
              display: "flex",
              justifyContent:
                "space-between",
              alignItems: "center",
              mb: 4,
            }}
          >
            <Box>
              <Typography
                variant="h4"
                fontWeight="bold"
                color="#102A43"
              >
                Good Morning, Dr. Arun 👋
              </Typography>

              <Typography
                color="text.secondary"
                mt={0.7}
              >
                Here's your patient overview
                for today.
              </Typography>
            </Box>

            <Paper
              elevation={0}
              sx={{
                px: 3,
                py: 1.5,
                borderRadius: 3,
                border:
                  "1px solid #E0E7EF",
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.5,
                }}
              >
                <CalendarMonthIcon
                  color="primary"
                />

                <Box>
                  <Typography
                    fontWeight="bold"
                    fontSize={14}
                  >
                    Today's Date
                  </Typography>

                  <Typography
                    fontSize={13}
                    color="text.secondary"
                  >
                    {new Date().toLocaleDateString(
                      "en-IN",
                      {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      }
                    )}
                  </Typography>
                </Box>
              </Box>
            </Paper>
          </Box>

          {/* =================================================
              STATISTICS
          ================================================== */}

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns:
                "repeat(4,1fr)",
              gap: 2.5,
            }}
          >
            {/* Appointments */}

            <Paper
              sx={{
                p: 3,
                borderRadius: 4,
                border:
                  "1px solid #E2E8F0",
              }}
              elevation={0}
            >
              <Box
                sx={{
                  display: "flex",
                  gap: 2,
                  alignItems: "center",
                }}
              >
                <Box
                  sx={{
                    width: 55,
                    height: 55,
                    borderRadius: "50%",
                    background: "#E7F0FF",
                    display: "flex",
                    alignItems: "center",
                    justifyContent:
                      "center",
                  }}
                >
                  <CalendarMonthIcon
                    color="primary"
                  />
                </Box>

                <Box>
                  <Typography
                    variant="h4"
                    fontWeight="bold"
                  >
                    12
                  </Typography>

                  <Typography
                    color="text.secondary"
                    fontSize={14}
                  >
                    Today's Appointments
                  </Typography>
                </Box>
              </Box>
            </Paper>

            {/* Pending */}

            <Paper
              sx={{
                p: 3,
                borderRadius: 4,
                border:
                  "1px solid #E2E8F0",
              }}
              elevation={0}
            >
              <Box
                sx={{
                  display: "flex",
                  gap: 2,
                  alignItems: "center",
                }}
              >
                <Box
                  sx={{
                    width: 55,
                    height: 55,
                    borderRadius: "50%",
                    background: "#FFF4D8",
                    display: "flex",
                    alignItems: "center",
                    justifyContent:
                      "center",
                  }}
                >
                  <AccessTimeIcon
                    sx={{
                      color: "#F59E0B",
                    }}
                  />
                </Box>

                <Box>
                  <Typography
                    variant="h4"
                    fontWeight="bold"
                  >
                    5
                  </Typography>

                  <Typography
                    color="text.secondary"
                    fontSize={14}
                  >
                    Pending Appointments
                  </Typography>
                </Box>
              </Box>
            </Paper>

            {/* Completed */}

            <Paper
              sx={{
                p: 3,
                borderRadius: 4,
                border:
                  "1px solid #E2E8F0",
              }}
              elevation={0}
            >
              <Box
                sx={{
                  display: "flex",
                  gap: 2,
                  alignItems: "center",
                }}
              >
                <Box
                  sx={{
                    width: 55,
                    height: 55,
                    borderRadius: "50%",
                    background: "#E6F8ED",
                    display: "flex",
                    alignItems: "center",
                    justifyContent:
                      "center",
                  }}
                >
                  <CheckCircleIcon
                    sx={{
                      color: "#16A34A",
                    }}
                  />
                </Box>

                <Box>
                  <Typography
                    variant="h4"
                    fontWeight="bold"
                  >
                    3
                  </Typography>

                  <Typography
                    color="text.secondary"
                    fontSize={14}
                  >
                    Completed Today
                  </Typography>
                </Box>
              </Box>
            </Paper>

            {/* High Risk */}

            <Paper
              sx={{
                p: 3,
                borderRadius: 4,
                border:
                  "1px solid #E2E8F0",
              }}
              elevation={0}
            >
              <Box
                sx={{
                  display: "flex",
                  gap: 2,
                  alignItems: "center",
                }}
              >
                <Box
                  sx={{
                    width: 55,
                    height: 55,
                    borderRadius: "50%",
                    background: "#FFE8E8",
                    display: "flex",
                    alignItems: "center",
                    justifyContent:
                      "center",
                  }}
                >
                  <WarningIcon
                    sx={{
                      color: "#E53935",
                    }}
                  />
                </Box>

                <Box>
                  <Typography
                    variant="h4"
                    fontWeight="bold"
                  >
                    2
                  </Typography>

                  <Typography
                    color="text.secondary"
                    fontSize={14}
                  >
                    High Risk Patients
                  </Typography>
                </Box>
              </Box>
            </Paper>
          </Box>

          {/* =================================================
              APPOINTMENTS + RISK
          ================================================== */}

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns:
                "2fr 1fr",
              gap: 3,
              mt: 4,
            }}
          >
            {/* Appointments */}

            <Paper
              elevation={0}
              sx={{
                p: 3,
                borderRadius: 4,
                border:
                  "1px solid #E2E8F0",
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  justifyContent:
                    "space-between",
                  alignItems: "center",
                  mb: 3,
                }}
              >
                <Typography
                  variant="h6"
                  fontWeight="bold"
                >
                  Today's Appointments
                </Typography>

                <Button
                  size="small"
                  endIcon={
                    <ArrowForwardIcon />
                  }
                  onClick={() =>
                    router.push(
                      "/doctorappointments"
                    )
                  }
                >
                  View All
                </Button>
              </Box>

              {/* Table Header */}

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns:
                    "1.5fr 1fr 1.4fr 1fr 1fr 1fr",
                  background: "#F7F9FC",
                  p: 1.5,
                  borderRadius: 2,
                }}
              >
                <Typography fontSize={13} fontWeight="bold">
                  Patient
                </Typography>

                <Typography fontSize={13} fontWeight="bold">
                  Time
                </Typography>

                <Typography fontSize={13} fontWeight="bold">
                  Disease
                </Typography>

                <Typography fontSize={13} fontWeight="bold">
                  Risk
                </Typography>

                <Typography fontSize={13} fontWeight="bold">
                  Status
                </Typography>

                <Typography fontSize={13} fontWeight="bold">
                  Action
                </Typography>
              </Box>

              {/* Rows */}

              {appointments.map(
                (patient, index) => (
                  <Box
                    key={patient.id}
                    sx={{
                      display: "grid",
                      gridTemplateColumns:
                        "1.5fr 1fr 1.4fr 1fr 1fr 1fr",
                      alignItems: "center",
                      p: 1.5,
                      borderBottom:
                        index !==
                        appointments.length - 1
                          ? "1px solid #EDF0F4"
                          : "none",
                    }}
                  >
                    <Box>
                      <Typography
                        fontWeight="bold"
                        fontSize={13}
                      >
                        {patient.name}
                      </Typography>

                      <Typography
                        fontSize={11}
                        color="text.secondary"
                      >
                        {patient.id}
                      </Typography>
                    </Box>

                    <Typography fontSize={13}>
                      {patient.time}
                    </Typography>

                    <Typography fontSize={13}>
                      {patient.disease}
                    </Typography>

                    <Chip
                      label={patient.risk}
                      size="small"
                      sx={{
                        width: 70,
                        color:
                          getRiskColor(
                            patient.risk
                          ),
                        background:
                          patient.risk ===
                          "High"
                            ? "#FFE8E8"
                            : patient.risk ===
                              "Medium"
                            ? "#FFF4D8"
                            : "#E6F8ED",
                      }}
                    />

                    <Chip
                      label={patient.status}
                      size="small"
                      sx={{
                        width: 75,
                        color:
                          getStatusColor(
                            patient.status
                          ),
                        background:
                          patient.status ===
                          "Waiting"
                            ? "#E7F0FF"
                            : "#E6F8ED",
                      }}
                    />

                    <Button
                      size="small"
                      onClick={() =>
                        handleViewPatient(
                          patient
                        )
                      }
                    >
                      View
                    </Button>
                  </Box>
                )
              )}
            </Paper>

            {/* Risk Overview */}

            <Paper
              elevation={0}
              sx={{
                p: 3,
                borderRadius: 4,
                border:
                  "1px solid #E2E8F0",
              }}
            >
              <Typography
                variant="h6"
                fontWeight="bold"
                mb={3}
              >
                Risk Overview
              </Typography>

              {/* Simple circular representation */}

              <Box
                sx={{
                  width: 170,
                  height: 170,
                  borderRadius: "50%",
                  margin: "auto",
                  background:
                    "conic-gradient(#E53935 0% 17%, #F59E0B 17% 50%, #16A34A 50% 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent:
                    "center",
                }}
              >
                <Box
                  sx={{
                    width: 110,
                    height: 110,
                    borderRadius: "50%",
                    background: "white",
                    display: "flex",
                    alignItems: "center",
                    justifyContent:
                      "center",
                    flexDirection: "column",
                  }}
                >
                  <Typography
                    variant="h4"
                    fontWeight="bold"
                  >
                    12
                  </Typography>

                  <Typography
                    fontSize={12}
                    color="text.secondary"
                  >
                    Total Patients
                  </Typography>
                </Box>
              </Box>

              <Stack
                spacing={1.5}
                mt={3}
              >
                <Box
                  display="flex"
                  justifyContent="space-between"
                >
                  <Typography>
                    🔴 High Risk
                  </Typography>

                  <Typography fontWeight="bold">
                    2
                  </Typography>
                </Box>

                <Box
                  display="flex"
                  justifyContent="space-between"
                >
                  <Typography>
                    🟡 Medium Risk
                  </Typography>

                  <Typography fontWeight="bold">
                    4
                  </Typography>
                </Box>

                <Box
                  display="flex"
                  justifyContent="space-between"
                >
                  <Typography>
                    🟢 Low Risk
                  </Typography>

                  <Typography fontWeight="bold">
                    6
                  </Typography>
                </Box>
              </Stack>
            </Paper>
          </Box>

          {/* =================================================
              RECENT PATIENTS
          ================================================== */}

          <Paper
            elevation={0}
            sx={{
              p: 3,
              mt: 4,
              borderRadius: 4,
              border:
                "1px solid #E2E8F0",
            }}
          >
            <Box
              sx={{
                display: "flex",
                justifyContent:
                  "space-between",
                mb: 3,
              }}
            >
              <Typography
                variant="h6"
                fontWeight="bold"
              >
                Recent Patients
              </Typography>

              <Button
                onClick={() =>
                  router.push(
                    "/doctorpatients"
                  )
                }
              >
                View All
              </Button>
            </Box>

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns:
                  "repeat(4,1fr)",
                gap: 2,
              }}
            >
              {recentPatients.map(
                (patient) => (
                  <Paper
                    key={patient.id}
                    elevation={0}
                    sx={{
                      p: 2.5,
                      borderRadius: 3,
                      border:
                        "1px solid #E5EAF0",
                    }}
                  >
                    <Box
                      display="flex"
                      gap={1.5}
                      alignItems="center"
                    >
                      <Avatar
                        sx={{
                          background:
                            "#E7F0FF",
                          color:
                            "#1976D2",
                        }}
                      >
                        {patient.name.charAt(
                          0
                        )}
                      </Avatar>

                      <Box>
                        <Typography
                          fontWeight="bold"
                          fontSize={14}
                        >
                          {patient.name}
                        </Typography>

                        <Typography
                          fontSize={11}
                          color="text.secondary"
                        >
                          {patient.id}
                        </Typography>
                      </Box>
                    </Box>

                    <Typography
                      fontSize={13}
                      mt={2}
                    >
                      {patient.age} yrs •{" "}
                      {patient.gender}
                    </Typography>

                    <Typography
                      fontSize={13}
                      mt={0.5}
                    >
                      {patient.disease}
                    </Typography>

                    <Chip
                      label={`${patient.risk} Risk`}
                      size="small"
                      sx={{
                        mt: 2,
                        color:
                          getRiskColor(
                            patient.risk
                          ),
                        background:
                          patient.risk ===
                          "High"
                            ? "#FFE8E8"
                            : patient.risk ===
                              "Medium"
                            ? "#FFF4D8"
                            : "#E6F8ED",
                      }}
                    />
                  </Paper>
                )
              )}
            </Box>
          </Paper>

          {/* =================================================
              AI INSIGHTS + FOLLOW UP
          ================================================== */}

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns:
                "1fr 1fr",
              gap: 3,
              mt: 4,
              pb: 5,
            }}
          >
            {/* AI Insights */}

            <Paper
              elevation={0}
              sx={{
                p: 3,
                borderRadius: 4,
                border:
                  "1px solid #E2E8F0",
              }}
            >
              <Typography
                variant="h6"
                fontWeight="bold"
                mb={2}
              >
                🤖 AI Insights
              </Typography>

              <Typography
                sx={{
                  color: "#E53935",
                  mb: 1,
                }}
              >
                🔴 2 patients need immediate
                attention
              </Typography>

              <Typography
                sx={{
                  color: "#F59E0B",
                  mb: 1,
                }}
              >
                🟡 4 patients have follow-ups
                this week
              </Typography>

              <Typography
                sx={{
                  color: "#16A34A",
                  mb: 2,
                }}
              >
                🟢 1 patient showing improvement
              </Typography>

              <Button
                endIcon={
                  <ArrowForwardIcon />
                }
                onClick={() =>
                  router.push(
                    "/aireports"
                  )
                }
              >
                View AI Reports
              </Button>
            </Paper>

            {/* Upcoming Follow-up */}

            <Paper
              elevation={0}
              sx={{
                p: 3,
                borderRadius: 4,
                border:
                  "1px solid #E2E8F0",
              }}
            >
              <Typography
                variant="h6"
                fontWeight="bold"
                mb={2}
              >
                📅 Upcoming Follow-ups
              </Typography>

              <Box
                sx={{
                  display: "flex",
                  justifyContent:
                    "space-between",
                  py: 1,
                  borderBottom:
                    "1px solid #EDF0F4",
                }}
              >
                <Typography>
                  Rahul Kumar
                </Typography>

                <Typography
                  color="text.secondary"
                >
                  22 May
                </Typography>
              </Box>

              <Box
                sx={{
                  display: "flex",
                  justifyContent:
                    "space-between",
                  py: 1,
                  borderBottom:
                    "1px solid #EDF0F4",
                }}
              >
                <Typography>
                  Priya Sharma
                </Typography>

                <Typography
                  color="text.secondary"
                >
                  23 May
                </Typography>
              </Box>

              <Box
                sx={{
                  display: "flex",
                  justifyContent:
                    "space-between",
                  py: 1,
                }}
              >
                <Typography>
                  Arun Verma
                </Typography>

                <Typography
                  color="text.secondary"
                >
                  24 May
                </Typography>
              </Box>

              <Button
                sx={{ mt: 1 }}
                endIcon={
                  <ArrowForwardIcon />
                }
                onClick={() =>
                  router.push("/followup")
                }
              >
                View All
              </Button>
            </Paper>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}