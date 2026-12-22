import { useEffect, useState } from "react";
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
  Divider
} from "@mui/material";

import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import ImageIcon from "@mui/icons-material/Image";
import VisibilityIcon from "@mui/icons-material/Visibility";
import DownloadIcon from "@mui/icons-material/Download";
import DeleteIcon from "@mui/icons-material/Delete";
import MedicalInformationIcon from "@mui/icons-material/MedicalInformation";

const API = "http://localhost:5000";

export default function MedicalReports() {

  const [reports, setReports] = useState([]);

  const [patient, setPatient] = useState(null);

  const [reportName, setReportName] = useState("");
  const [reportType, setReportType] = useState("");

  const [file, setFile] = useState(null);

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [deleteDialog, setDeleteDialog] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);


  // =====================================================
  // GET PATIENT DATA
  // =====================================================

  useEffect(() => {

    const storedUser = localStorage.getItem("user");

    if (!storedUser) {

      setError("Please log in to access your medical reports.");
      setLoading(false);
      return;

    }

    try {

      const parsedUser = JSON.parse(storedUser);

      const patientData =
        parsedUser.patient ||
        parsedUser.user ||
        parsedUser;

      const patientId =
        patientData.patientId ||
        patientData.PatientId ||
        patientData._id ||
        patientData.id;

      if (!patientId) {

        setError("Patient ID not found. Please log in again.");
        setLoading(false);
        return;

      }

      const patientInfo = {
        patientId,
        patientName:
          patientData.name ||
          patientData.patientName ||
          ""
      };

      setPatient(patientInfo);

      fetchReports(patientId);

    } catch (err) {

      console.error(err);

      setError("Unable to read patient information.");
      setLoading(false);

    }

  }, []);


  // =====================================================
  // FETCH REPORTS
  // =====================================================

  const fetchReports = async (patientId) => {

    try {

      const response = await axios.get(
        `${API}/medical-reports/patient/${patientId}`
      );

      if (response.data.success) {

        setReports(response.data.reports || []);

      }

    } catch (err) {

      console.error("Fetch Reports Error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load medical reports."
      );

    } finally {

      setLoading(false);

    }

  };


  // =====================================================
  // FILE SELECTION
  // =====================================================

  const handleFileChange = (event) => {

    const selectedFile = event.target.files[0];

    if (!selectedFile) return;

    const allowedTypes = [
      "application/pdf",
      "image/jpeg",
      "image/png"
    ];

    if (!allowedTypes.includes(selectedFile.type)) {

      setError("Only PDF, JPG and PNG files are allowed.");
      setFile(null);
      return;

    }

    if (selectedFile.size > 5 * 1024 * 1024) {

      setError("File size must be less than 5 MB.");
      setFile(null);
      return;

    }

    setFile(selectedFile);
    setError("");

  };


  // =====================================================
  // UPLOAD REPORT
  // =====================================================

  const handleUpload = async () => {

    setError("");
    setSuccess("");

    if (!patient) {

      setError("Patient information is missing.");
      return;

    }
console.log("User:", localStorage.getItem("user"));
console.log("Patient:", localStorage.getItem("patient"));
    if (!reportName.trim() || !reportType || !file) {

      setError("Please enter all report details and select a file.");
      return;

    }

    try {

      setUploading(true);

      const formData = new FormData();

      formData.append("patientId", patient.patientId);
      formData.append("patientName", patient.patientName);
      formData.append("reportName", reportName);
      formData.append("reportType", reportType);
      formData.append("report", file);
console.log("Patient ID:", patientId);
console.log("Patient Name:", patientName);
console.log("Report Name:", reportName);
console.log("Report Type:", reportType);
console.log("Selected File:", file);
      const response = await axios.post(
        `${API}/medical-reports/upload`,
        formData
      );

      if (response.data.success) {

        setSuccess("Medical report uploaded successfully.");

        setReportName("");
        setReportType("");
        setFile(null);

        await fetchReports(patient.patientId);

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


  // =====================================================
  // VIEW REPORT
  // =====================================================

  const handleView = async (reportId) => {

    try {

      const response = await axios.get(
        `${API}/medical-reports/view/${reportId}`,
        {
          responseType: "blob"
        }
      );

      const blob = new Blob([response.data]);

      const fileURL = window.URL.createObjectURL(blob);

      window.open(fileURL, "_blank");

      setTimeout(() => {
        window.URL.revokeObjectURL(fileURL);
      }, 60000);

    } catch (err) {

      console.error(err);

      setError("Unable to open medical report.");

    }

  };


  // =====================================================
  // DOWNLOAD REPORT
  // =====================================================

  const handleDownload = async (report) => {

    try {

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
      link.setAttribute("download", report.fileName);

      document.body.appendChild(link);

      link.click();

      link.remove();

      window.URL.revokeObjectURL(url);

    } catch (err) {

      console.error(err);

      setError("Unable to download medical report.");

    }

  };


  // =====================================================
  // DELETE REPORT
  // =====================================================

  const handleDelete = async () => {

    if (!selectedReport) return;

    try {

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

      console.error(err);

      setError("Unable to delete medical report.");

    } finally {

      setDeleteDialog(false);
      setSelectedReport(null);

    }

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

          <Box
            display="flex"
            alignItems="center"
            gap={2}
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

          </Box>

        </Paper>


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
                disabled={uploading}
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

          <Typography
            variant="h5"
            fontWeight="bold"
            mb={2}
          >
            My Medical Reports

          </Typography>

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
                      key={report._id}
                      hover
                    >

                      <TableCell>

                        <Box
                          display="flex"
                          alignItems="center"
                          gap={1}
                        >

                          {report.fileName?.toLowerCase().endsWith(".pdf")
                            ? <PictureAsPdfIcon color="error" />
                            : <ImageIcon color="primary" />
                          }

                          <Typography fontWeight="medium">
                            {report.reportName}
                          </Typography>

                        </Box>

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
                          ? new Date(report.uploadDate).toLocaleDateString()
                          : "N/A"}
                      </TableCell>

                      <TableCell>
                        {report.fileSize
                          ? `${(report.fileSize / 1024).toFixed(1)} KB`
                          : "N/A"}
                      </TableCell>

                      <TableCell align="center">

                        <IconButton
                          color="primary"
                          onClick={() => handleView(report.reportId)}
                          title="View Report"
                        >

                          <VisibilityIcon />

                        </IconButton>

                        <IconButton
                          color="success"
                          onClick={() => handleDownload(report)}
                          title="Download Report"
                        >

                          <DownloadIcon />

                        </IconButton>

                        <IconButton
                          color="error"
                          onClick={() => {
                            setSelectedReport(report);
                            setDeleteDialog(true);
                          }}
                          title="Delete Report"
                        >

                          <DeleteIcon />

                        </IconButton>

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