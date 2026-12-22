import { useEffect, useState } from "react";
import axios from "axios";

import {
  Box,
  Paper,
  Typography,
  Grid,
  TextField,
  Button,
  CircularProgress,
  Alert,
  Chip,
  MenuItem,
  Divider,
  IconButton
} from "@mui/material";

import MedicalServicesIcon from "@mui/icons-material/MedicalServices";
import PersonIcon from "@mui/icons-material/Person";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import SaveIcon from "@mui/icons-material/Save";

const API = "http://localhost:5000";

export default function DoctorConsultation() {

  const [appointments, setAppointments] = useState([]);

  const [selectedAppointment, setSelectedAppointment] = useState(null);

  const [diagnosis, setDiagnosis] = useState("");
  const [symptoms, setSymptoms] = useState("");
  const [consultationNotes, setConsultationNotes] = useState("");
  const [followUpDate, setFollowUpDate] = useState("");
  const [doctorInstructions, setDoctorInstructions] = useState("");

  const [prescription, setPrescription] = useState([
    {
      medicineName: "",
      dosage: "",
      frequency: "",
      duration: "",
      instructions: ""
    }
  ]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");


  // =====================================================
  // FETCH DOCTOR APPOINTMENTS
  // =====================================================

  useEffect(() => {

    const fetchAppointments = async () => {

      try {

        const response = await axios.get(
          `${API}/doctor/dashboard/stats`
        );

        if (response.data.success) {

          const data = response.data.appointments || [];

          const availableAppointments = data.filter(
            appointment =>
              appointment.status === "Confirmed" ||
              appointment.status === "Pending"
          );

          setAppointments(availableAppointments);

        }

      } catch (err) {

        console.error("Appointment Error:", err);

        setError(
          err.response?.data?.message ||
          "Unable to load appointments."
        );

      } finally {

        setLoading(false);

      }

    };

    fetchAppointments();

  }, []);


  // =====================================================
  // SELECT APPOINTMENT
  // =====================================================

  const handleAppointmentChange = (event) => {

    const appointment = appointments.find(
      item => item._id === event.target.value
    );

    setSelectedAppointment(appointment || null);

    setDiagnosis("");
    setSymptoms("");
    setConsultationNotes("");
    setFollowUpDate("");
    setDoctorInstructions("");

    setPrescription([
      {
        medicineName: "",
        dosage: "",
        frequency: "",
        duration: "",
        instructions: ""
      }
    ]);

    setError("");
    setSuccess("");

  };


  // =====================================================
  // ADD PRESCRIPTION
  // =====================================================

  const addPrescription = () => {

    setPrescription([
      ...prescription,
      {
        medicineName: "",
        dosage: "",
        frequency: "",
        duration: "",
        instructions: ""
      }
    ]);

  };


  // =====================================================
  // UPDATE PRESCRIPTION
  // =====================================================

  const updatePrescription = (index, field, value) => {

    const updated = [...prescription];

    updated[index][field] = value;

    setPrescription(updated);

  };


  // =====================================================
  // REMOVE PRESCRIPTION
  // =====================================================

  const removePrescription = (index) => {

    setPrescription(
      prescription.filter((_, i) => i !== index)
    );

  };


  // =====================================================
  // SUBMIT CONSULTATION
  // =====================================================

  const handleSubmit = async (event) => {

    event.preventDefault();

    setError("");
    setSuccess("");

    if (!selectedAppointment) {

      setError("Please select an appointment.");

      return;

    }

    if (!diagnosis.trim()) {

      setError("Please enter the diagnosis.");

      return;

    }

    if (!consultationNotes.trim()) {

      setError("Please enter consultation notes.");

      return;

    }

    const validPrescription = prescription.filter(
      item => item.medicineName.trim()
    );

    const incompletePrescription = validPrescription.some(
      item =>
        !item.dosage.trim() ||
        !item.frequency.trim() ||
        !item.duration.trim()
    );

    if (incompletePrescription) {

      setError(
        "Please complete dosage, frequency and duration for each medicine."
      );

      return;

    }

    try {

      setSubmitting(true);

      const payload = {

        appointmentId: selectedAppointment._id,

        diagnosis,

        symptoms,

        consultationNotes,

        prescription: validPrescription,

        followUpDate: followUpDate || null,

        doctorInstructions

      };

      const response = await axios.post(
        `${API}/consultations`,
        payload
      );

      if (response.data.success) {

        setSuccess(
          "Consultation submitted successfully."
        );

        setAppointments(previous =>
          previous.filter(
            item => item._id !== selectedAppointment._id
          )
        );

        setSelectedAppointment(null);

        setDiagnosis("");
        setSymptoms("");
        setConsultationNotes("");
        setFollowUpDate("");
        setDoctorInstructions("");

        setPrescription([
          {
            medicineName: "",
            dosage: "",
            frequency: "",
            duration: "",
            instructions: ""
          }
        ]);

      }

    } catch (err) {

      console.error("Consultation Submission Error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to submit consultation."
      );

    } finally {

      setSubmitting(false);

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

            <MedicalServicesIcon sx={{ fontSize: 45 }} />

            <Box>

              <Typography
                variant="h4"
                fontWeight="bold"
              >
                Doctor Consultation
              </Typography>

              <Typography mt={1}>
                Review appointments and record clinical consultations.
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


        {/* APPOINTMENT SELECTION */}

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
            mb={2}
          >
            Select Patient Appointment
          </Typography>

          <TextField
            select
            fullWidth
            label="Choose Appointment"
            value={selectedAppointment?._id || ""}
            onChange={handleAppointmentChange}
          >

            {appointments.map(appointment => (

              <MenuItem
                key={appointment._id}
                value={appointment._id}
              >

                {appointment.patientName} -{" "}
                {appointment.patientId} -{" "}
                {appointment.appointmentDate}

              </MenuItem>

            ))}

          </TextField>

          {appointments.length === 0 && (

            <Alert
              severity="info"
              sx={{ mt: 2 }}
            >
              No pending or confirmed appointments available.
            </Alert>

          )}

        </Paper>


        {/* PATIENT DETAILS */}

        {selectedAppointment && (

          <>

            <Paper
              elevation={0}
              sx={{
                p: 3,
                mt: 3,
                borderRadius: 4,
                border: "1px solid #E5EAF0"
              }}
            >

              <Box
                display="flex"
                alignItems="center"
                gap={1}
                mb={3}
              >

                <PersonIcon color="primary" />

                <Typography
                  variant="h6"
                  fontWeight="bold"
                >
                  Patient Information
                </Typography>

              </Box>

              <Grid container spacing={3}>

                <Grid item xs={12} sm={6} md={4}>

                  <Typography color="text.secondary">
                    Patient Name
                  </Typography>

                  <Typography fontWeight="bold">
                    {selectedAppointment.patientName}
                  </Typography>

                </Grid>

                <Grid item xs={12} sm={6} md={4}>

                  <Typography color="text.secondary">
                    Patient ID
                  </Typography>

                  <Typography fontWeight="bold">
                    {selectedAppointment.patientId}
                  </Typography>

                </Grid>

                <Grid item xs={12} sm={6} md={4}>

                  <Typography color="text.secondary">
                    Appointment Date
                  </Typography>

                  <Typography fontWeight="bold">
                    {selectedAppointment.appointmentDate}
                  </Typography>

                </Grid>

                <Grid item xs={12} sm={6} md={4}>

                  <Typography color="text.secondary">
                    Appointment Time
                  </Typography>

                  <Typography fontWeight="bold">
                    {selectedAppointment.appointmentTime}
                  </Typography>

                </Grid>

                <Grid item xs={12} sm={6} md={4}>

                  <Typography color="text.secondary">
                    Hospital
                  </Typography>

                  <Typography fontWeight="bold">
                    {selectedAppointment.hospital?.name || "N/A"}
                  </Typography>

                </Grid>

                <Grid item xs={12} sm={6} md={4}>

                  <Typography color="text.secondary">
                    Appointment Status
                  </Typography>

                  <Chip
                    label={selectedAppointment.status}
                    color={
                      selectedAppointment.status === "Confirmed"
                        ? "success"
                        : "warning"
                    }
                    size="small"
                  />

                </Grid>

                <Grid item xs={12}>

                  <Typography color="text.secondary">
                    Reported Disease / Reason
                  </Typography>

                  <Typography fontWeight="bold">
                    {selectedAppointment.disease || "General Consultation"}
                  </Typography>

                </Grid>

              </Grid>

            </Paper>


            {/* CONSULTATION FORM */}

            <Paper
              elevation={0}
              sx={{
                p: 3,
                mt: 3,
                borderRadius: 4,
                border: "1px solid #E5EAF0"
              }}
            >

              <Typography
                variant="h6"
                fontWeight="bold"
                mb={3}
              >
                Clinical Consultation
              </Typography>

              <form onSubmit={handleSubmit}>

                <Grid container spacing={3}>

                  <Grid item xs={12}>

                    <TextField
                      fullWidth
                      label="Doctor Diagnosis"
                      placeholder="Enter your clinical diagnosis"
                      value={diagnosis}
                      onChange={e => setDiagnosis(e.target.value)}
                      required
                    />

                  </Grid>


                  <Grid item xs={12}>

                    <TextField
                      fullWidth
                      multiline
                      rows={3}
                      label="Patient Symptoms"
                      placeholder="Record symptoms discussed during consultation"
                      value={symptoms}
                      onChange={e => setSymptoms(e.target.value)}
                    />

                  </Grid>


                  <Grid item xs={12}>

                    <TextField
                      fullWidth
                      multiline
                      rows={4}
                      label="Consultation Notes"
                      placeholder="Enter clinical observations and consultation details"
                      value={consultationNotes}
                      onChange={e => setConsultationNotes(e.target.value)}
                      required
                    />

                  </Grid>


                  <Grid item xs={12}>

                    <Divider />

                    <Box
                      display="flex"
                      justifyContent="space-between"
                      alignItems="center"
                      mt={3}
                      mb={2}
                    >

                      <Typography
                        variant="h6"
                        fontWeight="bold"
                      >
                        Prescription Details
                      </Typography>

                      <Button
                        variant="outlined"
                        startIcon={<AddIcon />}
                        onClick={addPrescription}
                      >
                        Add Medicine
                      </Button>

                    </Box>

                  </Grid>


                  {prescription.map((medicine, index) => (

                    <Grid
                      item
                      xs={12}
                      key={index}
                    >

                      <Paper
                        variant="outlined"
                        sx={{
                          p: 2,
                          borderRadius: 3
                        }}
                      >

                        <Box
                          display="flex"
                          justifyContent="space-between"
                          alignItems="center"
                          mb={2}
                        >

                          <Typography fontWeight="bold">
                            Medicine {index + 1}
                          </Typography>

                          <IconButton
                            color="error"
                            onClick={() => removePrescription(index)}
                            disabled={prescription.length === 1}
                          >

                            <DeleteIcon />

                          </IconButton>

                        </Box>

                        <Grid container spacing={2}>

                          <Grid item xs={12} sm={6}>

                            <TextField
                              fullWidth
                              label="Medicine Name"
                              value={medicine.medicineName}
                              onChange={e =>
                                updatePrescription(
                                  index,
                                  "medicineName",
                                  e.target.value
                                )
                              }
                            />

                          </Grid>

                          <Grid item xs={12} sm={6}>

                            <TextField
                              fullWidth
                              label="Dosage"
                              placeholder="As prescribed by doctor"
                              value={medicine.dosage}
                              onChange={e =>
                                updatePrescription(
                                  index,
                                  "dosage",
                                  e.target.value
                                )
                              }
                            />

                          </Grid>

                          <Grid item xs={12} sm={6}>

                            <TextField
                              fullWidth
                              label="Frequency"
                              placeholder="As prescribed by doctor"
                              value={medicine.frequency}
                              onChange={e =>
                                updatePrescription(
                                  index,
                                  "frequency",
                                  e.target.value
                                )
                              }
                            />

                          </Grid>

                          <Grid item xs={12} sm={6}>

                            <TextField
                              fullWidth
                              label="Duration"
                              placeholder="As prescribed by doctor"
                              value={medicine.duration}
                              onChange={e =>
                                updatePrescription(
                                  index,
                                  "duration",
                                  e.target.value
                                )
                              }
                            />

                          </Grid>

                          <Grid item xs={12}>

                            <TextField
                              fullWidth
                              multiline
                              rows={2}
                              label="Medicine Instructions"
                              value={medicine.instructions}
                              onChange={e =>
                                updatePrescription(
                                  index,
                                  "instructions",
                                  e.target.value
                                )
                              }
                            />

                          </Grid>

                        </Grid>

                      </Paper>

                    </Grid>

                  ))}


                  {/* FOLLOW UP */}

                  <Grid item xs={12}>

                    <Divider />

                    <Typography
                      variant="h6"
                      fontWeight="bold"
                      mt={3}
                      mb={2}
                    >
                      Follow-up Details
                    </Typography>

                  </Grid>


                  <Grid item xs={12} sm={6}>

                    <TextField
                      fullWidth
                      type="date"
                      label="Follow-up Date"
                      InputLabelProps={{
                        shrink: true
                      }}
                      value={followUpDate}
                      onChange={e => setFollowUpDate(e.target.value)}
                    />

                  </Grid>


                  <Grid item xs={12}>

                    <TextField
                      fullWidth
                      multiline
                      rows={3}
                      label="Doctor Instructions"
                      placeholder="Enter additional instructions for the patient"
                      value={doctorInstructions}
                      onChange={e => setDoctorInstructions(e.target.value)}
                    />

                  </Grid>


                  {/* SUBMIT */}

                  <Grid item xs={12}>

                    <Button
                      type="submit"
                      variant="contained"
                      size="large"
                      fullWidth
                      disabled={submitting}
                      startIcon={
                        submitting
                          ? <CircularProgress size={20} color="inherit" />
                          : <SaveIcon />
                      }
                      sx={{
                        py: 1.5,
                        borderRadius: 2,
                        fontWeight: "bold"
                      }}
                    >

                      {submitting
                        ? "Submitting Consultation..."
                        : "Submit Consultation"}

                    </Button>

                  </Grid>

                </Grid>

              </form>

            </Paper>

          </>

        )}

      </Box>

    </Box>

  );

}