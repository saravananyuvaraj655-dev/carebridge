import { useEffect, useState } from "react";
import axios from "axios";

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
  TextField,
  InputAdornment
} from "@mui/material";

import MedicalServicesIcon from "@mui/icons-material/MedicalServices";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import PeopleIcon from "@mui/icons-material/People";
import PendingActionsIcon from "@mui/icons-material/PendingActions";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import EventNoteIcon from "@mui/icons-material/EventNote";
import SearchIcon from "@mui/icons-material/Search";

const API = "http://localhost:5000";

export default function DoctorDashboard() {

  // =====================================================
  // STATES
  // =====================================================

  const [doctor, setDoctor] = useState(null);

  const [statistics, setStatistics] = useState({

    todayAppointments: 0,
    totalPatients: 0,
    pendingAppointments: 0,
    completedConsultations: 0,
    totalAppointments: 0,
    confirmedAppointments: 0,
    completedAppointments: 0,
    cancelledAppointments: 0

  });

  const [appointments, setAppointments] = useState([]);

  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");


  // =====================================================
  // FETCH DASHBOARD DATA
  // =====================================================

  useEffect(() => {

    const fetchDashboardData = async () => {

      try {

        setLoading(true);

        setError("");

        // ---------------------------------------------
        // DOCTOR WELCOME
        // ---------------------------------------------

        const doctorResponse = await axios.get(
          `${API}/doctor/welcome`
        );

        if (doctorResponse.data.success) {

          setDoctor(
            doctorResponse.data.doctor
          );

        }


        // ---------------------------------------------
        // DASHBOARD STATISTICS
        // ---------------------------------------------

        const statsResponse = await axios.get(
          `${API}/doctor/dashboard/stats`
        );

        if (statsResponse.data.success) {

          setStatistics(prev => ({

            ...prev,

            ...statsResponse.data.statistics,

            completedConsultations:
              statsResponse.data.statistics.completedAppointments || 0

          }));

        }


        // ---------------------------------------------
        // FETCH ALL APPOINTMENTS
        // ---------------------------------------------

        const appointmentResponse = await axios.get(
          `${API}/doctor/appointments`
        );

        if (appointmentResponse.data.success) {

          setAppointments(
            appointmentResponse.data.appointments || []
          );

          // Update appointment statistics
          setStatistics(prev => ({

            ...prev,

            ...appointmentResponse.data.statistics

          }));

        }

      }

      catch (err) {

        console.error(
          "Dashboard Error:",
          err
        );

        setError(
          err.response?.data?.message ||
          "Unable to load dashboard information"
        );

      }

      finally {

        setLoading(false);

      }

    };

    fetchDashboardData();

  }, []);


  // =====================================================
  // FILTER APPOINTMENTS
  // =====================================================

  const filteredAppointments = appointments.filter(
    (appointment) => {

      const searchText = search.toLowerCase();

      return (

        appointment.patientName
          ?.toLowerCase()
          .includes(searchText) ||

        appointment.patientId
          ?.toLowerCase()
          .includes(searchText) ||

        appointment.doctor?.name
          ?.toLowerCase()
          .includes(searchText) ||

        appointment.hospital?.name
          ?.toLowerCase()
          .includes(searchText) ||

        appointment.disease
          ?.toLowerCase()
          .includes(searchText)

      );

    }
  );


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

              {value || 0}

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
  // STATUS CHIP
  // =====================================================

  const getStatusColor = (status) => {

    switch (status) {

      case "Completed":
        return "success";

      case "Confirmed":
        return "primary";

      case "Cancelled":
        return "error";

      case "Pending":
        return "warning";

      default:
        return "default";

    }

  };


  // =====================================================
  // DASHBOARD UI
  // =====================================================

  return (

    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "#F5F8FC",
        p: {
          xs: 2,
          md: 4
        }
      }}
    >

      <Box
        sx={{
          maxWidth: 1400,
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

            Good Morning, Dr. {doctor?.name}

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
                  ? "Available"
                  : doctor?.status || "Unavailable"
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
        {/* DASHBOARD STATISTICS */}
        {/* ============================================= */}

        <Box mt={4}>

          <Typography
            variant="h5"
            fontWeight="bold"
            mb={2}
          >

            Dashboard Overview

          </Typography>


          <Grid
            container
            spacing={3}
          >

            {/* TOTAL APPOINTMENTS */}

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
                  statistics.totalAppointments
                }

                title="Total Appointments"

                description="All appointments"

              />

            </Grid>


            {/* TOTAL PATIENTS */}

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

                description="Unique patients"

              />

            </Grid>


            {/* PENDING */}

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


            {/* COMPLETED */}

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
                  statistics.completedAppointments
                }

                title="Completed"

                description="Completed appointments"

              />

            </Grid>


          </Grid>

        </Box>


        {/* ============================================= */}
        {/* APPOINTMENT STATUS OVERVIEW */}
        {/* ============================================= */}

        <Box mt={4}>

          <Grid
            container
            spacing={3}
          >

            <Grid
              item
              xs={12}
              sm={4}
            >

              <Paper
                elevation={0}
                sx={{
                  p: 2.5,
                  borderRadius: 3,
                  border: "1px solid #E5EAF0"
                }}
              >

                <Typography color="text.secondary">

                  Confirmed Appointments

                </Typography>

                <Typography
                  variant="h4"
                  fontWeight="bold"
                  color="primary"
                  mt={1}
                >

                  {statistics.confirmedAppointments || 0}

                </Typography>

              </Paper>

            </Grid>


            <Grid
              item
              xs={12}
              sm={4}
            >

              <Paper
                elevation={0}
                sx={{
                  p: 2.5,
                  borderRadius: 3,
                  border: "1px solid #E5EAF0"
                }}
              >

                <Typography color="text.secondary">

                  Cancelled Appointments

                </Typography>

                <Typography
                  variant="h4"
                  fontWeight="bold"
                  color="error"
                  mt={1}
                >

                  {statistics.cancelledAppointments || 0}

                </Typography>

              </Paper>

            </Grid>


            <Grid
              item
              xs={12}
              sm={4}
            >

              <Paper
                elevation={0}
                sx={{
                  p: 2.5,
                  borderRadius: 3,
                  border: "1px solid #E5EAF0"
                }}
              >

                <Typography color="text.secondary">

                  Today's Appointments

                </Typography>

                <Typography
                  variant="h4"
                  fontWeight="bold"
                  mt={1}
                >

                  {statistics.todayAppointments || 0}

                </Typography>

              </Paper>

            </Grid>

          </Grid>

        </Box>


        {/* ============================================= */}
        {/* ALL APPOINTMENTS TABLE */}
        {/* ============================================= */}

        <Box mt={5}>

          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 2,
              mb: 2
            }}
          >

            <Box>

              <Typography
                variant="h5"
                fontWeight="bold"
              >

                All Appointments

              </Typography>

              <Typography
                color="text.secondary"
                fontSize={14}
                mt={0.5}
              >

                Complete appointment records from the database.

              </Typography>

            </Box>


            <TextField

              size="small"

              placeholder="Search patient, hospital..."

              value={search}

              onChange={(e) => setSearch(e.target.value)}

              sx={{
                width: {
                  xs: "100%",
                  sm: 300
                },

                bgcolor: "white"
              }}

              InputProps={{

                startAdornment: (

                  <InputAdornment position="start">

                    <SearchIcon />

                  </InputAdornment>

                )

              }}

            />

          </Box>


          <Paper
            elevation={0}
            sx={{
              borderRadius: 4,
              border: "1px solid #E5EAF0",
              overflow: "hidden"
            }}
          >

            {appointments.length === 0 ? (

              <Box
                p={5}
                textAlign="center"
              >

                <EventNoteIcon
                  sx={{
                    fontSize: 50,
                    color: "#9E9E9E",
                    mb: 1
                  }}
                />

                <Typography
                  variant="h6"
                  fontWeight="bold"
                >

                  No Appointments Found

                </Typography>

                <Typography
                  color="text.secondary"
                  mt={1}
                >

                  Appointment records will appear here.

                </Typography>

              </Box>

            ) : filteredAppointments.length === 0 ? (

              <Box
                p={4}
                textAlign="center"
              >

                <Typography color="text.secondary">

                  No matching appointments found.

                </Typography>

              </Box>

            ) : (

              <TableContainer>

                <Table
                  sx={{
                    minWidth: 1100
                  }}
                >

                  <TableHead>

                    <TableRow
                      sx={{
                        bgcolor: "#F5F8FC"
                      }}
                    >

                      <TableCell>
                        <b>Patient</b>
                      </TableCell>

                      <TableCell>
                        <b>Patient ID</b>
                      </TableCell>

                      <TableCell>
                        <b>Disease</b>
                      </TableCell>

                      <TableCell>
                        <b>Specialist</b>
                      </TableCell>

                      <TableCell>
                        <b>Hospital</b>
                      </TableCell>

                      <TableCell>
                        <b>Doctor</b>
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

                    </TableRow>

                  </TableHead>


                  <TableBody>

                    {filteredAppointments.map(
                      (appointment) => (

                        <TableRow
                          key={appointment._id}
                          hover
                        >

                          <TableCell>

                            <Typography fontWeight="bold">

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

                            {appointment.specialist || "General Physician"}

                          </TableCell>


                          <TableCell>

                            {appointment.hospital?.name || "N/A"}

                          </TableCell>


                          <TableCell>

                            {appointment.doctor?.name || "N/A"}

                          </TableCell>


                          <TableCell>

                            {appointment.appointmentDate || "N/A"}

                          </TableCell>


                          <TableCell>

                            {appointment.appointmentTime || "N/A"}

                          </TableCell>


                          <TableCell>

                            <Chip

                              label={
                                appointment.status || "Pending"
                              }

                              color={getStatusColor(
                                appointment.status
                              )}

                              size="small"

                              sx={{
                                fontWeight: "bold"
                              }}

                            />

                          </TableCell>

                        </TableRow>

                      )
                    )}

                  </TableBody>

                </Table>

              </TableContainer>

            )}

          </Paper>


          {/* APPOINTMENT COUNT */}

          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            mt={2}
            flexWrap="wrap"
            gap={1}
          >

            <Typography
              color="text.secondary"
              fontSize={14}
            >

              Showing {filteredAppointments.length} of {appointments.length} appointments

            </Typography>

            <Typography
              color="text.secondary"
              fontSize={14}
            >

              Total Database Records: {appointments.length}

            </Typography>

          </Box>

        </Box>


      </Box>

    </Box>

  );

}