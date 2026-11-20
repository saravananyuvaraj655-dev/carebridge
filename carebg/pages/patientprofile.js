import { useEffect, useState } from "react";
import axios from "axios";
import { useRouter } from "next/router";

import {
  Box,
  Card,
  Typography,
  TextField,
  Button,
  Avatar,
  Chip,
  CircularProgress,
  Divider,
  Alert,
  Snackbar,
  MenuItem,
} from "@mui/material";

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

  // FETCH PROFILE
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
      setNotification({
        open: true,
        message:
          error.response?.data?.message ||
          "Unable to load profile",
        severity: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  // HANDLE INPUT
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // SAVE PROFILE
  const handleSave = async () => {
    if (!formData.name?.trim()) {
      setNotification({
        open: true,
        message: "Name is required",
        severity: "error",
      });
      return;
    }

    if (
      formData.age !== "" &&
      (Number(formData.age) < 0 ||
        Number(formData.age) > 120)
    ) {
      setNotification({
        open: true,
        message: "Enter a valid age",
        severity: "error",
      });
      return;
    }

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
        const updatedPatient = res.data.patient;

        setPatient(updatedPatient);
        setFormData(updatedPatient);

        localStorage.setItem(
          "patient",
          JSON.stringify(updatedPatient)
        );

        localStorage.setItem(
          "user",
          JSON.stringify(updatedPatient)
        );

        setEditing(false);

        setNotification({
          open: true,
          message: "Profile updated successfully",
          severity: "success",
        });
      }
    } catch (error) {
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

  // CANCEL EDIT
  const handleCancel = () => {
    setFormData(patient);
    setEditing(false);
  };

  // LOADING
  if (loading) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <CircularProgress size={45} />
      </Box>
    );
  }

  // PROFILE NOT FOUND
  if (!patient) {
    return (
      <Box sx={{ p: 4 }}>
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

  // FIELD STYLE
  const fieldStyle = {
    "& .MuiOutlinedInput-root": {
      borderRadius: 2,
      backgroundColor: editing ? "#FFFFFF" : "#F5F8FC",
    },

    "& .MuiInputLabel-root": {
      fontWeight: 500,
    },
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background: "#F3F6FB",
        py: { xs: 3, md: 5 },
        px: { xs: 2, md: 4 },
      }}
    >
      <Box
        sx={{
          maxWidth: "1350px",
          mx: "auto",
        }}
      >

        {/* HEADER */}

        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: { xs: "flex-start", md: "center" },
            flexDirection: { xs: "column", md: "row" },
            gap: 2,
            mb: 4,
          }}
        >
          <Box>
            <Button
              variant="outlined"
              onClick={() => router.push("/patientdash")}
              sx={{
                mb: 2,
                borderRadius: 2,
                textTransform: "none",
                fontWeight: 600,
              }}
            >
              Back to Dashboard
            </Button>

            <Typography
              variant="h4"
              fontWeight={700}
              color="#173B72"
            >
              My Profile
            </Typography>

            <Typography
              color="text.secondary"
              sx={{ mt: 0.7 }}
            >
              Manage your personal and health information
            </Typography>
          </Box>

          <Box>
            {!editing ? (
              <Button
                variant="contained"
                onClick={() => setEditing(true)}
                sx={{
                  px: 4,
                  py: 1.3,
                  borderRadius: 2,
                  background: "#1976D2",
                  fontWeight: 600,
                  textTransform: "none",
                  boxShadow: "none",
                  "&:hover": {
                    background: "#125DB0",
                    boxShadow: "0 5px 15px rgba(25,118,210,0.2)",
                  },
                }}
              >
                Edit Profile
              </Button>
            ) : (
              <Box display="flex" gap={1.5}>
                <Button
                  variant="outlined"
                  color="inherit"
                  onClick={handleCancel}
                  sx={{
                    borderRadius: 2,
                    px: 3,
                    textTransform: "none",
                  }}
                >
                  Cancel
                </Button>

                <Button
                  variant="contained"
                  onClick={handleSave}
                  disabled={saving}
                  sx={{
                    borderRadius: 2,
                    px: 3,
                    textTransform: "none",
                  }}
                >
                  {saving ? (
                    <CircularProgress
                      size={22}
                      color="inherit"
                    />
                  ) : (
                    "Save Changes"
                  )}
                </Button>
              </Box>
            )}
          </Box>
        </Box>

        {/* MAIN GRID */}

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              md: "320px minmax(0, 1fr)",
            },
            gap: 3,
            alignItems: "start",
          }}
        >

          {/* LEFT PROFILE CARD */}

          <Card
            sx={{
              borderRadius: 4,
              p: 3.5,
              boxShadow: "0 5px 25px rgba(30,60,100,0.06)",
              border: "1px solid #E9EFF7",
              textAlign: "center",
            }}
          >
            <Avatar
              sx={{
                width: 105,
                height: 105,
                mx: "auto",
                mb: 2,
                background: "linear-gradient(135deg,#1976D2,#42A5F5)",
                fontSize: 40,
                fontWeight: 600,
              }}
            >
              {patient.name?.charAt(0)?.toUpperCase()}
            </Avatar>

            <Typography
              variant="h5"
              fontWeight={700}
              color="#173B72"
            >
              {patient.name}
            </Typography>

            <Typography
              color="text.secondary"
              sx={{
                mt: 1,
                wordBreak: "break-word",
                fontSize: 14,
              }}
            >
              {patient.email}
            </Typography>

            <Chip
              label="Patient"
              sx={{
                mt: 2,
                background: "#E6F5ED",
                color: "#23844C",
                fontWeight: 600,
                px: 1,
              }}
            />

            <Divider sx={{ my: 3 }} />

            <Box textAlign="left">

              <Typography
                color="text.secondary"
                fontSize={13}
                mb={0.5}
              >
                Patient ID
              </Typography>

              <Typography
                fontWeight={600}
                color="#173B72"
                mb={2.5}
              >
                {patient.patientId}
              </Typography>

              <Typography
                color="text.secondary"
                fontSize={13}
                mb={0.5}
              >
                Email Address
              </Typography>

              <Typography
                fontWeight={600}
                sx={{
                  mb: 2.5,
                  overflowWrap: "anywhere",
                }}
              >
                {patient.email}
              </Typography>

              <Typography
                color="text.secondary"
                fontSize={13}
                mb={0.5}
              >
                Phone Number
              </Typography>

              <Typography fontWeight={600}>
                {patient.phone || "Not provided"}
              </Typography>

            </Box>

            <Divider sx={{ my: 3 }} />

            <Box
              sx={{
                background: "#F1F6FD",
                borderRadius: 3,
                p: 2,
              }}
            >
              <Typography
                color="text.secondary"
                fontSize={13}
              >
                Account Type
              </Typography>

              <Typography
                fontWeight={700}
                color="#1976D2"
                mt={0.5}
              >
                Registered Patient
              </Typography>
            </Box>
          </Card>

          {/* RIGHT CONTENT */}

          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 3,
              minWidth: 0,
            }}
          >

            {/* PERSONAL INFORMATION */}

            <Card
              sx={{
                borderRadius: 4,
                p: { xs: 2.5, md: 3.5 },
                boxShadow: "0 5px 25px rgba(30,60,100,0.06)",
                border: "1px solid #E9EFF7",
              }}
            >
              <Typography
                variant="h6"
                fontWeight={700}
                color="#173B72"
              >
                Personal Information
              </Typography>

              <Typography
                color="text.secondary"
                fontSize={13}
                mt={0.5}
                mb={3}
              >
                Your basic personal details
              </Typography>

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    sm: "repeat(2, minmax(0, 1fr))",
                  },
                  gap: 2.5,
                }}
              >

                <TextField
                  fullWidth
                  label="Full Name"
                  name="name"
                  value={formData.name || ""}
                  onChange={handleChange}
                  disabled={!editing}
                  sx={fieldStyle}
                />

                <TextField
                  fullWidth
                  label="Email Address"
                  value={patient.email || ""}
                  disabled
                  sx={fieldStyle}
                />

                <TextField
                  fullWidth
                  label="Phone Number"
                  name="phone"
                  type="tel"
                  value={formData.phone ?? ""}
                  onChange={handleChange}
                  disabled={!editing}
                  sx={fieldStyle}
                />

                <TextField
                  fullWidth
                  label="Age"
                  name="age"
                  type="number"
                  value={formData.age ?? ""}
                  onChange={handleChange}
                  disabled={!editing}
                  sx={fieldStyle}
                  inputProps={{
                    min: 0,
                    max: 120,
                  }}
                />

                <TextField
                  select
                  fullWidth
                  label="Gender"
                  name="gender"
                  value={formData.gender || ""}
                  onChange={handleChange}
                  disabled={!editing}
                  sx={fieldStyle}
                >
                  <MenuItem value="Male">Male</MenuItem>
                  <MenuItem value="Female">Female</MenuItem>
                  <MenuItem value="Other">Other</MenuItem>
                </TextField>

                <TextField
                  select
                  fullWidth
                  label="Blood Group"
                  name="bloodGroup"
                  value={formData.bloodGroup || ""}
                  onChange={handleChange}
                  disabled={!editing}
                  sx={fieldStyle}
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

                <Box
                  sx={{
                    gridColumn: "1 / -1",
                  }}
                >
                  <TextField
                    fullWidth
                    multiline
                    rows={4}
                    label="Medical History"
                    name="medicalHistory"
                    value={formData.medicalHistory || ""}
                    onChange={handleChange}
                    disabled={!editing}
                    placeholder="Enter your medical history, allergies, previous diseases, etc."
                    sx={fieldStyle}
                  />
                </Box>
              </Box>
            </Card>

            {/* HEALTH INFORMATION */}

            <Card
              sx={{
                borderRadius: 4,
                p: { xs: 2.5, md: 3.5 },
                boxShadow: "0 5px 25px rgba(30,60,100,0.06)",
                border: "1px solid #E9EFF7",
              }}
            >
              <Typography
                variant="h6"
                fontWeight={700}
                color="#173B72"
              >
                Health Information
              </Typography>

              <Typography
                color="text.secondary"
                fontSize={13}
                mt={0.5}
                mb={3}
              >
                Your basic health details
              </Typography>

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    sm: "repeat(2, minmax(0, 1fr))",
                  },
                  gap: 2,
                }}
              >

                <Box
                  sx={{
                    p: 2.5,
                    borderRadius: 3,
                    background: "#FFF2F2",
                    border: "1px solid #FBE1E1",
                  }}
                >
                  <Typography
                    color="text.secondary"
                    fontSize={13}
                  >
                    Blood Group
                  </Typography>

                  <Typography
                    variant="h4"
                    fontWeight={700}
                    color="#D64045"
                    mt={1}
                  >
                    {patient.bloodGroup || "N/A"}
                  </Typography>
                </Box>

                <Box
                  sx={{
                    p: 2.5,
                    borderRadius: 3,
                    background: "#EEF5FF",
                    border: "1px solid #DFEAFE",
                  }}
                >
                  <Typography
                    color="text.secondary"
                    fontSize={13}
                  >
                    Age
                  </Typography>

                  <Typography
                    variant="h4"
                    fontWeight={700}
                    color="#1976D2"
                    mt={1}
                  >
                    {patient.age || "N/A"}
                  </Typography>
                </Box>

              </Box>
            </Card>

          </Box>
        </Box>

        {/* FOOTER */}

        <Typography
          textAlign="center"
          color="text.secondary"
          fontSize={13}
          mt={4}
        >
          CareBridge Healthcare Platform
        </Typography>

      </Box>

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