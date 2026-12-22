import { useEffect, useState } from "react";
import axios from "axios";
import { useRouter } from "next/router";

import {
  Box,
  Paper,
  Typography,
  Chip,
  CircularProgress,
  Alert,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Stack
} from "@mui/material";

import MedicalServicesIcon from "@mui/icons-material/MedicalServices";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import PeopleIcon from "@mui/icons-material/People";
import PendingActionsIcon from "@mui/icons-material/PendingActions";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import DescriptionIcon from "@mui/icons-material/Description";
import MedicalInformationIcon from "@mui/icons-material/MedicalInformation";


export default function DoctorDashboard() {

  const router = useRouter();

  const [doctor, setDoctor] = useState(null);

  const [statistics, setStatistics] = useState({
    todayAppointments: 0,
    totalPatients: 0,
    pendingAppointments: 0,
    completedConsultations: 0
  });

  const [appointments, setAppointments] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");


  // =====================================================
  // FETCH DASHBOARD DATA
  // =====================================================

  useEffect(() => {

    const fetchDashboardData = async () => {

      try {

        // Doctor Welcome

        const doctorResponse = await axios.get(
          "http://localhost:5000/doctor/welcome"
        );

        if (doctorResponse.data.success) {
          setDoctor(doctorResponse.data.doctor);
        }


        // Dashboard Statistics

        const statsResponse = await axios.get(
          "http://localhost:5000/doctor/dashboard/stats"
        );

        if (statsResponse.data.success) {

          const stats = statsResponse.data.statistics || {};

          setStatistics({
            todayAppointments: stats.todayAppointments ?? 0,

            totalPatients: stats.totalPatients ?? 0,

            pendingAppointments: stats.pendingAppointments ?? 0,

            completedConsultations:
              stats.completedConsultations ??
              stats.completedAppointments ??
              0
          });

          setAppointments(
            statsResponse.data.appointments || []
          );

        }

      }

      catch (err) {

        console.error("Dashboard Error:", err);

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
  // VIEW PATIENT REPORTS
  // =====================================================

  const handleViewReports = (appointment) => {

    router.push({
      pathname: "/doctor/patient-reports",

      query: {
        patientId: appointment.patientId,
        appointmentId: appointment._id
      }
    });

  };


  // =====================================================
  // START DOCTOR CONSULTATION
  // =====================================================

  const handleConsultation = (appointment) => {

    router.push({
      pathname: "/doctor/consultation",

      query: {
        appointmentId: appointment._id,
        patientId: appointment.patientId
      }
    });

  };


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
  // APPOINTMENT STATUS COLOR
  // =====================================================

  const getStatusColor = (status) => {

    switch (status) {

      case "Confirmed":
        return "success";

      case "Pending":
        return "warning";

      case "Completed":
        return "info";

      case "Cancelled":
        return "error";

      default:
        return "default";

    }

  };


  // =====================================================
  // DASHBOARD
  // =====================================================

  return (

    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "#F5F8FC",
        p: { xs: 2, md: 4 }
      }}
    >

      <Box
        sx={{
          maxWidth: 1200,
          mx: "auto"
        }}
      >

        {/* WELCOME CARD */}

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
            Good Morning, Dr. {doctor?.name || "Doctor"}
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
                {doctor?.specialization || "Specialist"}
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
                {doctor?.hospital || "Hospital"}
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
                {doctor?.experience ?? 0} Years Experience
              </Typography>

            </Box>

          </Box>

          <Box mt={3}>

            <Chip
              label={
                doctor?.status === "Available"
                  ? "Available"
                  : doctor?.status || "Status unavailable"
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


        {/* STATISTICS */}

        <Box mt={4}>

          <Typography
            variant="h5"
            fontWeight="bold"
            mb={2}
          >
            Today's Overview
          </Typography>

          <Grid container spacing={3}>

            <Grid item xs={12} sm={6} md={3}>

              <StatCard
                icon={<CalendarMonthIcon />}
                value={statistics.todayAppointments}
                title="Today's Appointments"
                description="Scheduled for today"
              />

            </Grid>

            <Grid item xs={12} sm={6} md={3}>

              <StatCard
                icon={<PeopleIcon />}
                value={statistics.totalPatients}
                title="Total Patients"
                description="Patients you have treated"
              />

            </Grid>

            <Grid item xs={12} sm={6} md={3}>

              <StatCard
                icon={<PendingActionsIcon />}
                value={statistics.pendingAppointments}
                title="Pending Requests"
                description="Waiting for confirmation"
              />

            </Grid>

            <Grid item xs={12} sm={6} md={3}>

              <StatCard
                icon={<CheckCircleIcon />}
                value={statistics.completedConsultations}
                title="Completed"
                description="Completed consultations"
              />

            </Grid>

          </Grid>

        </Box>


        {/* UPCOMING APPOINTMENTS */}

        <Box mt={5}>

          <Typography
            variant="h5"
            fontWeight="bold"
            mb={2}
          >
            Upcoming Appointments
          </Typography>

          <TableContainer
            component={Paper}
            elevation={0}
            sx={{
              borderRadius: 3,
              border: "1px solid #E5EAF0",
              overflowX: "auto"
            }}
          >

            <Table sx={{ minWidth: 1050 }}>

              <TableHead>

                <TableRow
                  sx={{
                    bgcolor: "#F0F5FA"
                  }}
                >

                  <TableCell>
                    <b>Patient</b>
                  </TableCell>

                  <TableCell>
                    <b>Patient ID</b>
                  </TableCell>

                  <TableCell>
                    <b>Reason</b>
                  </TableCell>

                  <TableCell>
                    <b>Hospital</b>
                  </TableCell>

                  <TableCell>
                    <b>Date</b>
                  </TableCell>

                  <TableCell>
                    <b>Time</b>
                  </TableCell>

                  <TableCell>
                    <b>Status</b>
                  </TableCell>

                  <TableCell>
                    <b>Actions</b>
                  </TableCell>

                </TableRow>

              </TableHead>


              <TableBody>

                {appointments.length === 0 ? (

                  <TableRow>

                    <TableCell
                      colSpan={8}
                      align="center"
                      sx={{ py: 5 }}
                    >

                      <Typography color="text.secondary">
                        No appointments available.
                      </Typography>

                    </TableCell>

                  </TableRow>

                ) : (

                  appointments.map((appointment) => (

                    <TableRow
                      key={appointment._id}
                      hover
                    >

                      <TableCell>

                        <Typography fontWeight="medium">
                          {appointment.patientName || "N/A"}
                        </Typography>

                      </TableCell>

                      <TableCell>
                        {appointment.patientId || "N/A"}
                      </TableCell>

                      <TableCell>
                        {appointment.disease || "General Consultation"}
                      </TableCell>

                      <TableCell>
                        {appointment.hospital?.name || "N/A"}
                      </TableCell>

                      <TableCell>
                        {appointment.appointmentDate || "N/A"}
                      </TableCell>

                      <TableCell>
                        {appointment.appointmentTime || "N/A"}
                      </TableCell>

                      <TableCell>

                        <Chip
                          label={appointment.status || "Unknown"}
                          color={getStatusColor(appointment.status)}
                          size="small"
                        />

                      </TableCell>


                      {/* ACTION BUTTONS */}

                      <TableCell>

                        <Stack
                          direction="row"
                          spacing={1}
                          sx={{
                            flexWrap: "wrap",
                            gap: 1
                          }}
                        >

                          <Button
                            size="small"
                            variant="outlined"
                            startIcon={<DescriptionIcon />}
                            onClick={() =>
                              handleViewReports(appointment)
                            }
                          >
                            Reports
                          </Button>


                          <Button
                            size="small"
                            variant="contained"
                            startIcon={<MedicalInformationIcon />}
                            disabled={
                              appointment.status === "Completed" ||
                              appointment.status === "Cancelled"
                            }
                            onClick={() =>
                              handleConsultation(appointment)
                            }
                          >
                            Consult
                          </Button>

                        </Stack>

                      </TableCell>

                    </TableRow>

                  ))

                )}

              </TableBody>

            </Table>

          </TableContainer>

        </Box>

      </Box>

    </Box>

  );

}