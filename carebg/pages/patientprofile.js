import { useEffect, useState } from "react";
import axios from "axios";

import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Grid,
  Avatar,
  Chip,
  CircularProgress,
  Divider,
  Alert,
  Snackbar,
  MenuItem,} from "@mui/material";

import {
  Person,
  Edit,
  Save,
  Cancel,
  Email,
  Phone,
  Bloodtype,
  MedicalInformation,
  Badge,
  ArrowBack,
} from "@mui/icons-material";

import { useRouter } from "next/router";

const API = "http://localhost:5000";

export default function PatientProfile() {
  const router = useRouter();

  const [patient, setPatient] = useState(null);
  const [formData, setFormData] = useState({});

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);

  const [notification, setNotification] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  // =====================================
  // FETCH PATIENT PROFILE
  // =====================================

  const fetchProfile = async () => {
    try {
      const res = await axios.get(
        `${API}/patient/profile`
      );

      if (res.data.success) {
        setPatient(res.data.patient);
        setFormData(res.data.patient);
      }
    } catch (error) {
      console.error("Profile Fetch Error:", error);

      setNotification({
        open: true,
        message:
          error.response?.data?.message ||
          "Unable to load patient profile",
        severity: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  // =====================================
  // HANDLE INPUT CHANGES
  // =====================================

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // =====================================
  // UPDATE PATIENT PROFILE
  // =====================================

  const handleSave = async () => {
    try {
      setSaving(true);

      const res = await axios.put(
        `${API}/patient/profile`,
        {
          name: formData.name,
          phone: formData.phone,
          age: formData.age,
          gender: formData.gender,
          bloodGroup: formData.bloodGroup,
          medicalHistory: formData.medicalHistory,
        }
      );

      if (res.data.success) {
        setPatient(res.data.patient);
        setFormData(res.data.patient);

        // Update locally stored patient details
        localStorage.setItem(
          "patient",
          JSON.stringify(res.data.patient)
        );

        localStorage.setItem(
          "user",
          JSON.stringify(res.data.patient)
        );

        setEditing(false);

        setNotification({
          open: true,
          message: "Profile updated successfully!",
          severity: "success",
        });
      }
    } catch (error) {
      console.error("Profile Update Error:", error);

      setNotification({
        open: true,
        message:
          error.response?.data?.message ||
          "Failed to update profile",
        severity: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  // =====================================
  // CANCEL EDITING
  // =====================================

  const handleCancel = () => {
    setFormData(patient);
    setEditing(false);
  };

  if (loading) {
    return (
      <Box
        minHeight="100vh"
        display="flex"
        justifyContent="center"
        alignItems="center"
      >
        <CircularProgress size={55} />
      </Box>
    );
  }

  if (!patient) {
    return (
      <Box p={4}>
        <Alert severity="error">
          Patient profile could not be loaded.
        </Alert>

        <Button
          sx={{ mt: 2 }}
          onClick={() => router.push("/patientdash")}
        >
          Back to Dashboard
        </Button>
      </Box>
    );
  }

  // =====================================
  // REUSABLE FIELD COMPONENT
  // =====================================

  const inputStyle = {
    "& .MuiOutlinedInput-root": {
      borderRadius: 2,
      backgroundColor: editing ? "#FFFFFF" : "#F5F8FC",
    },
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background: "#F4F7FB",
        p: { xs: 2, md: 4 },
      }}
    >
      {/* HEADER */}

      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        flexWrap="wrap"
        gap={2}
        mb={4}
      >
        <Box display="flex" alignItems="center" gap={2}>
          <Button
            variant="outlined"
            startIcon={<ArrowBack />}
            onClick={() => router.push("/patientdash")}
            sx={{ borderRadius: 2 }}
          >
            Dashboard
          </Button>

          <Box>
            <Typography
              variant="h4"
              fontWeight="bold"
              color="#173B72"
            >
              My Profile
            </Typography>

            <Typography color="text.secondary">
              Manage your personal health information
            </Typography>
          </Box>
        </Box>

        {!editing ? (
          <Button
            variant="contained"
            startIcon={<Edit />}
            onClick={() => setEditing(true)}
            sx={{
              borderRadius: 2,
              px: 3,
              py: 1.2,
            }}
          >
            Edit Profile
          </Button>
        ) : (
          <Box display="flex" gap={1}>
            <Button
              variant="outlined"
              color="inherit"
              startIcon={<Cancel />}
              onClick={handleCancel}
            >
              Cancel
            </Button>

            <Button
              variant="contained"
              startIcon={
                saving ? null : <Save />
              }
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? (
                <CircularProgress size={22} color="inherit" />
              ) : (
                "Save Changes"
              )}
            </Button>
          </Box>
        )}
      </Box>

      <Grid container spacing={3}>

        {/* LEFT PROFILE CARD */}

        <Grid item xs={12} md={4}>
          <Card
            sx={{
              borderRadius: 4,
              textAlign: "center",
              boxShadow: "0 5px 20px rgba(0,0,0,0.06)",
              height: "100%",
            }}
          >
            <CardContent sx={{ p: 4 }}>
              <Avatar
                sx={{
                  width: 110,
                  height: 110,
                  mx: "auto",
                  mb: 2,
                  bgcolor: "#1976D2",
                  fontSize: 42,
                }}
              >
                {patient.name?.charAt(0)?.toUpperCase()}
              </Avatar>

              <Typography variant="h5" fontWeight="bold">
                {patient.name}
              </Typography>

              <Typography
                color="text.secondary"
                sx={{ mt: 1 }}
              >
                {patient.email}
              </Typography>

              <Chip
                label="Patient"
                color="success"
                sx={{ mt: 2 }}
              />

              <Divider sx={{ my: 3 }} />

              <Box textAlign="left">
                <Box display="flex" gap={2} mb={3}>
                  <Badge color="primary" />

                  <Box>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                    >
                      Patient ID
                    </Typography>

                    <Typography fontWeight="bold">
                      {patient.patientId}
                    </Typography>
                  </Box>
                </Box>

                <Box display="flex" gap={2} mb={3}>
                  <Email color="primary" />

                  <Box>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                    >
                      Email Address
                    </Typography>

                    <Typography fontWeight="bold">
                      {patient.email}
                    </Typography>
                  </Box>
                </Box>

                <Box display="flex" gap={2}>
                  <Phone color="primary" />

                  <Box>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                    >
                      Phone Number
                    </Typography>

                    <Typography fontWeight="bold">
                      {patient.phone || "Not provided"}
                    </Typography>
                  </Box>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* RIGHT PERSONAL INFORMATION */}

        <Grid item xs={12} md={8}>
          <Card
            sx={{
              borderRadius: 4,
              boxShadow: "0 5px 20px rgba(0,0,0,0.06)",
            }}
          >
            <CardContent sx={{ p: { xs: 2, md: 4 } }}>
              <Box display="flex" alignItems="center" gap={2} mb={3}>
                <Person color="primary" />

                <Typography variant="h5" fontWeight="bold">
                  Personal Information
                </Typography>
              </Box>

              <Grid container spacing={3}>

                {/* NAME */}

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Full Name"
                    name="name"
                    value={formData.name || ""}
                    onChange={handleChange}
                    disabled={!editing}
                    sx={inputStyle}
                  />
                </Grid>

                {/* EMAIL */}

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Email Address"
                    value={patient.email || ""}
                    disabled
                    sx={inputStyle}
                  />
                </Grid>

                {/* PHONE */}

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Phone Number"
                    name="phone"
                    type="tel"
                    value={formData.phone ?? ""}
                    onChange={handleChange}
                    disabled={!editing}
                    sx={inputStyle}
                  />
                </Grid>

                {/* AGE */}

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Age"
                    name="age"
                    type="number"
                    value={formData.age ?? ""}
                    onChange={handleChange}
                    disabled={!editing}
                    sx={inputStyle}
                    inputProps={{ min: 0, max: 120 }}
                  />
                </Grid>

                {/* GENDER */}

                <Grid item xs={12} sm={6}>
                  <TextField
                    select
                    fullWidth
                    label="Gender"
                    name="gender"
                    value={formData.gender || ""}
                    onChange={handleChange}
                    disabled={!editing}
                    sx={inputStyle}
                  >
                    <MenuItem value="Male">Male</MenuItem>
                    <MenuItem value="Female">Female</MenuItem>
                    <MenuItem value="Other">Other</MenuItem>
                  </TextField>
                </Grid>

                {/* BLOOD GROUP */}

                <Grid item xs={12} sm={6}>
                  <TextField
                    select
                    fullWidth
                    label="Blood Group"
                    name="bloodGroup"
                    value={formData.bloodGroup || ""}
                    onChange={handleChange}
                    disabled={!editing}
                    sx={inputStyle}
                  >
                    {[
                      "A+",
                      "A-",
                      "B+",
                      "B-",
                      "O+",
                      "O-",
                      "AB+",
                      "AB-",
                    ].map((group) => (
                      <MenuItem
                        key={group}
                        value={group}
                      >
                        {group}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>

                {/* MEDICAL HISTORY */}

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    multiline
                    rows={4}
                    label="Medical History"
                    name="medicalHistory"
                    value={formData.medicalHistory || ""}
                    onChange={handleChange}
                    disabled={!editing}
                    placeholder="Enter previous diseases, allergies, surgeries, etc."
                    sx={inputStyle}
                  />
                </Grid>

              </Grid>
            </CardContent>
          </Card>

          {/* HEALTH INFORMATION CARD */}

          <Card
            sx={{
              mt: 3,
              borderRadius: 4,
              boxShadow: "0 5px 20px rgba(0,0,0,0.06)",
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Box display="flex" alignItems="center" gap={2}>
                <MedicalInformation color="primary" />

                <Typography variant="h6" fontWeight="bold">
                  Health Information
                </Typography>
              </Box>

              <Grid container spacing={3} mt={1}>
                <Grid item xs={12} sm={6}>
                  <Box
                    sx={{
                      bgcolor: "#FFF0F0",
                      borderRadius: 3,
                      p: 2,
                    }}
                  >
                    <Bloodtype color="error" />

                    <Typography
                      variant="body2"
                      color="text.secondary"
                      mt={1}
                    >
                      Blood Group
                    </Typography>

                    <Typography
                      variant="h5"
                      fontWeight="bold"
                    >
                      {patient.bloodGroup || "Not provided"}
                    </Typography>
                  </Box>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Box
                    sx={{
                      bgcolor: "#EEF5FF",
                      borderRadius: 3,
                      p: 2,
                    }}
                  >
                    <Person color="primary" />

                    <Typography
                      variant="body2"
                      color="text.secondary"
                      mt={1}
                    >
                      Age
                    </Typography>

                    <Typography
                      variant="h5"
                      fontWeight="bold"
                    >
                      {patient.age || "Not provided"}
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* NOTIFICATION */}

      <Snackbar
        open={notification.open}
        autoHideDuration={4000}
        onClose={() =>
          setNotification({
            ...notification,
            open: false,
          })
        }
      >
        <Alert
          severity={notification.severity}
          variant="filled"
          onClose={() =>
            setNotification({
              ...notification,
              open: false,
            })
          }
        >
          {notification.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}