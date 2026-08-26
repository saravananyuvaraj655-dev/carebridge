import { useEffect, useState } from "react";
import axios from "axios";

import {
  Box,
  Paper,
  Typography,
  Chip,
  CircularProgress,
  Alert,
  Grid
} from "@mui/material";

import MedicalServicesIcon from "@mui/icons-material/MedicalServices";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import PeopleIcon from "@mui/icons-material/People";
import PendingActionsIcon from "@mui/icons-material/PendingActions";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

export default function DoctorDashboard() {

  const [doctor, setDoctor] = useState(null);

  const [statistics, setStatistics] = useState({
    todayAppointments: 0,
    totalPatients: 0,
    pendingAppointments: 0,
    completedConsultations: 0
  });

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");


  // =====================================================
  // FETCH DASHBOARD DATA
  // =====================================================

  useEffect(() => {

    const fetchDashboardData = async () => {

      try {

        // ---------------------------------------------
        // Doctor Welcome
        // ---------------------------------------------

        const doctorResponse =
          await axios.get(
            "http://localhost:5000/doctor/welcome"
          );


        if (
          doctorResponse.data.success
        ) {

          setDoctor(
            doctorResponse.data.doctor
          );

        }


        // ---------------------------------------------
        // Dashboard Statistics
        // ---------------------------------------------

        const statsResponse =
          await axios.get(
            "http://localhost:5000/doctor/dashboard/stats"
          );


        if (
          statsResponse.data.success
        ) {

          setStatistics(
            statsResponse.data.statistics
          );

        }

      }

      catch (err) {

        console.error(err);

        setError(

          err.response?.data?.message ||

          "Unable to load dashboard"

        );

      }

      finally {

        setLoading(false);

      }

    };


    fetchDashboardData();

  }, []);


  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {

    return (

      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          bgcolor: "#F5F8FC"
        }}
      >

        <CircularProgress />

      </Box>

    );

  }


  // =====================================================
  // ERROR
  // =====================================================

  if (error) {

    return (

      <Box
        sx={{
          minHeight: "100vh",
          bgcolor: "#F5F8FC",
          p: 4
        }}
      >

        <Alert severity="error">

          {error}

        </Alert>

      </Box>

    );

  }


  // =====================================================
  // STAT CARD
  // =====================================================

  const StatCard = ({
    icon,
    value,
    title,
    description
  }) => {

    return (

      <Paper
        elevation={0}
        sx={{
          p: 3,
          borderRadius: 4,
          height: "100%",
          border: "1px solid #E5EAF0"
        }}
      >

        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start"
          }}
        >

          <Box>

            <Typography
              color="text.secondary"
              fontSize={14}
            >

              {title}

            </Typography>


            <Typography
              variant="h4"
              fontWeight="bold"
              mt={1}
            >

              {value}

            </Typography>


            <Typography
              color="text.secondary"
              fontSize={13}
              mt={1}
            >

              {description}

            </Typography>

          </Box>


          <Box
            sx={{
              width: 50,
              height: 50,
              borderRadius: 3,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              bgcolor: "#EAF4FF",
              color: "#1976D2"
            }}
          >

            {icon}

          </Box>

        </Box>

      </Paper>

    );

  };


  // =====================================================
  // DASHBOARD
  // =====================================================

  return (

    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "#F5F8FC",
        p: 4
      }}
    >

      <Box
        sx={{
          maxWidth: 1200,
          mx: "auto"
        }}
      >


        {/* ============================================= */}
        {/* WELCOME CARD */}
        {/* ============================================= */}

        <Paper
          elevation={0}
          sx={{
            p: 4,
            borderRadius: 4,

            background:
              "linear-gradient(135deg, #1976D2 0%, #42A5F5 100%)",

            color: "white",

            position: "relative",

            overflow: "hidden"
          }}
        >

          <MedicalServicesIcon
            sx={{
              position: "absolute",
              right: 30,
              bottom: -20,
              fontSize: 160,
              opacity: 0.12
            }}
          />


          <Typography
            variant="h4"
            fontWeight="bold"
          >

            Good Morning, Dr. {doctor?.name} 👋

          </Typography>


          <Typography
            sx={{
              mt: 1,
              opacity: 0.9,
              fontSize: 17
            }}
          >

            Here's your clinical overview for today.

          </Typography>


          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 3,
              mt: 3,
              flexWrap: "wrap"
            }}
          >

            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1
              }}
            >

              <MedicalServicesIcon />

              <Typography fontWeight="bold">

                {doctor?.specialization}

              </Typography>

            </Box>


            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1
              }}
            >

              <LocalHospitalIcon />

              <Typography>

                {doctor?.hospital}

              </Typography>

            </Box>


            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1
              }}
            >

              <AccessTimeIcon />

              <Typography>

                {doctor?.experience} Years Experience

              </Typography>

            </Box>

          </Box>


          <Box mt={3}>

            <Chip

              label={
                doctor?.status === "Available"
                  ? "● Available"
                  : `● ${doctor?.status}`
              }

              sx={{
                bgcolor:
                  doctor?.status === "Available"
                    ? "#E8F5E9"
                    : "#FFF3E0",

                color:
                  doctor?.status === "Available"
                    ? "#2E7D32"
                    : "#E65100",

                fontWeight: "bold"
              }}

            />

          </Box>

        </Paper>


        {/* ============================================= */}
        {/* STATISTICS */}
        {/* ============================================= */}

        <Box mt={4}>

          <Typography
            variant="h5"
            fontWeight="bold"
            mb={2}
          >

            Today's Overview

          </Typography>


          <Grid
            container
            spacing={3}
          >


            {/* Today's Appointments */}

            <Grid
              item
              xs={12}
              sm={6}
              md={3}
            >

              <StatCard

                icon={
                  <CalendarMonthIcon />
                }

                value={
                  statistics.todayAppointments
                }

                title="Today's Appointments"

                description="Scheduled for today"

              />

            </Grid>


            {/* Total Patients */}

            <Grid
              item
              xs={12}
              sm={6}
              md={3}
            >

              <StatCard

                icon={
                  <PeopleIcon />
                }

                value={
                  statistics.totalPatients
                }

                title="Total Patients"

                description="Patients you have treated"

              />

            </Grid>


            {/* Pending */}

            <Grid
              item
              xs={12}
              sm={6}
              md={3}
            >

              <StatCard

                icon={
                  <PendingActionsIcon />
                }

                value={
                  statistics.pendingAppointments
                }

                title="Pending Requests"

                description="Waiting for confirmation"

              />

            </Grid>


            {/* Completed */}

            <Grid
              item
              xs={12}
              sm={6}
              md={3}
            >

              <StatCard

                icon={
                  <CheckCircleIcon />
                }

                value={
                  statistics.completedConsultations
                }

                title="Completed"

                description="Completed consultations"

              />

            </Grid>


          </Grid>

        </Box>


      </Box>

    </Box>

  );

}