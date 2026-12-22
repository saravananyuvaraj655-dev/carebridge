import { useEffect, useState } from "react";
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
  Tooltip
} from "@mui/material";

import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import DescriptionIcon from "@mui/icons-material/Description";
import VisibilityIcon from "@mui/icons-material/Visibility";
import DownloadIcon from "@mui/icons-material/Download";
import RefreshIcon from "@mui/icons-material/Refresh";


const API_URL = "http://localhost:5000";


export default function DoctorPatientReports() {

  const router = useRouter();

  const { patientId, appointmentId } = router.query;

  const [reports, setReports] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [actionLoading, setActionLoading] = useState(null);


  // =====================================================
  // FETCH PATIENT REPORTS
  // =====================================================

  const fetchReports = async () => {

    if (!patientId) return;

    try {

      setLoading(true);
      setError("");

      const response = await axios.get(
        `${API_URL}/medical-reports/patient/${patientId}`
      );

      if (response.data.success) {

        setReports(response.data.reports || []);

      } else {

        setReports([]);

        setError(
          response.data.message || "Unable to fetch medical reports"
        );

      }

    } catch (err) {

      console.error("Fetch Reports Error:", err);

      setError(
        err.response?.data?.message ||
        "Failed to load patient medical reports"
      );

    } finally {

      setLoading(false);

    }

  };


  // =====================================================
  // LOAD REPORTS WHEN PATIENT ID IS AVAILABLE
  // =====================================================

  useEffect(() => {

    if (router.isReady && patientId) {
      fetchReports();
    }

  }, [router.isReady, patientId]);


  // =====================================================
  // VIEW REPORT
  // =====================================================

  const handleViewReport = async (report) => {

    try {

      setActionLoading(report.reportId + "-view");

      const response = await axios.get(
        `${API_URL}/medical-reports/view/${report.reportId}`,
        {
          responseType: "blob"
        }
      );

      const fileURL = window.URL.createObjectURL(
        new Blob([response.data])
      );

      window.open(fileURL, "_blank", "noopener,noreferrer");

      // Release temporary browser URL later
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
  // DOWNLOAD REPORT
  // =====================================================

  const handleDownloadReport = async (report) => {

    try {

      setActionLoading(report.reportId + "-download");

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
  // BACK TO DASHBOARD
  // =====================================================

  const handleBack = () => {

    router.push("/doctor/dashboard");

  };


  // =====================================================
  // LOADING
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
          maxWidth: 1200,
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

            <Typography
              color="text.secondary"
              mt={1}
            >
              Review medical documents uploaded by the patient.
            </Typography>

          </Box>

          <Stack direction="row" spacing={1}>

            <Button
              variant="outlined"
              startIcon={<RefreshIcon />}
              onClick={fetchReports}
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

          <Typography
            variant="h6"
            fontWeight="bold"
          >
            Patient Information
          </Typography>

          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={4}
            mt={2}
          >

            <Box>

              <Typography
                color="text.secondary"
                fontSize={13}
              >
                Patient ID
              </Typography>

              <Typography fontWeight="bold">
                {patientId}
              </Typography>

            </Box>

            <Box>

              <Typography
                color="text.secondary"
                fontSize={13}
              >
                Appointment ID
              </Typography>

              <Typography fontWeight="bold">
                {appointmentId || "Not available"}
              </Typography>

            </Box>

            <Box>

              <Typography
                color="text.secondary"
                fontSize={13}
              >
                Total Reports
              </Typography>

              <Typography fontWeight="bold">
                {reports.length}
              </Typography>

            </Box>

          </Stack>

        </Paper>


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


        {/* REPORT TABLE */}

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

            <Typography
              variant="h6"
              fontWeight="bold"
            >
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

                    <TableCell
                      colSpan={6}
                      align="center"
                      sx={{ py: 6 }}
                    >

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
                          : "N/A"
                        }

                      </TableCell>


                      <TableCell>

                        {report.fileSize
                          ? `${(report.fileSize / 1024).toFixed(2)} KB`
                          : "N/A"
                        }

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
                                onClick={() =>
                                  handleViewReport(report)
                                }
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
                                onClick={() =>
                                  handleDownloadReport(report)
                                }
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