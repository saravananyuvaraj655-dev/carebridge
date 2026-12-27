import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/router";
import axios from "axios";

import {
  Box,
  Paper,
  Typography,
  Button,
  CircularProgress,
  Alert,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Stack,
  IconButton,
  Tooltip,
  Grid,
  Divider
} from "@mui/material";

import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import DescriptionIcon from "@mui/icons-material/Description";
import VisibilityIcon from "@mui/icons-material/Visibility";
import DownloadIcon from "@mui/icons-material/Download";
import RefreshIcon from "@mui/icons-material/Refresh";
import PersonIcon from "@mui/icons-material/Person";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";

const API_URL = "http://localhost:5000";

export default function DoctorPatientReports() {
  const router = useRouter();

  const patientId = router.query.patientId;
  const appointmentId = router.query.appointmentId;

  const [patient, setPatient] = useState(null);
  const [appointment, setAppointment] = useState(null);

  const [reports, setReports] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(null);

  // =====================================================
  // FETCH PATIENT INFORMATION
  // =====================================================

  const fetchPatientDetails = useCallback(async () => {
    if (!patientId || !appointmentId) return;

    try {
      const response = await axios.get(
        `${API_URL}/doctor/patient/${encodeURIComponent(patientId)}`,
        {
          params: {
            appointmentId
          }
        }
      );

      if (response.data.success) {
        setPatient(response.data.patient);
        setAppointment(response.data.appointment);
      } else {
        throw new Error(
          response.data.message || "Unable to fetch patient details"
        );
      }

    } catch (err) {
      console.error(
        "Patient Details Error:",
        err.response?.data || err
      );

      throw new Error(
        err.response?.data?.message ||
        err.message ||
        "Unable to retrieve patient information"
      );
    }
  }, [patientId, appointmentId]);

  // =====================================================
  // FETCH PATIENT MEDICAL REPORTS
  // =====================================================

  const fetchReports = useCallback(async () => {
    if (!patientId) return;

    try {
      const response = await axios.get(
        `${API_URL}/medical-reports/patient/${encodeURIComponent(patientId)}`
      );

      if (response.data.success) {
        setReports(response.data.reports || []);
      } else {
        throw new Error(
          response.data.message || "Unable to fetch reports"
        );
      }

    } catch (err) {
      console.error(
        "Fetch Reports Error:",
        err.response?.data || err
      );

      throw new Error(
        err.response?.data?.message ||
        "Unable to load medical reports"
      );
    }
  }, [patientId]);

  // =====================================================
  // LOAD ALL INFORMATION
  // =====================================================

  const loadPageData = useCallback(async () => {
    if (!router.isReady || !patientId || !appointmentId) {
      return;
    }

    setLoading(true);
    setError("");

    const results = await Promise.allSettled([
      fetchPatientDetails(),
      fetchReports()
    ]);

    const errors = results
      .filter((result) => result.status === "rejected")
      .map((result) => result.reason.message);

    if (errors.length > 0) {
      setError(errors.join(" | "));
    }

    setLoading(false);
  }, [
    router.isReady,
    patientId,
    appointmentId,
    fetchPatientDetails,
    fetchReports
  ]);

  useEffect(() => {
    if (router.isReady) {
      loadPageData();
    }
  }, [router.isReady, loadPageData]);

  // =====================================================
  // VIEW MEDICAL REPORT
  // =====================================================

  const handleViewReport = async (report) => {
    try {
      setActionLoading(`${report.reportId}-view`);
      setError("");

      const response = await axios.get(
        `${API_URL}/medical-reports/view/${report.reportId}`,
        {
          responseType: "blob"
        }
      );

      const fileURL = window.URL.createObjectURL(
        new Blob([response.data], {
          type: response.headers["content-type"]
        })
      );

      const newWindow = window.open(
        fileURL,
        "_blank"
      );

      if (!newWindow) {
        window.URL.revokeObjectURL(fileURL);
        setError("Please allow pop-ups to view this report.");
        return;
      }

      setTimeout(() => {
        window.URL.revokeObjectURL(fileURL);
      }, 60000);

    } catch (err) {
      console.error("View Report Error:", err);

      setError("Unable to open this medical report.");

    } finally {
      setActionLoading(null);
    }
  };

  // =====================================================
  // DOWNLOAD MEDICAL REPORT
  // =====================================================

  const handleDownloadReport = async (report) => {
    try {
      setActionLoading(`${report.reportId}-download`);
      setError("");

      const response = await axios.get(
        `${API_URL}/medical-reports/download/${report.reportId}`,
        {
          responseType: "blob"
        }
      );

      const fileURL = window.URL.createObjectURL(
        new Blob([response.data])
      );

      const link = document.createElement("a");

      link.href = fileURL;
      link.download = report.fileName || "medical-report";

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      window.URL.revokeObjectURL(fileURL);

    } catch (err) {
      console.error("Download Report Error:", err);

      setError("Unable to download this medical report.");

    } finally {
      setActionLoading(null);
    }
  };

  // =====================================================
  // BACK TO DOCTOR DASHBOARD
  // =====================================================

  const handleBack = () => {
    router.push("/doctor/dashboard");
  };

  // =====================================================
  // FORMAT FILE SIZE
  // =====================================================

  const formatFileSize = (size) => {
    if (!size) return "N/A";

    if (size < 1024 * 1024) {
      return `${(size / 1024).toFixed(2)} KB`;
    }

    return `${(size / (1024 * 1024)).toFixed(2)} MB`;
  };

  // =====================================================
  // LOADING SCREEN
  // =====================================================

  if (!router.isReady || loading) {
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
  // MAIN UI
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
          maxWidth: 1300,
          mx: "auto"
        }}
      >

        {/* HEADER */}

        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 2,
            mb: 4
          }}
        >
          <Box>
            <Typography
              variant="h4"
              fontWeight="bold"
              color="#1976D2"
            >
              Patient Medical Reports
            </Typography>

            <Typography color="text.secondary" mt={1}>
              Review medical documents uploaded by the patient.
            </Typography>
          </Box>

          <Stack direction="row" spacing={1}>
            <Button
              variant="outlined"
              startIcon={<RefreshIcon />}
              onClick={loadPageData}
            >
              Refresh
            </Button>

            <Button
              variant="contained"
              startIcon={<ArrowBackIcon />}
              onClick={handleBack}
            >
              Dashboard
            </Button>
          </Stack>
        </Box>

        {/* ERROR */}

        {error && (
          <Alert
            severity="error"
            sx={{ mb: 3 }}
            onClose={() => setError("")}
          >
            {error}
          </Alert>
        )}

        {/* PATIENT INFORMATION */}

        <Paper
          elevation={0}
          sx={{
            p: 3,
            borderRadius: 3,
            border: "1px solid #E5EAF0",
            mb: 3
          }}
        >
          <Stack
            direction="row"
            alignItems="center"
            spacing={1}
            mb={3}
          >
            <PersonIcon color="primary" />

            <Typography variant="h6" fontWeight="bold">
              Patient Information
            </Typography>
          </Stack>

          <Grid container spacing={3}>

            <Grid item xs={12} sm={6} md={3}>
              <Typography color="text.secondary" fontSize={13}>
                Patient Name
              </Typography>

              <Typography fontWeight="bold">
                {patient?.name || "N/A"}
              </Typography>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Typography color="text.secondary" fontSize={13}>
                Patient ID
              </Typography>

              <Typography fontWeight="bold">
                {patient?.patientId || patientId}
              </Typography>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Typography color="text.secondary" fontSize={13}>
                Email
              </Typography>

              <Typography fontWeight="bold">
                {patient?.email || "N/A"}
              </Typography>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Typography color="text.secondary" fontSize={13}>
                Phone
              </Typography>

              <Typography fontWeight="bold">
                {patient?.phone ?? "N/A"}
              </Typography>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Typography color="text.secondary" fontSize={13}>
                Age
              </Typography>

              <Typography fontWeight="bold">
                {patient?.age ?? "N/A"}
              </Typography>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Typography color="text.secondary" fontSize={13}>
                Gender
              </Typography>

              <Typography fontWeight="bold">
                {patient?.gender || "N/A"}
              </Typography>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Typography color="text.secondary" fontSize={13}>
                Blood Group
              </Typography>

              <Typography fontWeight="bold">
                {patient?.bloodGroup || "N/A"}
              </Typography>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Typography color="text.secondary" fontSize={13}>
                Total Reports
              </Typography>

              <Typography fontWeight="bold">
                {reports.length}
              </Typography>
            </Grid>

            <Grid item xs={12}>
              <Divider />

              <Typography
                color="text.secondary"
                fontSize={13}
                mt={2}
              >
                Medical History
              </Typography>

              <Typography fontWeight="medium">
                {patient?.medicalHistory || "No medical history available"}
              </Typography>
            </Grid>

          </Grid>
        </Paper>

        {/* APPOINTMENT INFORMATION */}

        <Paper
          elevation={0}
          sx={{
            p: 3,
            borderRadius: 3,
            border: "1px solid #E5EAF0",
            mb: 3
          }}
        >
          <Stack
            direction="row"
            alignItems="center"
            spacing={1}
            mb={2}
          >
            <LocalHospitalIcon color="primary" />

            <Typography variant="h6" fontWeight="bold">
              Appointment Information
            </Typography>
          </Stack>

          <Grid container spacing={3}>

            <Grid item xs={12} sm={6} md={3}>
              <Typography color="text.secondary" fontSize={13}>
                Appointment ID
              </Typography>

              <Typography fontWeight="bold" sx={{ wordBreak: "break-all" }}>
                {appointment?.appointmentId || appointmentId}
              </Typography>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Typography color="text.secondary" fontSize={13}>
                Hospital
              </Typography>

              <Typography fontWeight="bold">
                {appointment?.hospital?.name || "N/A"}
              </Typography>
            </Grid>

            <Grid item xs={12} sm={6} md={2}>
              <Typography color="text.secondary" fontSize={13}>
                Appointment Date
              </Typography>

              <Typography fontWeight="bold">
                {appointment?.appointmentDate || "N/A"}
              </Typography>
            </Grid>

            <Grid item xs={12} sm={6} md={2}>
              <Typography color="text.secondary" fontSize={13}>
                Appointment Time
              </Typography>

              <Typography fontWeight="bold">
                {appointment?.appointmentTime || "N/A"}
              </Typography>
            </Grid>

            <Grid item xs={12} sm={6} md={2}>
              <Typography color="text.secondary" fontSize={13}>
                Status
              </Typography>

              <Chip
                label={appointment?.status || "Unknown"}
                color={
                  appointment?.status === "Confirmed"
                    ? "success"
                    : "default"
                }
                size="small"
              />
            </Grid>

          </Grid>
        </Paper>

        {/* MEDICAL REPORTS TABLE */}

        <Paper
          elevation={0}
          sx={{
            borderRadius: 3,
            border: "1px solid #E5EAF0",
            overflow: "hidden"
          }}
        >
          <Box
            sx={{
              p: 3,
              bgcolor: "#F0F5FA"
            }}
          >
            <Typography variant="h6" fontWeight="bold">
              Uploaded Medical Documents
            </Typography>
          </Box>

          <TableContainer sx={{ overflowX: "auto" }}>
            <Table sx={{ minWidth: 750 }}>

              <TableHead>
                <TableRow>
                  <TableCell>
                    <b>Report Name</b>
                  </TableCell>

                  <TableCell>
                    <b>Report Type</b>
                  </TableCell>

                  <TableCell>
                    <b>File Name</b>
                  </TableCell>

                  <TableCell>
                    <b>Upload Date</b>
                  </TableCell>

                  <TableCell>
                    <b>File Size</b>
                  </TableCell>

                  <TableCell align="center">
                    <b>Actions</b>
                  </TableCell>
                </TableRow>
              </TableHead>

              <TableBody>

                {reports.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center">
                      <Box sx={{ py: 6 }}>
                        <DescriptionIcon
                          sx={{
                            fontSize: 50,
                            color: "#90A4AE",
                            mb: 1
                          }}
                        />

                        <Typography
                          color="text.secondary"
                          fontWeight="medium"
                        >
                          No medical reports uploaded by this patient.
                        </Typography>
                      </Box>
                    </TableCell>
                  </TableRow>
                ) : (

                  reports.map((report) => (
                    <TableRow
                      key={report.reportId}
                      hover
                    >
                      <TableCell>
                        <Typography fontWeight="medium">
                          {report.reportName}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Chip
                          label={report.reportType}
                          color="primary"
                          size="small"
                          variant="outlined"
                        />
                      </TableCell>

                      <TableCell>
                        {report.fileName}
                      </TableCell>

                      <TableCell>
                        {report.uploadDate
                          ? new Date(
                              report.uploadDate
                            ).toLocaleDateString("en-IN")
                          : "N/A"}
                      </TableCell>

                      <TableCell>
                        {formatFileSize(report.fileSize)}
                      </TableCell>

                      <TableCell align="center">
                        <Stack
                          direction="row"
                          justifyContent="center"
                          spacing={1}
                        >
                          <Tooltip title="View Report">
                            <span>
                              <IconButton
                                color="primary"
                                disabled={actionLoading !== null}
                                onClick={() => handleViewReport(report)}
                              >
                                <VisibilityIcon />
                              </IconButton>
                            </span>
                          </Tooltip>

                          <Tooltip title="Download Report">
                            <span>
                              <IconButton
                                color="success"
                                disabled={actionLoading !== null}
                                onClick={() => handleDownloadReport(report)}
                              >
                                <DownloadIcon />
                              </IconButton>
                            </span>
                          </Tooltip>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))

                )}

              </TableBody>
            </Table>
          </TableContainer>
        </Paper>

      </Box>
    </Box>
  );
}