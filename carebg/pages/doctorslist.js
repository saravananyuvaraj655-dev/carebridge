import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { useRouter } from "next/router";

import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  TextField,
  Button,
  MenuItem,
  Avatar,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  InputAdornment,
  Snackbar,
  Alert,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
  Tooltip
} from "@mui/material";

import {
  ArrowBack,
  Search,
  MedicalServices,
  PersonAdd,
  Delete,
  Refresh,
  Email,
  Phone,
  LocalHospital,
  School,
  Work,
  Visibility,
  Groups,
  CheckCircle,
  Cancel,
  Edit
} from "@mui/icons-material";

const API_URL = "http://localhost:5000";

export default function AllDoctors() {
  const router = useRouter();

  // =====================================
  // STATES
  // =====================================

  const [doctors, setDoctors] = useState([]);

  const [search, setSearch] = useState("");
  const [specialization, setSpecialization] = useState("All");
  const [status, setStatus] = useState("All");

  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [updating, setUpdating] = useState(false);

  // Snackbar
  const [message, setMessage] = useState("");
  const [severity, setSeverity] = useState("success");
  const [openSnackbar, setOpenSnackbar] = useState(false);

  // View Doctor
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [openDetails, setOpenDetails] = useState(false);

  // Delete Doctor
  const [deleteDoctor, setDeleteDoctor] = useState(null);
  const [openDelete, setOpenDelete] = useState(false);

  // Edit Doctor
  const [openEdit, setOpenEdit] = useState(false);
  const [editDoctorId, setEditDoctorId] = useState("");

  const [doctorForm, setDoctorForm] = useState({
    name: "",
    email: "",
    phone: "",
    specialization: "",
    qualification: "",
    experience: "",
    hospital: "",
    status: "Available",
    password: ""
  });

  // =====================================
  // SHOW MESSAGE
  // =====================================

  const showMessage = (text, type = "success") => {
    setMessage(text);
    setSeverity(type);
    setOpenSnackbar(true);
  };

  // =====================================
  // FETCH DOCTORS
  // =====================================

  const fetchDoctors = useCallback(async () => {
    try {
      setLoading(true);

      const response = await axios.get(
        `${API_URL}/admin/doctors`
      );

      if (response.data.success) {
        setDoctors(response.data.doctors || []);
      } else {
        showMessage("Unable to load doctors", "error");
      }
    } catch (error) {
      console.error("Fetch Doctors Error:", error);

      showMessage(
        error.response?.data?.message ||
          "Unable to fetch doctors",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDoctors();
  }, [fetchDoctors]);

  // =====================================
  // SEARCH AND FILTER
  // =====================================

  const filteredDoctors = doctors.filter((doctor) => {
    const value = search.trim().toLowerCase();

    const matchesSearch =
      !value ||
      doctor.name?.toLowerCase().includes(value) ||
      doctor.email?.toLowerCase().includes(value) ||
      doctor.doctorId?.toLowerCase().includes(value) ||
      doctor.phone?.toLowerCase().includes(value) ||
      doctor.hospital?.toLowerCase().includes(value);

    const matchesSpecialization =
      specialization === "All" ||
      doctor.specialization === specialization;

    const matchesStatus =
      status === "All" ||
      doctor.status === status;

    return (
      matchesSearch &&
      matchesSpecialization &&
      matchesStatus
    );
  });

  // =====================================
  // DELETE DOCTOR
  // =====================================

  const handleDelete = async () => {
    if (!deleteDoctor) return;

    try {
      setDeleting(true);

      const response = await axios.delete(
        `${API_URL}/admin/doctors/${encodeURIComponent(
          deleteDoctor.doctorId
        )}`
      );

      if (response.data.success) {
        setDoctors((previous) =>
          previous.filter(
            (doctor) =>
              doctor.doctorId !== deleteDoctor.doctorId
          )
        );

        setOpenDelete(false);
        setDeleteDoctor(null);

        showMessage(
          response.data.message ||
            "Doctor deleted successfully"
        );
      }
    } catch (error) {
      console.error("Delete Doctor Error:", error);

      showMessage(
        error.response?.data?.message ||
          "Unable to delete doctor",
        "error"
      );
    } finally {
      setDeleting(false);
    }
  };

  // =====================================
  // OPEN EDIT DOCTOR
  // =====================================

  const handleEdit = (doctor) => {
    setEditDoctorId(doctor.doctorId);

    setDoctorForm({
      name: doctor.name || "",
      email: doctor.email || "",
      phone: doctor.phone || "",
      specialization: doctor.specialization || "",
      qualification: doctor.qualification || "",
      experience: doctor.experience ?? "",
      hospital: doctor.hospital || "",
      status: doctor.status || "Available",
      password: ""
    });

    setOpenEdit(true);
  };

  // =====================================
  // HANDLE EDIT FORM
  // =====================================

  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setDoctorForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // =====================================
  // UPDATE DOCTOR
  // =====================================

  const handleUpdateDoctor = async () => {
    if (
      !doctorForm.name.trim() ||
      !doctorForm.email.trim() ||
      !doctorForm.phone.trim() ||
      !doctorForm.specialization.trim()
    ) {
      showMessage(
        "Please fill all required fields",
        "error"
      );
      return;
    }

    const emailRegex = /^\S+@\S+\.\S+$/;

    if (!emailRegex.test(doctorForm.email.trim())) {
      showMessage(
        "Please enter a valid email address",
        "error"
      );
      return;
    }

    const experienceValue = Number(doctorForm.experience);

    if (
      doctorForm.experience !== "" &&
      (!Number.isFinite(experienceValue) ||
        experienceValue < 0)
    ) {
      showMessage(
        "Please enter valid experience",
        "error"
      );
      return;
    }

    try {
      setUpdating(true);

      const updateData = {
        name: doctorForm.name.trim(),
        email: doctorForm.email.trim(),
        phone: doctorForm.phone.trim(),
        specialization: doctorForm.specialization.trim(),
        qualification: doctorForm.qualification.trim(),
        experience:
          doctorForm.experience === ""
            ? 0
            : experienceValue,
        hospital: doctorForm.hospital.trim(),
        status: doctorForm.status
      };

      // Send password only if a new password is entered
      if (doctorForm.password.trim()) {
        updateData.password =
          doctorForm.password.trim();
      }

      const response = await axios.put(
        `${API_URL}/admin/doctors/${encodeURIComponent(
          editDoctorId
        )}`,
        updateData
      );

      if (response.data.success) {
        const updatedDoctor = response.data.doctor;

        setDoctors((previousDoctors) =>
          previousDoctors.map((doctor) =>
            doctor.doctorId === editDoctorId
              ? {
                  ...doctor,
                  ...updatedDoctor
                }
              : doctor
          )
        );

        setOpenEdit(false);
        setEditDoctorId("");

        showMessage(
          response.data.message ||
            "Doctor updated successfully"
        );
      } else {
        showMessage(
          response.data.message ||
            "Unable to update doctor",
          "error"
        );
      }
    } catch (error) {
      console.error("Update Doctor Error:", error);

      showMessage(
        error.response?.data?.message ||
          "Unable to update doctor",
        "error"
      );
    } finally {
      setUpdating(false);
    }
  };

  // =====================================
  // SUMMARY STATISTICS
  // =====================================

  const totalDoctors = doctors.length;

  const availableDoctors = doctors.filter(
    (doctor) => doctor.status === "Available"
  ).length;

  const unavailableDoctors = doctors.filter(
    (doctor) => doctor.status === "Unavailable"
  ).length;

  const specializations = [
    ...new Set(
      doctors
        .map((doctor) => doctor.specialization)
        .filter(Boolean)
    )
  ];

  const summaryCards = [
    {
      title: "Total Doctors",
      value: totalDoctors,
      subtitle: "Registered medical professionals",
      icon: <Groups />,
      color: "#2563EB",
      bg: "#EFF6FF"
    },
    {
      title: "Available Doctors",
      value: availableDoctors,
      subtitle: "Currently available",
      icon: <CheckCircle />,
      color: "#059669",
      bg: "#ECFDF5"
    },
    {
      title: "Unavailable Doctors",
      value: unavailableDoctors,
      subtitle: "Currently unavailable",
      icon: <Cancel />,
      color: "#EA580C",
      bg: "#FFF7ED"
    }
  ];

  // =====================================
  // MAIN UI
  // =====================================

  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "#F4F7FB",
        py: { xs: 2, md: 4 },
        px: { xs: 2, md: 4 }
      }}
    >
      <Box sx={{ maxWidth: 1500, mx: "auto" }}>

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
          <Box display="flex" alignItems="center" gap={2}>
            <IconButton
              onClick={() =>
                router.push("/admin/dashboard")
              }
              sx={{
                bgcolor: "#FFFFFF",
                border: "1px solid #E2E8F0",
                width: 44,
                height: 44
              }}
            >
              <ArrowBack />
            </IconButton>

            <Box>
              <Typography
                fontSize={{ xs: 21, md: 26 }}
                fontWeight={800}
                color="#172554"
              >
                Doctor Management
              </Typography>

              <Typography
                fontSize={13}
                color="#64748B"
                mt={0.5}
              >
                Admin Dashboard / Doctor Management
              </Typography>
            </Box>
          </Box>

          <Box display="flex" gap={1.5}>
            <Button
              variant="outlined"
              startIcon={<Refresh />}
              onClick={fetchDoctors}
              disabled={loading}
              sx={{
                bgcolor: "#FFFFFF",
                borderRadius: 2,
                px: 2,
                textTransform: "none",
                fontWeight: 600
              }}
            >
              Refresh
            </Button>

            <Button
              variant="contained"
              startIcon={<PersonAdd />}
              onClick={() =>
                router.push("/admin/doctors")
              }
              sx={{
                borderRadius: 2,
                px: 2.5,
                textTransform: "none",
                fontWeight: 600,
                boxShadow: "none",
                bgcolor: "#2563EB",
                "&:hover": {
                  bgcolor: "#1D4ED8",
                  boxShadow: "none"
                }
              }}
            >
              Add Doctor
            </Button>
          </Box>
        </Box>

        {/* SUMMARY CARDS */}

        <Grid container spacing={2.5} sx={{ mb: 4 }}>
          {summaryCards.map((item) => (
            <Grid
              item
              xs={12}
              sm={6}
              md={4}
              key={item.title}
            >
              <Card
                elevation={0}
                sx={{
                  height: "100%",
                  border: "1px solid #E5EAF2",
                  borderRadius: 3,
                  bgcolor: "#FFFFFF"
                }}
              >
                <CardContent sx={{ p: 2.5 }}>
                  <Box
                    display="flex"
                    justifyContent="space-between"
                    alignItems="flex-start"
                  >
                    <Box>
                      <Typography
                        fontSize={13}
                        fontWeight={600}
                        color="#64748B"
                      >
                        {item.title}
                      </Typography>

                      <Typography
                        fontSize={32}
                        fontWeight={800}
                        color="#172554"
                        mt={1}
                      >
                        {item.value}
                      </Typography>

                      <Typography
                        fontSize={11}
                        color="#94A3B8"
                        mt={0.5}
                      >
                        {item.subtitle}
                      </Typography>
                    </Box>

                    <Avatar
                      sx={{
                        width: 48,
                        height: 48,
                        bgcolor: item.bg,
                        color: item.color
                      }}
                    >
                      {item.icon}
                    </Avatar>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* DOCTORS TABLE CARD */}

        <Card
          elevation={0}
          sx={{
            border: "1px solid #E5EAF2",
            borderRadius: 3,
            bgcolor: "#FFFFFF"
          }}
        >
          <CardContent
            sx={{
              p: { xs: 2, md: 3 }
            }}
          >

            {/* TABLE HEADER */}

            <Box
              display="flex"
              justifyContent="space-between"
              alignItems="center"
              flexWrap="wrap"
              gap={2}
              mb={3}
            >
              <Box>
                <Typography
                  fontSize={19}
                  fontWeight={800}
                  color="#172554"
                >
                  Registered Doctors
                </Typography>

                <Typography
                  fontSize={13}
                  color="#64748B"
                  mt={0.5}
                >
                  Manage doctor profiles and account information.
                </Typography>
              </Box>

              <Chip
                label={`${totalDoctors} Doctors`}
                sx={{
                  bgcolor: "#EFF6FF",
                  color: "#2563EB",
                  fontWeight: 700
                }}
              />
            </Box>

            <Divider sx={{ mb: 3 }} />

            {/* SEARCH AND FILTER */}

            <Grid container spacing={2} mb={3}>
              <Grid item xs={12} md={5}>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Search by name, email, phone or ID"
                  value={search}
                  onChange={(e) =>
                    setSearch(e.target.value)
                  }
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Search sx={{ color: "#94A3B8" }} />
                      </InputAdornment>
                    )
                  }}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 2
                    }
                  }}
                />
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <TextField
                  select
                  fullWidth
                  size="small"
                  label="Specialization"
                  value={specialization}
                  onChange={(e) =>
                    setSpecialization(e.target.value)
                  }
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 2
                    }
                  }}
                >
                  <MenuItem value="All">
                    All Specializations
                  </MenuItem>

                  {specializations.map((item) => (
                    <MenuItem key={item} value={item}>
                      {item}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <TextField
                  select
                  fullWidth
                  size="small"
                  label="Availability"
                  value={status}
                  onChange={(e) =>
                    setStatus(e.target.value)
                  }
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 2
                    }
                  }}
                >
                  <MenuItem value="All">
                    All Status
                  </MenuItem>

                  <MenuItem value="Available">
                    Available
                  </MenuItem>

                  <MenuItem value="Unavailable">
                    Unavailable
                  </MenuItem>
                </TextField>
              </Grid>
            </Grid>

            {/* DOCTOR TABLE */}

            {loading ? (
              <Box
                display="flex"
                justifyContent="center"
                py={8}
              >
                <CircularProgress />
              </Box>
            ) : filteredDoctors.length === 0 ? (
              <Box textAlign="center" py={8}>
                <MedicalServices
                  sx={{
                    fontSize: 50,
                    color: "#CBD5E1"
                  }}
                />

                <Typography fontWeight={700} mt={2}>
                  No Doctors Found
                </Typography>

                <Typography
                  color="#64748B"
                  fontSize={13}
                  mt={1}
                >
                  Try another search or add a new doctor.
                </Typography>
              </Box>
            ) : (
              <TableContainer
                component={Paper}
                elevation={0}
                sx={{
                  border: "1px solid #E5EAF2",
                  borderRadius: 2,
                  overflowX: "auto"
                }}
              >
                <Table sx={{ minWidth: 1050 }}>

                  <TableHead>
                    <TableRow sx={{ bgcolor: "#F8FAFC" }}>
                      {[
                        "DOCTOR",
                        "DOCTOR ID",
                        "SPECIALIZATION",
                        "QUALIFICATION",
                        "HOSPITAL",
                        "EXPERIENCE",
                        "STATUS",
                        "ACTIONS"
                      ].map((heading) => (
                        <TableCell
                          key={heading}
                          sx={{
                            py: 2,
                            fontSize: 11,
                            fontWeight: 800,
                            color: "#64748B",
                            whiteSpace: "nowrap"
                          }}
                        >
                          {heading}
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableHead>

                  <TableBody>
                    {filteredDoctors.map((doctor) => (
                      <TableRow
                        key={doctor._id || doctor.doctorId}
                        hover
                        sx={{
                          "& td": {
                            py: 2,
                            borderBottom: "1px solid #F1F5F9"
                          }
                        }}
                      >
                        {/* DOCTOR */}

                        <TableCell>
                          <Box
                            display="flex"
                            alignItems="center"
                            gap={1.5}
                            minWidth={210}
                          >
                            <Avatar
                              sx={{
                                bgcolor: "#EFF6FF",
                                color: "#2563EB",
                                width: 42,
                                height: 42
                              }}
                            >
                              <MedicalServices />
                            </Avatar>

                            <Box>
                              <Typography
                                fontSize={13}
                                fontWeight={700}
                                color="#1E293B"
                              >
                                {doctor.name}
                              </Typography>

                              <Typography
                                fontSize={11}
                                color="#64748B"
                              >
                                {doctor.email}
                              </Typography>
                            </Box>
                          </Box>
                        </TableCell>

                        {/* DOCTOR ID */}

                        <TableCell>
                          <Typography
                            fontSize={12}
                            fontWeight={700}
                            color="#334155"
                          >
                            {doctor.doctorId}
                          </Typography>
                        </TableCell>

                        {/* SPECIALIZATION */}

                        <TableCell>
                          <Typography fontSize={12}>
                            {doctor.specialization || "-"}
                          </Typography>
                        </TableCell>

                        {/* QUALIFICATION */}

                        <TableCell>
                          <Typography
                            fontSize={12}
                            maxWidth={160}
                          >
                            {doctor.qualification || "-"}
                          </Typography>
                        </TableCell>

                        {/* HOSPITAL */}

                        <TableCell>
                          <Typography
                            fontSize={12}
                            maxWidth={170}
                          >
                            {doctor.hospital || "-"}
                          </Typography>
                        </TableCell>

                        {/* EXPERIENCE */}

                        <TableCell>
                          <Typography fontSize={12}>
                            {doctor.experience ?? 0} Years
                          </Typography>
                        </TableCell>

                        {/* STATUS */}

                        <TableCell>
                          <Chip
                            size="small"
                            label={doctor.status || "Unknown"}
                            color={
                              doctor.status === "Available"
                                ? "success"
                                : doctor.status === "Unavailable"
                                ? "warning"
                                : "default"
                            }
                            sx={{
                              fontWeight: 600,
                              fontSize: 11
                            }}
                          />
                        </TableCell>

                        {/* ACTIONS */}

                        <TableCell>
                          <Box display="flex" gap={0.5}>

                            <Tooltip title="View Details">
                              <IconButton
                                size="small"
                                color="primary"
                                onClick={() => {
                                  setSelectedDoctor(doctor);
                                  setOpenDetails(true);
                                }}
                              >
                                <Visibility fontSize="small" />
                              </IconButton>
                            </Tooltip>

                            <Tooltip title="Edit Doctor">
                              <IconButton
                                size="small"
                                color="success"
                                onClick={() =>
                                  handleEdit(doctor)
                                }
                              >
                                <Edit fontSize="small" />
                              </IconButton>
                            </Tooltip>

                            <Tooltip title="Delete Doctor">
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => {
                                  setDeleteDoctor(doctor);
                                  setOpenDelete(true);
                                }}
                              >
                                <Delete fontSize="small" />
                              </IconButton>
                            </Tooltip>

                          </Box>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}

            {/* TABLE FOOTER */}

            {!loading && (
              <Box
                display="flex"
                justifyContent="space-between"
                alignItems="center"
                flexWrap="wrap"
                gap={1}
                mt={2}
              >
                <Typography
                  fontSize={12}
                  color="#64748B"
                >
                  Showing {filteredDoctors.length} of{" "}
                  {totalDoctors} doctors
                </Typography>

                <Typography
                  fontSize={12}
                  color="#94A3B8"
                >
                  CareBridge Doctor Management
                </Typography>
              </Box>
            )}

          </CardContent>
        </Card>

        {/* =====================================
            VIEW DOCTOR DIALOG
        ===================================== */}

        <Dialog
          open={openDetails}
          onClose={() => setOpenDetails(false)}
          fullWidth
          maxWidth="sm"
        >
          <DialogTitle fontWeight={800}>
            Doctor Profile
          </DialogTitle>

          <DialogContent dividers>
            {selectedDoctor && (
              <Box>
                <Box
                  display="flex"
                  alignItems="center"
                  gap={2}
                  mb={3}
                >
                  <Avatar
                    sx={{
                      width: 60,
                      height: 60,
                      bgcolor: "#EFF6FF",
                      color: "#2563EB"
                    }}
                  >
                    <MedicalServices />
                  </Avatar>

                  <Box>
                    <Typography
                      fontSize={19}
                      fontWeight={800}
                    >
                      {selectedDoctor.name}
                    </Typography>

                    <Typography
                      fontSize={13}
                      color="#64748B"
                    >
                      {selectedDoctor.doctorId}
                    </Typography>
                  </Box>
                </Box>

                <Divider sx={{ mb: 2 }} />

                {[
                  {
                    icon: <Email />,
                    label: "Email",
                    value: selectedDoctor.email
                  },
                  {
                    icon: <Phone />,
                    label: "Phone",
                    value: selectedDoctor.phone
                  },
                  {
                    icon: <School />,
                    label: "Qualification",
                    value: selectedDoctor.qualification
                  },
                  {
                    icon: <MedicalServices />,
                    label: "Specialization",
                    value: selectedDoctor.specialization
                  },
                  {
                    icon: <Work />,
                    label: "Experience",
                    value: `${selectedDoctor.experience ?? 0} Years`
                  },
                  {
                    icon: <LocalHospital />,
                    label: "Hospital",
                    value: selectedDoctor.hospital
                  }
                ].map((item, index) => (
                  <Box
                    key={index}
                    display="flex"
                    alignItems="center"
                    gap={2}
                    py={1.5}
                  >
                    <Box color="#2563EB">
                      {item.icon}
                    </Box>

                    <Box>
                      <Typography
                        fontSize={11}
                        color="#64748B"
                      >
                        {item.label}
                      </Typography>

                      <Typography
                        fontSize={14}
                        fontWeight={600}
                      >
                        {item.value || "Not provided"}
                      </Typography>
                    </Box>
                  </Box>
                ))}

                <Chip
                  label={selectedDoctor.status || "Unknown"}
                  color={
                    selectedDoctor.status === "Available"
                      ? "success"
                      : "warning"
                  }
                  sx={{ mt: 2 }}
                />
              </Box>
            )}
          </DialogContent>

          <DialogActions>
            <Button
              onClick={() => setOpenDetails(false)}
            >
              Close
            </Button>
          </DialogActions>
        </Dialog>

        {/* =====================================
            EDIT DOCTOR DIALOG
        ===================================== */}

        <Dialog
          open={openEdit}
          onClose={() =>
            !updating && setOpenEdit(false)
          }
          fullWidth
          maxWidth="md"
        >
          <DialogTitle>
            <Typography
              fontSize={21}
              fontWeight={800}
              color="#172554"
            >
              Edit Doctor Profile
            </Typography>

            <Typography
              fontSize={13}
              color="#64748B"
              mt={0.5}
            >
              Update the doctor's professional and account information.
            </Typography>
          </DialogTitle>

          <DialogContent dividers>
            <Grid
              container
              spacing={2.5}
              sx={{ pt: 1 }}
            >

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  required
                  label="Doctor Name"
                  name="name"
                  value={doctorForm.name}
                  onChange={handleFormChange}
                  disabled={updating}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  required
                  type="email"
                  label="Email Address"
                  name="email"
                  value={doctorForm.email}
                  onChange={handleFormChange}
                  disabled={updating}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  required
                  label="Phone Number"
                  name="phone"
                  value={doctorForm.phone}
                  onChange={handleFormChange}
                  disabled={updating}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  required
                  label="Specialization"
                  name="specialization"
                  value={doctorForm.specialization}
                  onChange={handleFormChange}
                  disabled={updating}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Qualification"
                  name="qualification"
                  value={doctorForm.qualification}
                  onChange={handleFormChange}
                  disabled={updating}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  type="number"
                  label="Experience (Years)"
                  name="experience"
                  value={doctorForm.experience}
                  onChange={handleFormChange}
                  inputProps={{ min: 0 }}
                  disabled={updating}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Hospital"
                  name="hospital"
                  value={doctorForm.hospital}
                  onChange={handleFormChange}
                  disabled={updating}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  select
                  fullWidth
                  label="Availability Status"
                  name="status"
                  value={doctorForm.status}
                  onChange={handleFormChange}
                  disabled={updating}
                >
                  <MenuItem value="Available">
                    Available
                  </MenuItem>

                  <MenuItem value="Unavailable">
                    Unavailable
                  </MenuItem>
                </TextField>
              </Grid>

              {/* PASSWORD */}

              <Grid item xs={12}>
                <Divider sx={{ my: 1 }} />

                <Typography
                  fontWeight={700}
                  fontSize={14}
                  color="#172554"
                  mb={1.5}
                >
                  Account Security
                </Typography>

                <TextField
                  fullWidth
                  label="New Password (Optional)"
                  name="password"
                  type="password"
                  value={doctorForm.password}
                  onChange={handleFormChange}
                  disabled={updating}
                  helperText="Leave blank to keep the existing password."
                />
              </Grid>

            </Grid>
          </DialogContent>

          <DialogActions sx={{ p: 2.5 }}>
            <Button
              onClick={() => setOpenEdit(false)}
              disabled={updating}
              sx={{ textTransform: "none" }}
            >
              Cancel
            </Button>

            <Button
              variant="contained"
              onClick={handleUpdateDoctor}
              disabled={updating}
              sx={{
                textTransform: "none",
                px: 3,
                borderRadius: 2,
                bgcolor: "#2563EB"
              }}
            >
              {updating ? "Saving..." : "Save Changes"}
            </Button>
          </DialogActions>
        </Dialog>

        {/* =====================================
            DELETE CONFIRMATION
        ===================================== */}

        <Dialog
          open={openDelete}
          onClose={() =>
            !deleting && setOpenDelete(false)
          }
          maxWidth="xs"
          fullWidth
        >
          <DialogTitle fontWeight={800}>
            Delete Doctor?
          </DialogTitle>

          <DialogContent>
            <Typography
              fontSize={14}
              color="#64748B"
            >
              Are you sure you want to delete{" "}
              <b>{deleteDoctor?.name}</b>?

              <br />

              This action cannot be undone.
            </Typography>
          </DialogContent>

          <DialogActions sx={{ p: 2 }}>
            <Button
              onClick={() => setOpenDelete(false)}
              disabled={deleting}
            >
              Cancel
            </Button>

            <Button
              variant="contained"
              color="error"
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? "Deleting..." : "Delete"}
            </Button>
          </DialogActions>
        </Dialog>

        {/* =====================================
            NOTIFICATION
        ===================================== */}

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
            variant="filled"
            onClose={() => setOpenSnackbar(false)}
          >
            {message}
          </Alert>
        </Snackbar>

      </Box>
    </Box>
  );
}