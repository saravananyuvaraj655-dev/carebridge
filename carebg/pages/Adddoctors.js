import React, { useState } from "react";
import axios from "axios";
import { useRouter } from "next/router";

import {
  Box,
  Typography,
  Card,
  CardContent,
  TextField,
  Button,
  MenuItem,
  Alert,
  Snackbar,
  InputAdornment,
  Avatar,
  Divider,
  IconButton,
  Chip
} from "@mui/material";

import {
  MedicalServices,
  Person,
  Email,
  Lock,
  Phone,
  Work,
  LocalHospital,
  School,
  ArrowBack,
  Save,
  Dashboard,
  CheckCircle,
  PersonAdd
} from "@mui/icons-material";

export default function AddDoctor() {

  const router = useRouter();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    specialization: "",
    qualification: "",
    experience: "",
    hospital: "",
    status: "Available"
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [severity, setSeverity] = useState("success");
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [createdDoctor, setCreatedDoctor] = useState(null);

  // Handle input changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // Create doctor
  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setCreatedDoctor(null);

    try {

      const response = await axios.post(
        "http://localhost:5000/admin/doctors",
        formData
      );

      if (response.data.success) {

        setMessage(response.data.message);
        setSeverity("success");
        setCreatedDoctor(response.data.doctor);
        setOpenSnackbar(true);

        setFormData({
          name: "",
          email: "",
          password: "",
          phone: "",
          specialization: "",
          qualification: "",
          experience: "",
          hospital: "",
          status: "Available"
        });
      }

    } catch (error) {

      setMessage(
        error.response?.data?.message ||
        "Unable to create doctor"
      );

      setSeverity("error");
      setOpenSnackbar(true);

    } finally {
      setLoading(false);
    }
  };

  // Common input styling
  const inputStyle = {
    "& .MuiOutlinedInput-root": {
      borderRadius: "10px",
      backgroundColor: "#FFFFFF",
      minHeight: 52
    },
    "& .MuiInputLabel-root": {
      fontSize: 14
    }
  };

  // Field wrapper
  const field = (content, span = 6) => (
    <Box
      sx={{
        gridColumn: {
          xs: "span 12",
          sm: `span ${span}`
        },
        minWidth: 0
      }}
    >
      {content}
    </Box>
  );

  return (

    <Box
      sx={{
        minHeight: "100vh",
        background: "#F5F7FB",
        p: { xs: 2, md: 4 }
      }}
    >

      <Box sx={{ maxWidth: 1450, mx: "auto" }}>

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

            <IconButton
              onClick={() => router.push("/admin/dashboard")}
              sx={{
                background: "#E2E8F0",
                borderRadius: 2,
                "&:hover": {
                  background: "#CBD5E1"
                }
              }}
            >
              <ArrowBack />
            </IconButton>

            <Box>
              <Typography
                fontSize={{ xs: 21, md: 26 }}
                fontWeight={800}
                color="#0F172A"
              >
                Doctor Management
              </Typography>

              <Typography fontSize={13} color="#64748B">
                Admin / Add Doctor
              </Typography>
            </Box>

          </Box>

          <Button
            variant="outlined"
            startIcon={<Dashboard />}
            onClick={() => router.push("/admin/dashboard")}
            sx={{
              borderRadius: 2,
              textTransform: "none",
              fontWeight: 600
            }}
          >
            Dashboard
          </Button>

        </Box>


        {/* MAIN TWO COLUMN LAYOUT */}

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              lg: "minmax(0, 2fr) minmax(280px, 0.85fr)"
            },
            gap: 3,
            alignItems: "start"
          }}
        >

          {/* LEFT - DOCTOR FORM */}

          <Card
            elevation={0}
            sx={{
              border: "1px solid #E2E8F0",
              borderRadius: 3,
              width: "100%"
            }}
          >

            <CardContent
              sx={{
                p: { xs: 2.5, md: 4 },
                "&:last-child": {
                  pb: 4
                }
              }}
            >

              {/* FORM TITLE */}

              <Box display="flex" alignItems="center" gap={2} mb={3}>

                <Avatar
                  sx={{
                    width: 55,
                    height: 55,
                    bgcolor: "#DBEAFE",
                    color: "#2563EB"
                  }}
                >
                  <MedicalServices fontSize="large" />
                </Avatar>

                <Box>
                  <Typography fontSize={21} fontWeight={800}>
                    Add New Doctor
                  </Typography>

                  <Typography fontSize={13} color="#64748B">
                    Create a doctor profile and login credentials.
                  </Typography>
                </Box>

              </Box>

              <Divider sx={{ mb: 3 }} />


              <form onSubmit={handleSubmit}>

                {/* PERSONAL INFORMATION */}

                <Typography
                  fontSize={15}
                  fontWeight={800}
                  color="#1E293B"
                  mb={2}
                >
                  Personal Information
                </Typography>

                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: "repeat(12, minmax(0, 1fr))",
                    gap: 2,
                    mb: 3
                  }}
                >

                  {field(
                    <TextField
                      fullWidth
                      required
                      label="Doctor Name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Enter full name"
                      sx={inputStyle}
                      autoComplete="off"
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <Person color="action" />
                          </InputAdornment>
                        )
                      }}
                    />
                  )}

                  {field(
                    <TextField
                      fullWidth
                      required
                      type="email"
                      label="Email Address"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="doctor@example.com"
                      sx={inputStyle}
                      autoComplete="off"
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <Email color="action" />
                          </InputAdornment>
                        )
                      }}
                    />
                  )}

                  {field(
                    <TextField
                      fullWidth
                      required
                      label="Phone Number"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="Enter phone number"
                      sx={inputStyle}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <Phone color="action" />
                          </InputAdornment>
                        )
                      }}
                    />
                  )}

                  {field(
                    <TextField
                      fullWidth
                      required
                      label="Qualification"
                      name="qualification"
                      value={formData.qualification}
                      onChange={handleChange}
                      placeholder="MBBS, MD, MS"
                      sx={inputStyle}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <School color="action" />
                          </InputAdornment>
                        )
                      }}
                    />
                  )}

                </Box>


                {/* PROFESSIONAL INFORMATION */}

                <Typography
                  fontSize={15}
                  fontWeight={800}
                  color="#1E293B"
                  mb={2}
                >
                  Professional Information
                </Typography>

                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: "repeat(12, minmax(0, 1fr))",
                    gap: 2,
                    mb: 3
                  }}
                >

                  {field(
                    <TextField
                      select
                      fullWidth
                      required
                      label="Specialization"
                      name="specialization"
                      value={formData.specialization}
                      onChange={handleChange}
                      sx={inputStyle}
                    >
                      {[
                        "General Physician",
                        "Cardiologist",
                        "Dermatologist",
                        "Neurologist",
                        "Orthopedic",
                        "Pediatrician",
                        "Gynecologist",
                        "ENT Specialist",
                        "Psychiatrist",
                        "Ophthalmologist",
                        "Pulmonologist",
                        "Other"
                      ].map((item) => (
                        <MenuItem key={item} value={item}>
                          {item}
                        </MenuItem>
                      ))}
                    </TextField>
                  )}

                  {field(
                    <TextField
                      fullWidth
                      required
                      type="number"
                      label="Experience (Years)"
                      name="experience"
                      value={formData.experience}
                      onChange={handleChange}
                      inputProps={{ min: 0 }}
                      sx={inputStyle}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <Work color="action" />
                          </InputAdornment>
                        )
                      }}
                    />
                  )}

                  {field(
                    <TextField
                      fullWidth
                      required
                      label="Hospital Name"
                      name="hospital"
                      value={formData.hospital}
                      onChange={handleChange}
                      placeholder="Enter hospital name"
                      sx={inputStyle}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <LocalHospital color="action" />
                          </InputAdornment>
                        )
                      }}
                    />,
                    8
                  )}

                  {field(
                    <TextField
                      select
                      fullWidth
                      label="Doctor Status"
                      name="status"
                      value={formData.status}
                      onChange={handleChange}
                      sx={inputStyle}
                    >
                      <MenuItem value="Available">
                        Available
                      </MenuItem>

                      <MenuItem value="Unavailable">
                        Unavailable
                      </MenuItem>
                    </TextField>,
                    4
                  )}

                </Box>


                {/* LOGIN CREDENTIALS */}

                <Typography
                  fontSize={15}
                  fontWeight={800}
                  color="#1E293B"
                  mb={2}
                >
                  Doctor Login Credentials
                </Typography>

                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: "repeat(12, minmax(0, 1fr))",
                    gap: 2
                  }}
                >

                  {field(
                    <TextField
                      fullWidth
                      required
                      type="password"
                      label="Initial Password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Create doctor password"
                      sx={inputStyle}
                      autoComplete="new-password"
                      inputProps={{ minLength: 8 }}
                      helperText="Use at least 8 characters."
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <Lock color="action" />
                          </InputAdornment>
                        )
                      }}
                    />,
                    12
                  )}

                </Box>


                {/* SUBMIT BUTTON */}

                <Box
                  display="flex"
                  justifyContent="flex-end"
                  mt={3}
                >

                  <Button
                    type="submit"
                    variant="contained"
                    disabled={loading}
                    startIcon={<Save />}
                    sx={{
                      minWidth: 190,
                      py: 1.5,
                      px: 3,
                      borderRadius: 2,
                      background: "#2563EB",
                      fontWeight: 700,
                      textTransform: "none",
                      "&:hover": {
                        background: "#1D4ED8"
                      }
                    }}
                  >
                    {loading ? "Creating..." : "Create Doctor"}
                  </Button>

                </Box>

              </form>

            </CardContent>

          </Card>


          {/* RIGHT - INFORMATION PANEL */}

          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 3
            }}
          >

            <Card
              elevation={0}
              sx={{
                border: "1px solid #DBEAFE",
                borderRadius: 3,
                background: "#EFF6FF"
              }}
            >

              <CardContent sx={{ p: 3 }}>

                <Avatar
                  sx={{
                    width: 48,
                    height: 48,
                    bgcolor: "#2563EB",
                    mb: 2
                  }}
                >
                  <PersonAdd />
                </Avatar>

                <Typography fontSize={18} fontWeight={800}>
                  Doctor Account Creation
                </Typography>

                <Typography
                  fontSize={13}
                  color="#475569"
                  lineHeight={1.8}
                  mt={1}
                >
                  Admin can create doctor profiles and provide
                  login credentials. Each doctor receives a
                  unique Doctor ID.
                </Typography>

                <Divider sx={{ my: 2.5 }} />

                <Typography fontSize={14} fontWeight={800}>
                  Account Creation Process
                </Typography>

                {[
                  "Enter doctor details",
                  "Generate unique Doctor ID",
                  "Save doctor information",
                  "Create login credentials",
                  "Doctor accesses dashboard"
                ].map((item, index) => (

                  <Box
                    key={index}
                    display="flex"
                    alignItems="center"
                    gap={1.5}
                    mt={2}
                  >

                    <Avatar
                      sx={{
                        width: 29,
                        height: 29,
                        fontSize: 12,
                        fontWeight: 700,
                        bgcolor: "#2563EB"
                      }}
                    >
                      {index + 1}
                    </Avatar>

                    <Typography
                      fontSize={12}
                      fontWeight={600}
                      color="#334155"
                    >
                      {item}
                    </Typography>

                  </Box>

                ))}

              </CardContent>

            </Card>


            {/* SUCCESS CARD */}

            {createdDoctor && (

              <Card
                elevation={0}
                sx={{
                  border: "1px solid #BBF7D0",
                  borderRadius: 3,
                  background: "#F0FDF4"
                }}
              >

                <CardContent sx={{ p: 3 }}>

                  <Box display="flex" gap={1} alignItems="center" mb={2}>
                    <CheckCircle color="success" />

                    <Typography fontWeight={800} color="#15803D">
                      Doctor Created!
                    </Typography>
                  </Box>

                  <Typography fontSize={13} mb={1}>
                    Doctor ID
                  </Typography>

                  <Chip
                    label={createdDoctor.doctorId}
                    color="success"
                    sx={{ fontWeight: 700, mb: 2 }}
                  />

                  <Typography fontSize={13}>
                    <b>Name:</b> {createdDoctor.name}
                  </Typography>

                  <Typography fontSize={13} mt={1}>
                    <b>Email:</b> {createdDoctor.email}
                  </Typography>

                  <Typography fontSize={13} mt={1}>
                    <b>Status:</b> {createdDoctor.status}
                  </Typography>

                </CardContent>

              </Card>

            )}

          </Box>

        </Box>


        {/* FOOTER */}

        <Box textAlign="center" mt={4} pb={2}>
          <Typography fontSize={12} color="#94A3B8">
            © 2026 CareBridge. Admin Management Portal.
          </Typography>
        </Box>

      </Box>


      {/* SNACKBAR */}

      <Snackbar
        open={openSnackbar}
        autoHideDuration={4000}
        onClose={() => setOpenSnackbar(false)}
        anchorOrigin={{
          vertical: "top",
          horizontal: "right"
        }}
      >

        <Alert
          severity={severity}
          onClose={() => setOpenSnackbar(false)}
          variant="filled"
        >
          {message}
        </Alert>

      </Snackbar>

    </Box>

  );
}