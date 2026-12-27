import { useEffect, useState, useCallback } from "react";
import axios from "axios";

import {
  Box,
  Paper,
  Typography,
  Button,
  Grid,
  TextField,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  CircularProgress,
  Alert,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Stack,
  Divider
} from "@mui/material";

import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import ImageIcon from "@mui/icons-material/Image";
import VisibilityIcon from "@mui/icons-material/Visibility";
import DownloadIcon from "@mui/icons-material/Download";
import DeleteIcon from "@mui/icons-material/Delete";
import MedicalInformationIcon from "@mui/icons-material/MedicalInformation";
import RefreshIcon from "@mui/icons-material/Refresh";

const API = "http://localhost:5000";

export default function MedicalReports() {

  // =====================================================
  // STATES
  // =====================================================

  const [patient, setPatient] = useState(null);

  const [reports, setReports] = useState([]);

  const [reportName, setReportName] = useState("");
  const [reportType, setReportType] = useState("");

  const [file, setFile] = useState(null);

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [actionLoading, setActionLoading] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [deleteDialog, setDeleteDialog] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);

  const [fileInputKey, setFileInputKey] = useState(0);


  // =====================================================
  // GET AUTHENTICATED PATIENT PROFILE
  // =====================================================

  const fetchPatient = useCallback(async () => {

    const token = localStorage.getItem("token");

    if (!token) {
      throw new Error("Please log in to access your medical reports.");
    }

    const response = await axios.get(
      `${API}/patient/profile`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    const patientData = response.data.patient;

    if (!patientData) {
      throw new Error("Patient information not found.");
    }

    const patientInfo = {

      patientId:
        patientData.patientId ||
        patientData.PatientId,

      patientName:
        patientData.name ||
        patientData.patientName ||
        "",

      email: patientData.email || "",
      phone: patientData.phone || ""

    };

    if (!patientInfo.patientId) {
      throw new Error("Patient ID not found in profile.");
    }

    if (!patientInfo.patientName) {
      throw new Error("Patient name not found in profile.");
    }

    setPatient(patientInfo);

    return patientInfo;

  }, []);


  // =====================================================
  // FETCH PATIENT REPORTS
  // =====================================================

  const fetchReports = useCallback(async (patientId) => {

    if (!patientId) return;

    const response = await axios.get(
      `${API}/medical-reports/patient/${encodeURIComponent(patientId)}`
    );

    if (response.data.success) {

      setReports(response.data.reports || []);

    } else {

      throw new Error(
        response.data.message || "Unable to fetch medical reports."
      );

    }

  }, []);


  // =====================================================
  // INITIAL PAGE LOAD
  // =====================================================

  const loadPage = useCallback(async () => {

    try {

      setLoading(true);
      setError("");

      const patientInfo = await fetchPatient();

      await fetchReports(patientInfo.patientId);

    } catch (err) {

      console.error(
        "Medical Reports Loading Error:",
        err.response?.data || err
      );

      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to load medical reports."
      );

    } finally {

      setLoading(false);

    }

  }, [fetchPatient, fetchReports]);


  useEffect(() => {

    loadPage();

  }, [loadPage]);


  // =====================================================
  // FILE SELECTION
  // =====================================================

  const handleFileChange = (event) => {

    const selectedFile = event.target.files?.[0];

    if (!selectedFile) return;

    setError("");
    setSuccess("");

    const allowedTypes = [
      "application/pdf",
      "image/jpeg",
      "image/png"
    ];

    if (!allowedTypes.includes(selectedFile.type)) {

      setError("Only PDF, JPG and PNG files are allowed.");

      setFile(null);
      setFileInputKey(previous => previous + 1);

      return;

    }

    if (selectedFile.size > 5 * 1024 * 1024) {

      setError("File size must be less than 5 MB.");

      setFile(null);
      setFileInputKey(previous => previous + 1);

      return;

    }

    setFile(selectedFile);

  };


  // =====================================================
  // UPLOAD MEDICAL REPORT
  // =====================================================

  const handleUpload = async () => {

    setError("");
    setSuccess("");

    if (!patient || !patient.patientId) {

      setError("Patient information is missing. Please log in again.");

      return;

    }

    if (!reportName.trim() || !reportType || !file) {

      setError("Please enter the report name, report type and select a file.");

      return;

    }

    try {

      setUploading(true);

      const formData = new FormData();

      formData.append("patientId", patient.patientId);
      formData.append("patientName", patient.patientName);

      formData.append("reportName", reportName.trim());
      formData.append("reportType", reportType);

      formData.append("report", file);


      // Debug information

      console.log("Uploading Medical Report");

      console.log("Patient ID:", patient.patientId);
      console.log("Patient Name:", patient.patientName);

      console.log("Report Name:", reportName);
      console.log("Report Type:", reportType);

      console.log("Selected File:", file.name);


      const token = localStorage.getItem("token");

      const response = await axios.post(
        `${API}/medical-reports/upload`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );


      if (response.data.success) {

        setSuccess("Medical report uploaded successfully.");

        setReportName("");
        setReportType("");
        setFile(null);

        setFileInputKey(previous => previous + 1);

        await fetchReports(patient.patientId);

      } else {

        setError(
          response.data.message || "Medical report upload failed."
        );

      }

    } catch (err) {

      console.error(
        "Medical Report Upload Error:",
        err.response?.data || err
      );

      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to upload medical report."
      );

    } finally {

      setUploading(false);

    }

  };


  // =====================================================
  // VIEW MEDICAL REPORT
  // =====================================================

  const handleView = async (report) => {

    try {

      setActionLoading(`${report.reportId}-view`);
      setError("");

      const response = await axios.get(
        `${API}/medical-reports/view/${report.reportId}`,
        {
          responseType: "blob"
        }
      );

      const blob = new Blob(
        [response.data],
        {
          type: response.headers["content-type"] ||
            "application/octet-stream"
        }
      );

      const fileURL = window.URL.createObjectURL(blob);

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

      setError(
        err.response?.data?.message ||
        "Unable to open medical report."
      );

    } finally {

      setActionLoading(null);

    }

  };


  // =====================================================
  // DOWNLOAD MEDICAL REPORT
  // =====================================================

  const handleDownload = async (report) => {

    try {

      setActionLoading(`${report.reportId}-download`);
      setError("");

      const response = await axios.get(
        `${API}/medical-reports/download/${report.reportId}`,
        {
          responseType: "blob"
        }
      );

      const url = window.URL.createObjectURL(
        new Blob([response.data])
      );

      const link = document.createElement("a");

      link.href = url;

      link.download = report.fileName || "medical-report";

      document.body.appendChild(link);

      link.click();

      document.body.removeChild(link);

      window.URL.revokeObjectURL(url);

    } catch (err) {

      console.error("Download Report Error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to download medical report."
      );

    } finally {

      setActionLoading(null);

    }

  };


  // =====================================================
  // DELETE MEDICAL REPORT
  // =====================================================

  const handleDelete = async () => {

    if (!selectedReport) return;

    try {

      setActionLoading("delete");
      setError("");

      const response = await axios.delete(
        `${API}/medical-reports/delete/${selectedReport.reportId}`
      );

      if (response.data.success) {

        setSuccess("Medical report deleted successfully.");

        setReports(previous =>
          previous.filter(
            item => item.reportId !== selectedReport.reportId
          )
        );

      }

    } catch (err) {

      console.error("Delete Report Error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to delete medical report."
      );

    } finally {

      setActionLoading(null);

      setDeleteDialog(false);

      setSelectedReport(null);

    }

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

        <CircularProgress size={55} />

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

        <Paper
          elevation={0}
          sx={{
            p: 4,
            borderRadius: 4,
            background:
              "linear-gradient(135deg, #1976D2 0%, #42A5F5 100%)",
            color: "white"
          }}
        >

          <Stack
            direction="row"
            alignItems="center"
            spacing={2}
          >

            <MedicalInformationIcon sx={{ fontSize: 45 }} />

            <Box>

              <Typography
                variant="h4"
                fontWeight="bold"
              >
                Medical Reports
              </Typography>

              <Typography mt={1}>
                Upload and manage your medical records securely.
              </Typography>

            </Box>

          </Stack>

        </Paper>


        {/* PATIENT INFORMATION */}

        {patient && (

          <Paper
            elevation={0}
            sx={{
              p: 3,
              mt: 3,
              borderRadius: 3,
              border: "1px solid #E5EAF0"
            }}
          >

            <Typography
              variant="h6"
              fontWeight="bold"
              mb={2}
            >
              Patient Information
            </Typography>

            <Grid container spacing={2}>

              <Grid item xs={12} sm={4}>

                <Typography color="text.secondary" fontSize={13}>
                  Patient Name
                </Typography>

                <Typography fontWeight="bold">
                  {patient.patientName}
                </Typography>

              </Grid>

              <Grid item xs={12} sm={4}>

                <Typography color="text.secondary" fontSize={13}>
                  Patient ID
                </Typography>

                <Typography fontWeight="bold">
                  {patient.patientId}
                </Typography>

              </Grid>

              <Grid item xs={12} sm={4}>

                <Typography color="text.secondary" fontSize={13}>
                  Email
                </Typography>

                <Typography fontWeight="bold">
                  {patient.email || "N/A"}
                </Typography>

              </Grid>

            </Grid>

          </Paper>

        )}


        {/* ALERTS */}

        {error && (

          <Alert
            severity="error"
            sx={{ mt: 3 }}
            onClose={() => setError("")}
          >

            {error}

          </Alert>

        )}

        {success && (

          <Alert
            severity="success"
            sx={{ mt: 3 }}
            onClose={() => setSuccess("")}
          >

            {success}

          </Alert>

        )}


        {/* UPLOAD SECTION */}

        <Paper
          elevation={0}
          sx={{
            p: 3,
            mt: 4,
            borderRadius: 4,
            border: "1px solid #E5EAF0"
          }}
        >

          <Typography
            variant="h6"
            fontWeight="bold"
            mb={3}
          >
            Upload Medical Report
          </Typography>


          <Grid container spacing={3}>

            <Grid item xs={12} md={4}>

              <TextField
                fullWidth
                label="Report Name"
                placeholder="Example: Blood Test Report"
                value={reportName}
                onChange={e => setReportName(e.target.value)}
              />

            </Grid>


            <Grid item xs={12} md={4}>

              <TextField
                select
                fullWidth
                label="Report Type"
                value={reportType}
                onChange={e => setReportType(e.target.value)}
              >

                <MenuItem value="Blood Test">
                  Blood Test
                </MenuItem>

                <MenuItem value="X-Ray">
                  X-Ray
                </MenuItem>

                <MenuItem value="MRI">
                  MRI
                </MenuItem>

                <MenuItem value="CT Scan">
                  CT Scan
                </MenuItem>

                <MenuItem value="ECG">
                  ECG
                </MenuItem>

                <MenuItem value="Prescription">
                  Prescription
                </MenuItem>

                <MenuItem value="Other">
                  Other
                </MenuItem>

              </TextField>

            </Grid>


            <Grid item xs={12} md={4}>

              <Button
                component="label"
                variant="outlined"
                fullWidth
                startIcon={<CloudUploadIcon />}
                sx={{
                  height: 56,
                  borderRadius: 2
                }}
              >

                {file ? file.name : "Choose Report File"}

                <input
                  key={fileInputKey}
                  type="file"
                  hidden
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={handleFileChange}
                />

              </Button>

            </Grid>


            <Grid item xs={12}>

              <Button
                variant="contained"
                startIcon={
                  uploading
                    ? <CircularProgress size={20} color="inherit" />
                    : <CloudUploadIcon />
                }
                disabled={uploading || !patient}
                onClick={handleUpload}
                sx={{
                  px: 4,
                  py: 1.3,
                  borderRadius: 2
                }}
              >

                {uploading ? "Uploading..." : "Upload Report"}

              </Button>

            </Grid>

          </Grid>


          <Typography
            variant="caption"
            color="text.secondary"
            mt={2}
            display="block"
          >
            Supported formats: PDF, JPG and PNG. Maximum size: 5 MB.
          </Typography>

        </Paper>


        {/* REPORT HISTORY */}

        <Box mt={5}>

          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            mb={2}
          >

            <Typography
              variant="h5"
              fontWeight="bold"
            >
              My Medical Reports
            </Typography>

            <Button
              variant="outlined"
              startIcon={<RefreshIcon />}
              onClick={loadPage}
            >
              Refresh
            </Button>

          </Stack>


          <TableContainer
            component={Paper}
            elevation={0}
            sx={{
              borderRadius: 4,
              border: "1px solid #E5EAF0",
              overflowX: "auto"
            }}
          >

            <Table sx={{ minWidth: 750 }}>

              <TableHead>

                <TableRow sx={{ bgcolor: "#F0F5FA" }}>

                  <TableCell>
                    <b>Report</b>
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
                      sx={{ py: 5 }}
                    >

                      <Typography color="text.secondary">
                        No medical reports uploaded yet.
                      </Typography>

                    </TableCell>

                  </TableRow>

                ) : (

                  reports.map(report => (

                    <TableRow
                      key={report.reportId || report._id}
                      hover
                    >

                      <TableCell>

                        <Stack
                          direction="row"
                          alignItems="center"
                          spacing={1}
                        >

                          {report.fileName?.toLowerCase().endsWith(".pdf")
                            ? <PictureAsPdfIcon color="error" />
                            : <ImageIcon color="primary" />
                          }

                          <Typography fontWeight="medium">
                            {report.reportName}
                          </Typography>

                        </Stack>

                      </TableCell>


                      <TableCell>

                        <Chip
                          label={report.reportType}
                          size="small"
                          color="primary"
                          variant="outlined"
                        />

                      </TableCell>


                      <TableCell>
                        {report.fileName}
                      </TableCell>


                      <TableCell>

                        {report.uploadDate
                          ? new Date(report.uploadDate).toLocaleDateString("en-IN")
                          : "N/A"
                        }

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

                          <IconButton
                            color="primary"
                            disabled={actionLoading !== null}
                            onClick={() => handleView(report)}
                            title="View Report"
                          >

                            <VisibilityIcon />

                          </IconButton>


                          <IconButton
                            color="success"
                            disabled={actionLoading !== null}
                            onClick={() => handleDownload(report)}
                            title="Download Report"
                          >

                            <DownloadIcon />

                          </IconButton>


                          <IconButton
                            color="error"
                            disabled={actionLoading !== null}
                            onClick={() => {
                              setSelectedReport(report);
                              setDeleteDialog(true);
                            }}
                            title="Delete Report"
                          >

                            <DeleteIcon />

                          </IconButton>

                        </Stack>

                      </TableCell>

                    </TableRow>

                  ))

                )}

              </TableBody>

            </Table>

          </TableContainer>

        </Box>


        {/* DELETE CONFIRMATION */}

        <Dialog
          open={deleteDialog}
          onClose={() => setDeleteDialog(false)}
        >

          <DialogTitle>
            Delete Medical Report?
          </DialogTitle>

          <DialogContent>

            Are you sure you want to delete this medical report?

          </DialogContent>

          <DialogActions>

            <Button
              onClick={() => setDeleteDialog(false)}
            >
              Cancel
            </Button>

            <Button
              color="error"
              variant="contained"
              disabled={actionLoading === "delete"}
              onClick={handleDelete}
            >
              Delete
            </Button>

          </DialogActions>

        </Dialog>

      </Box>

    </Box>

  );

}