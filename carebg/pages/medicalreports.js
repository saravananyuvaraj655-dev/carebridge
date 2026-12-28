import { useEffect, useState, useCallback } from "react";
import axios from "axios";

import {
  Box, Paper, Typography, Button, Grid, TextField,
  MenuItem, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Chip, CircularProgress, Alert,
  IconButton, Dialog, DialogTitle, DialogContent,
  DialogActions, Stack, Divider
} from "@mui/material";

import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import ImageIcon from "@mui/icons-material/Image";
import VisibilityIcon from "@mui/icons-material/Visibility";
import DownloadIcon from "@mui/icons-material/Download";
import DeleteIcon from "@mui/icons-material/Delete";
import MedicalInformationIcon from "@mui/icons-material/MedicalInformation";
import RefreshIcon from "@mui/icons-material/Refresh";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";

const API = "http://localhost:5000";
const BIOBERT_API = "http://localhost:8001";

export default function MedicalReports() {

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

  // AI ANALYSIS STATES

  const [aiLoadingReportId, setAiLoadingReportId] = useState(null);
  const [analysisOpen, setAnalysisOpen] = useState(false);
  const [analysisData, setAnalysisData] = useState(null);
  const [analysisReportName, setAnalysisReportName] = useState("");

  // GET PATIENT PROFILE

  const fetchPatient = useCallback(async () => {

    const token = localStorage.getItem("token");

    if (!token) {
      throw new Error("Please log in to access medical reports.");
    }

    const response = await axios.get(
      `${API}/patient/profile`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    const data = response.data.patient;

    if (!data) {
      throw new Error("Patient information not found.");
    }

    const patientInfo = {
      patientId: data.patientId || data.PatientId,
      patientName: data.name || data.patientName || "",
      email: data.email || "",
      phone: data.phone || ""
    };

    if (!patientInfo.patientId || !patientInfo.patientName) {
      throw new Error("Patient details are incomplete.");
    }

    setPatient(patientInfo);

    return patientInfo;

  }, []);

  // FETCH REPORTS

  const fetchReports = useCallback(async (patientId) => {

    if (!patientId) return;

    const response = await axios.get(
      `${API}/medical-reports/patient/${encodeURIComponent(patientId)}`
    );

    if (response.data.success) {
      setReports(response.data.reports || []);
    } else {
      throw new Error(response.data.message || "Unable to fetch reports.");
    }

  }, []);

  // LOAD PAGE

  const loadPage = useCallback(async () => {

    try {

      setLoading(true);
      setError("");

      const patientInfo = await fetchPatient();

      await fetchReports(patientInfo.patientId);

    } catch (err) {

      console.error("Medical Reports Error:", err);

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

  // FILE SELECTION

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
      setFileInputKey(prev => prev + 1);

      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {

      setError("File size must be less than 5 MB.");
      setFile(null);
      setFileInputKey(prev => prev + 1);

      return;
    }

    setFile(selectedFile);

  };

  // UPLOAD REPORT

  const handleUpload = async () => {

    setError("");
    setSuccess("");

    if (!patient?.patientId) {
      setError("Patient information is missing.");
      return;
    }

    if (!reportName.trim() || !reportType || !file) {
      setError("Enter report name, report type and select a file.");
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
        setFileInputKey(prev => prev + 1);

        await fetchReports(patient.patientId);

      } else {

        setError(response.data.message || "Upload failed.");

      }

    } catch (err) {

      console.error("Upload Error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to upload medical report."
      );

    } finally {

      setUploading(false);

    }

  };

    // VIEW REPORT

  const handleView = async (report) => {

    try {

      setActionLoading(`${report.reportId}-view`);
      setError("");

      const response = await axios.get(
        `${API}/medical-reports/view/${encodeURIComponent(report.reportId)}`,
        { responseType: "blob" }
      );

      const blob = new Blob(
        [response.data],
        {
          type: response.headers["content-type"] ||
            "application/octet-stream"
        }
      );

      const fileURL = window.URL.createObjectURL(blob);
      const newWindow = window.open(fileURL, "_blank");

      if (!newWindow) {
        window.URL.revokeObjectURL(fileURL);
        setError("Please allow pop-ups to view this report.");
        return;
      }

      setTimeout(() => {
        window.URL.revokeObjectURL(fileURL);
      }, 60000);

    } catch (err) {

      console.error("View Error:", err);
      setError("Unable to open medical report.");

    } finally {

      setActionLoading(null);

    }

  };

  // DOWNLOAD REPORT

  const handleDownload = async (report) => {

    try {

      setActionLoading(`${report.reportId}-download`);
      setError("");

      const response = await axios.get(
        `${API}/medical-reports/download/${encodeURIComponent(report.reportId)}`,
        { responseType: "blob" }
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

      console.error("Download Error:", err);
      setError("Unable to download medical report.");

    } finally {

      setActionLoading(null);

    }

  };

  // =====================================================
  // AI MEDICAL REPORT ANALYSIS
  // =====================================================

  const handleAnalyzeReport = async (report) => {

    try {

      setError("");
      setSuccess("");

      setAiLoadingReportId(report.reportId);

      // STEP 1: FETCH STORED REPORT FROM NODE BACKEND

      const fileResponse = await axios.get(
        `${API}/medical-reports/view/${encodeURIComponent(report.reportId)}`,
        {
          responseType: "blob",
          timeout: 60000
        }
      );

      const reportBlob = new Blob(
        [fileResponse.data],
        {
          type: fileResponse.headers["content-type"] ||
            "application/octet-stream"
        }
      );

      // STEP 2: PREPARE FORM DATA

      const formData = new FormData();

      formData.append(
        "report",
        reportBlob,
        report.fileName || "medical-report.pdf"
      );

      // STEP 3: SEND TO BIOBERT FLASK API

      const aiResponse = await axios.post(
        `${BIOBERT_API}/analyzeReport`,
        formData,
        {
          timeout: 180000
        }
      );

      if (
        !aiResponse.data?.success ||
        !aiResponse.data?.analysis
      ) {
        throw new Error(
          aiResponse.data?.message ||
          "Medical report analysis failed."
        );
      }

      // STEP 4: STORE ANALYSIS

      setAnalysisReportName(
        report.reportName || report.fileName
      );

      setAnalysisData(aiResponse.data.analysis);

      // STEP 5: OPEN DIALOG

      setAnalysisOpen(true);

    } catch (err) {

      console.error(
        "AI Analysis Error:",
        err.response?.data || err
      );

      setError(
        err.response?.data?.message ||
        (
          err.code === "ECONNABORTED"
            ? "Analysis timed out. Please try again."
            : err.message === "Network Error"
              ? "Cannot connect to BioBERT. Check Flask port 8001."
              : err.message
        ) ||
        "Unable to analyze medical report."
      );

    } finally {

      setAiLoadingReportId(null);

    }

  };

  // LAB STATUS COLOR

  const getLabStatusColor = (status) => {

    if (status === "Within Reference Range") {
      return "success";
    }

    if (
      status === "Below Reference Range" ||
      status === "Above Reference Range"
    ) {
      return "warning";
    }

    return "default";

  };

  // DELETE REPORT

  const handleDelete = async () => {

    if (!selectedReport) return;

    try {

      setActionLoading("delete");
      setError("");

      const response = await axios.delete(
        `${API}/medical-reports/delete/${encodeURIComponent(selectedReport.reportId)}`
      );

      if (response.data.success) {

        setSuccess("Medical report deleted successfully.");

        setReports(prev =>
          prev.filter(
            item => item.reportId !== selectedReport.reportId
          )
        );

      }

    } catch (err) {

      console.error("Delete Error:", err);
      setError("Unable to delete medical report.");

    } finally {

      setActionLoading(null);
      setDeleteDialog(false);
      setSelectedReport(null);

    }

  };

  // FORMAT FILE SIZE

  const formatFileSize = (size) => {

    if (!size) return "N/A";

    if (size < 1024 * 1024) {
      return `${(size / 1024).toFixed(2)} KB`;
    }

    return `${(size / (1024 * 1024)).toFixed(2)} MB`;

  };

  // LOADING SCREEN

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

    return (

    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "#F5F8FC",
        p: { xs: 2, md: 4 }
      }}
    >

      <Box sx={{ maxWidth: 1200, mx: "auto" }}>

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

          <Stack direction="row" alignItems="center" spacing={2}>

            <MedicalInformationIcon sx={{ fontSize: 45 }} />

            <Box>

              <Typography variant="h4" fontWeight="bold">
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

            <Typography variant="h6" fontWeight="bold" mb={2}>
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

          <Typography variant="h6" fontWeight="bold" mb={3}>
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

                <MenuItem value="Blood Test">Blood Test</MenuItem>
                <MenuItem value="X-Ray">X-Ray</MenuItem>
                <MenuItem value="MRI">MRI</MenuItem>
                <MenuItem value="CT Scan">CT Scan</MenuItem>
                <MenuItem value="ECG">ECG</MenuItem>
                <MenuItem value="Prescription">Prescription</MenuItem>
                <MenuItem value="Other">Other</MenuItem>

              </TextField>

            </Grid>

            <Grid item xs={12} md={4}>

              <Button
                component="label"
                variant="outlined"
                fullWidth
                startIcon={<CloudUploadIcon />}
                sx={{ height: 56, borderRadius: 2 }}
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
                sx={{ px: 4, py: 1.3, borderRadius: 2 }}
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

            <Typography variant="h5" fontWeight="bold">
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

            <Table sx={{ minWidth: 850 }}>

              <TableHead>

                <TableRow sx={{ bgcolor: "#F0F5FA" }}>
                  <TableCell><b>Report</b></TableCell>
                  <TableCell><b>Report Type</b></TableCell>
                  <TableCell><b>File Name</b></TableCell>
                  <TableCell><b>Upload Date</b></TableCell>
                  <TableCell><b>File Size</b></TableCell>
                  <TableCell align="center"><b>Actions</b></TableCell>
                </TableRow>

              </TableHead>

              <TableBody>

                {reports.length === 0 ? (

                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 5 }}>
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

                        <Stack direction="row" alignItems="center" spacing={1}>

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

                      <TableCell>{report.fileName}</TableCell>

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
                          spacing={0.5}
                        >

                          {/* AI ANALYZE */}

                          <IconButton
                            color="secondary"
                            disabled={
                              actionLoading !== null ||
                              aiLoadingReportId !== null
                            }
                            onClick={() => handleAnalyzeReport(report)}
                            title="Analyze with AI"
                          >

                            {aiLoadingReportId === report.reportId
                              ? <CircularProgress size={18} />
                              : <AutoAwesomeIcon />
                            }

                          </IconButton>

                          {/* VIEW */}

                          <IconButton
                            color="primary"
                            disabled={
                              actionLoading !== null ||
                              aiLoadingReportId !== null
                            }
                            onClick={() => handleView(report)}
                            title="View Report"
                          >
                            <VisibilityIcon />
                          </IconButton>

                          {/* DOWNLOAD */}

                          <IconButton
                            color="success"
                            disabled={
                              actionLoading !== null ||
                              aiLoadingReportId !== null
                            }
                            onClick={() => handleDownload(report)}
                            title="Download Report"
                          >
                            <DownloadIcon />
                          </IconButton>

                          {/* DELETE */}

                          <IconButton
                            color="error"
                            disabled={
                              actionLoading !== null ||
                              aiLoadingReportId !== null
                            }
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
                {/* AI ANALYSIS DIALOG */}

        <Dialog
          open={analysisOpen}
          onClose={() => setAnalysisOpen(false)}
          fullWidth
          maxWidth="lg"
          scroll="paper"
        >

          <DialogTitle>

            <Stack direction="row" alignItems="center" spacing={1}>

              <AutoAwesomeIcon color="secondary" />

              <Box>

                <Typography variant="h6" fontWeight="bold">
                  AI Medical Report Analysis
                </Typography>

                <Typography variant="body2" color="text.secondary">
                  {analysisReportName}
                </Typography>

              </Box>

            </Stack>

          </DialogTitle>

          <DialogContent dividers>

            {analysisData && (

              <Stack spacing={3}>

                <Alert severity="info">
                  This is AI-assisted report extraction and preliminary
                  reference-range comparison. It is not a medical diagnosis.
                  A qualified healthcare professional must review the results.
                </Alert>

                {/* PATIENT INFORMATION */}

                <Box>

                  <Typography variant="h6" fontWeight="bold" mb={2}>
                    Patient Information
                  </Typography>

                  <Grid container spacing={2}>

                    {[
                      ["Patient ID", analysisData.patientInfo?.patientId],
                      ["Age", analysisData.patientInfo?.age],
                      ["Gender", analysisData.patientInfo?.gender],
                      ["Report Date", analysisData.patientInfo?.reportDate]
                    ].map(([label, value]) => (

                      <Grid item xs={12} sm={6} md={3} key={label}>

                        <Paper
                          variant="outlined"
                          sx={{ p: 2, borderRadius: 2 }}
                        >

                          <Typography variant="caption" color="text.secondary">
                            {label}
                          </Typography>

                          <Typography fontWeight="bold">
                            {value || "Not detected"}
                          </Typography>

                        </Paper>

                      </Grid>

                    ))}

                  </Grid>

                </Box>

                <Divider />

                {/* MEDICAL FINDINGS SUMMARY */}

                {analysisData.medicalSummary && (

                  <Box>

                    <Typography variant="h6" fontWeight="bold" mb={2}>
                      AI Medical Findings Summary
                    </Typography>

                    <Grid container spacing={2} mb={3}>

                      <Grid item xs={6} md={3}>
                        <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                          <Typography variant="caption" color="text.secondary">
                            Total Results
                          </Typography>
                          <Typography variant="h5" fontWeight="bold">
                            {analysisData.medicalSummary.totalResults ?? 0}
                          </Typography>
                        </Paper>
                      </Grid>

                      <Grid item xs={6} md={3}>
                        <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                          <Typography variant="caption" color="text.secondary">
                            Outside Reference Range
                          </Typography>
                          <Typography variant="h5" fontWeight="bold" color="warning.main">
                            {analysisData.medicalSummary.abnormalCount ?? 0}
                          </Typography>
                        </Paper>
                      </Grid>

                      <Grid item xs={6} md={3}>
                        <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                          <Typography variant="caption" color="text.secondary">
                            Within Reference Range
                          </Typography>
                          <Typography variant="h5" fontWeight="bold" color="success.main">
                            {analysisData.medicalSummary.normalCount ?? 0}
                          </Typography>
                        </Paper>
                      </Grid>

                      <Grid item xs={6} md={3}>
                        <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                          <Typography variant="caption" color="text.secondary">
                            Range Unavailable
                          </Typography>
                          <Typography variant="h5" fontWeight="bold">
                            {analysisData.medicalSummary.unavailableCount ?? 0}
                          </Typography>
                        </Paper>
                      </Grid>

                    </Grid>

                    {/* CATEGORY SUMMARY */}

                    <Stack spacing={2}>

                      {(analysisData.medicalSummary.categories || []).map(
                        (category, index) => (

                          <Paper
                            key={`${category.category}-${index}`}
                            variant="outlined"
                            sx={{ p: 2.5, borderRadius: 2 }}
                          >

                            <Stack
                              direction="row"
                              justifyContent="space-between"
                              alignItems="center"
                              mb={1}
                            >

                              <Typography fontWeight="bold">
                                {category.category}
                              </Typography>

                              <Chip
                                size="small"
                                label={`${category.abnormalCount} outside range`}
                                color={
                                  category.abnormalCount > 0
                                    ? "warning"
                                    : "success"
                                }
                                variant="outlined"
                              />

                            </Stack>

                            <Typography
                              variant="body2"
                              color="text.secondary"
                              mb={2}
                            >
                              {category.description}
                            </Typography>

                            {(category.findings || []).length > 0 && (

                              <Box>

                                <Typography fontWeight="bold" variant="body2" mb={1}>
                                  Values requiring review
                                </Typography>

                                {category.findings.map((item, i) => (

                                  <Stack
                                    key={`${item.testName}-${i}`}
                                    direction="row"
                                    justifyContent="space-between"
                                    alignItems="center"
                                    sx={{
                                      py: 1,
                                      borderBottom: "1px solid #EEEEEE"
                                    }}
                                  >

                                    <Typography variant="body2">
                                      {item.testName}
                                    </Typography>

                                    <Stack direction="row" spacing={1} alignItems="center">

                                      <Typography variant="body2" fontWeight="bold">
                                        {item.value} {item.unit}
                                      </Typography>

                                      <Chip
                                        size="small"
                                        color="warning"
                                        label={item.status}
                                      />

                                    </Stack>

                                  </Stack>

                                ))}

                              </Box>

                            )}

                          </Paper>

                        )
                      )}

                    </Stack>

                    <Alert severity="info" sx={{ mt: 2 }}>
                      This summary groups extracted laboratory values for
                      clinician review. It does not establish a diagnosis.
                    </Alert>

                  </Box>

                )}

                <Divider />

                {/* LABORATORY RESULTS */}

                <Box>

                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="center"
                    mb={2}
                  >

                    <Typography variant="h6" fontWeight="bold">
                      Laboratory Results
                    </Typography>

                    <Chip
                      label={`${analysisData.labResultCount ?? analysisData.labResults?.length ?? 0} results extracted`}
                      color="primary"
                      variant="outlined"
                    />

                  </Stack>

                  <TableContainer component={Paper} variant="outlined">

                    <Table size="small">

                      <TableHead>

                        <TableRow sx={{ bgcolor: "#F0F5FA" }}>
                          <TableCell><b>Test Name</b></TableCell>
                          <TableCell><b>Result</b></TableCell>
                          <TableCell><b>Reference Range</b></TableCell>
                          <TableCell><b>Comparison</b></TableCell>
                        </TableRow>

                      </TableHead>

                      <TableBody>

                        {(analysisData.labResults || []).length === 0 ? (

                          <TableRow>
                            <TableCell colSpan={4} align="center">
                              No laboratory values detected.
                            </TableCell>
                          </TableRow>

                        ) : (

                          analysisData.labResults.map((item, index) => (

                            <TableRow key={`${item.testName}-${index}`} hover>

                              <TableCell>{item.testName}</TableCell>

                              <TableCell>
                                <b>{item.value}</b> {item.unit}
                              </TableCell>

                              <TableCell>

                                {item.referenceRange
                                  ? `${item.referenceRange.minimum}–${item.referenceRange.maximum} ${item.referenceRange.unit || ""}`
                                  : "Not available"
                                }

                              </TableCell>

                              <TableCell>

                                <Chip
                                  size="small"
                                  label={item.status || "Not interpreted"}
                                  color={getLabStatusColor(item.status)}
                                  variant="outlined"
                                />

                              </TableCell>

                            </TableRow>

                          ))

                        )}

                      </TableBody>

                    </Table>

                  </TableContainer>

                  <Typography
                    variant="caption"
                    color="text.secondary"
                    display="block"
                    mt={1}
                  >
                    Laboratory reference intervals vary by laboratory,
                    age, sex and clinical context. Check the original report.
                  </Typography>

                </Box>

                <Divider />

                {/* BIOBERT ENTITIES */}

                <Box>

                  <Typography variant="h6" fontWeight="bold" mb={2}>
                    BioBERT Extracted Entities
                  </Typography>

                  {(analysisData.medicalEntities || []).length === 0 ? (

                    <Typography color="text.secondary">
                      No relevant entities detected.
                    </Typography>

                  ) : (

                    <Stack direction="row" flexWrap="wrap" gap={1}>

                      {analysisData.medicalEntities.map((entity, index) => (

                        <Chip
                          key={`${entity.text}-${index}`}
                          label={`${entity.text} (${entity.label})`}
                          size="small"
                          variant="outlined"
                        />

                      ))}

                    </Stack>

                  )}

                  <Typography
                    variant="caption"
                    color="text.secondary"
                    display="block"
                    mt={1}
                  >
                    Extracted entities may contain irrelevant or fragmented
                    terms. They are model outputs, not confirmed findings.
                  </Typography>

                </Box>

                {/* DISCLAIMER */}

                <Alert severity="warning">
                  {analysisData.disclaimer ||
                    "AI extraction may contain errors. Verify all values against the original report and obtain clinician review."}
                </Alert>

              </Stack>

            )}

          </DialogContent>

          <DialogActions sx={{ p: 2 }}>

            <Button
              variant="contained"
              onClick={() => setAnalysisOpen(false)}
            >
              Close
            </Button>

          </DialogActions>

        </Dialog>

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

            <Button onClick={() => setDeleteDialog(false)}>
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