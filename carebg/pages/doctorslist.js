import React, { useEffect, useState } from "react";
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
  Divider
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
  Visibility
} from "@mui/icons-material";

export default function AllDoctors() {

  const router = useRouter();

  const [doctors, setDoctors] = useState([]);
  const [filteredDoctors, setFilteredDoctors] = useState([]);

  const [search, setSearch] = useState("");
  const [specialization, setSpecialization] = useState("All");
  const [status, setStatus] = useState("All");

  const [loading, setLoading] = useState(true);

  const [message, setMessage] = useState("");
  const [severity, setSeverity] = useState("success");
  const [openSnackbar, setOpenSnackbar] = useState(false);

  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [openDetails, setOpenDetails] = useState(false);

  const [deleteDoctor, setDeleteDoctor] = useState(null);
  const [openDelete, setOpenDelete] = useState(false);

  // =====================================
  // FETCH DOCTORS
  // =====================================
 useEffect(() => {
  const fetchDoctors = async () => {

    try {

      setLoading(true);

      const response = await axios.get(
        "http://localhost:5000/admin/doctors"
      );
    console.log("Fetched doctors:", response.data.doctors);
      if (response.data.success) {

        setDoctors(response.data.doctors);

      }

    } catch (error) {

      setMessage(
        error.response?.data?.message ||
        "Unable to fetch doctors"
      );

      setSeverity("error");
      setOpenSnackbar(true);

    } finally {

      setLoading(false);

    }

  };
  }, []);

  // =====================================
  // SEARCH AND FILTER
  // =====================================

  useEffect(() => {

    let result = [...doctors];

    if (search.trim()) {

      const value = search.toLowerCase();

      result = result.filter((doctor) =>

        doctor.name?.toLowerCase().includes(value) ||
        doctor.email?.toLowerCase().includes(value) ||
        doctor.doctorId?.toLowerCase().includes(value)

      );

    }

    if (specialization !== "All") {

      result = result.filter(
        doctor => doctor.specialization === specialization
      );

    }

    if (status !== "All") {

      result = result.filter(
        doctor => doctor.status === status
      );

    }

    setFilteredDoctors(result);

  }, [doctors, search, specialization, status]);

  // =====================================
  // DELETE DOCTOR
  // =====================================

  const handleDelete = async () => {

    if (!deleteDoctor) return;

    try {

      const response = await axios.delete(
        `http://localhost:5000/admin/doctors/${deleteDoctor.doctorId}`
      );

      setMessage(response.data.message);
      setSeverity("success");
      setOpenSnackbar(true);

      setOpenDelete(false);
      setDeleteDoctor(null);

      fetchDoctors();

    } catch (error) {

      setMessage(
        error.response?.data?.message ||
        "Unable to delete doctor"
      );

      setSeverity("error");
      setOpenSnackbar(true);

    }

  };

  // =====================================
  // VIEW DOCTOR DETAILS
  // =====================================

  const handleView = (doctor) => {

    setSelectedDoctor(doctor);
    setOpenDetails(true);

  };

  // =====================================
  // SUMMARY COUNTS
  // =====================================

  const totalDoctors = doctors.length;

  const availableDoctors = doctors.filter(
    doctor => doctor.status === "Available"
  ).length;

  const unavailableDoctors = doctors.filter(
    doctor => doctor.status === "Unavailable"
  ).length;

  const specializations = [
    ...new Set(
      doctors.map(doctor => doctor.specialization).filter(Boolean)
    )
  ];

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
              sx={{ background: "#E2E8F0" }}
            >
              <ArrowBack />
            </IconButton>

            <Box>

              <Typography fontSize={25} fontWeight={800}>
                Doctor Management
              </Typography>

              <Typography fontSize={13} color="#64748B">
                Admin / All Doctors
              </Typography>

            </Box>

          </Box>

          <Box display="flex" gap={1} flexWrap="wrap">

            <Button
              variant="contained"
              startIcon={<PersonAdd />}
              onClick={() => router.push("/admin/doctors")}
              sx={{
                textTransform: "none",
                borderRadius: 2
              }}
            >
              Add Doctor
            </Button>

          </Box>

        </Box>


        {/* SUMMARY CARDS */}

        <Grid container spacing={2.5} mb={3}>

          {[
            {
              title: "Total Doctors",
              value: totalDoctors,
              color: "#2563EB",
              bg: "#DBEAFE"
            },
            {
              title: "Available Doctors",
              value: availableDoctors,
              color: "#059669",
              bg: "#D1FAE5"
            },
            {
              title: "Unavailable Doctors",
              value: unavailableDoctors,
              color: "#EA580C",
              bg: "#FFEDD5"
            }
          ].map((item, index) => (

            <Grid item xs={12} sm={6} md={4} key={index}>

              <Card
                elevation={0}
                sx={{
                  border: "1px solid #E2E8F0",
                  borderRadius: 3
                }}
              >

                <CardContent>

                  <Typography fontSize={13} color="#64748B">
                    {item.title}
                  </Typography>

                  <Box
                    display="flex"
                    alignItems="center"
                    justifyContent="space-between"
                    mt={1}
                  >

                    <Typography fontSize={30} fontWeight={800}>
                      {item.value}
                    </Typography>

                    <Avatar
                      sx={{
                        bgcolor: item.bg,
                        color: item.color
                      }}
                    >
                      <MedicalServices />
                    </Avatar>

                  </Box>

                </CardContent>

              </Card>

            </Grid>

          ))}

        </Grid>


        {/* MAIN TABLE CARD */}

        <Card
          elevation={0}
          sx={{
            border: "1px solid #E2E8F0",
            borderRadius: 3
          }}
        >

          <CardContent sx={{ p: { xs: 2, md: 3 } }}>

            <Box mb={3}>

              <Typography fontSize={19} fontWeight={800}>
                Registered Doctors
              </Typography>

              <Typography fontSize={13} color="#64748B">
                View and manage all registered doctor accounts.
              </Typography>

            </Box>


            {/* SEARCH AND FILTER */}

            <Grid container spacing={2} mb={3}>

              <Grid item xs={12} md={5}>

                <TextField
                  fullWidth
                  size="small"
                  placeholder="Search by name, email or Doctor ID"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Search color="action" />
                      </InputAdornment>
                    )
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
                  onChange={(e) => setSpecialization(e.target.value)}
                >

                  <MenuItem value="All">
                    All Specializations
                  </MenuItem>

                  {specializations.map(item => (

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
                  label="Status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >

                  <MenuItem value="All">All Status</MenuItem>
                  <MenuItem value="Available">Available</MenuItem>
                  <MenuItem value="Unavailable">Unavailable</MenuItem>

                </TextField>

              </Grid>

            </Grid>


            {/* TABLE */}

            {loading ? (

              <Box
                display="flex"
                justifyContent="center"
                alignItems="center"
                py={8}
              >
                <CircularProgress />
              </Box>

            ) : filteredDoctors.length === 0 ? (

              <Box textAlign="center" py={8}>

                <MedicalServices
                  sx={{ fontSize: 55, color: "#CBD5E1" }}
                />

                <Typography fontWeight={700} mt={2}>
                  No Doctors Found
                </Typography>

                <Typography fontSize={13} color="#64748B" mt={1}>
                  Try changing your search or add a new doctor.
                </Typography>

              </Box>

            ) : (

              <TableContainer
                component={Paper}
                elevation={0}
                sx={{
                  border: "1px solid #E2E8F0",
                  borderRadius: 2
                }}
              >

                <Table sx={{ minWidth: 950 }}>

                  <TableHead>

                    <TableRow sx={{ background: "#F8FAFC" }}>

                      {[
                        "Doctor",
                        "Doctor ID",
                        "Specialization",
                        "Qualification",
                        "Hospital",
                        "Experience",
                        "Status",
                        "Actions"
                      ].map(item => (

                        <TableCell
                          key={item}
                          sx={{
                            fontWeight: 800,
                            color: "#475569",
                            whiteSpace: "nowrap"
                          }}
                        >
                          {item}
                        </TableCell>

                      ))}

                    </TableRow>

                  </TableHead>

                  <TableBody>

                    {filteredDoctors.map((doctor) => (

                      <TableRow key={doctor.doctorId} hover>

                        <TableCell>

                          <Box display="flex" alignItems="center" gap={1.5}>

                            <Avatar
                              sx={{
                                bgcolor: "#DBEAFE",
                                color: "#2563EB"
                              }}
                            >
                              <MedicalServices />
                            </Avatar>

                            <Box>

                              <Typography fontWeight={700} fontSize={13}>
                                {doctor.name}
                              </Typography>

                              <Typography fontSize={11} color="#64748B">
                                {doctor.email}
                              </Typography>

                            </Box>

                          </Box>

                        </TableCell>

                        <TableCell>
                          <Typography fontWeight={700} fontSize={12}>
                            {doctor.doctorId}
                          </Typography>
                        </TableCell>

                        <TableCell>
                          {doctor.specialization}
                        </TableCell>

                        <TableCell>
                          {doctor.qualification}
                        </TableCell>

                        <TableCell>
                          {doctor.hospital}
                        </TableCell>

                        <TableCell>
                          {doctor.experience} Years
                        </TableCell>

                        <TableCell>

                          <Chip
                            size="small"
                            label={doctor.status}
                            color={
                              doctor.status === "Available"
                                ? "success"
                                : "warning"
                            }
                          />

                        </TableCell>

                        <TableCell>

                          <Box display="flex" gap={0.5}>

                            <IconButton
                              color="primary"
                              onClick={() => handleView(doctor)}
                              title="View Doctor"
                            >
                              <Visibility />
                            </IconButton>

                            <IconButton
                              color="error"
                              onClick={() => {
                                setDeleteDoctor(doctor);
                                setOpenDelete(true);
                              }}
                              title="Delete Doctor"
                            >
                              <Delete />
                            </IconButton>

                          </Box>

                        </TableCell>

                      </TableRow>

                    ))}

                  </TableBody>

                </Table>

              </TableContainer>

            )}

            {!loading && (
              <Typography
                fontSize={12}
                color="#64748B"
                mt={2}
              >
                Showing {filteredDoctors.length} of {totalDoctors} doctors
              </Typography>
            )}

          </CardContent>

        </Card>


        {/* DOCTOR DETAILS DIALOG */}

        <Dialog
          open={openDetails}
          onClose={() => setOpenDetails(false)}
          fullWidth
          maxWidth="sm"
        >

          <DialogTitle fontWeight={800}>
            Doctor Details
          </DialogTitle>

          <DialogContent dividers>

            {selectedDoctor && (

              <Box>

                <Box display="flex" alignItems="center" gap={2} mb={3}>

                  <Avatar
                    sx={{
                      width: 60,
                      height: 60,
                      bgcolor: "#DBEAFE",
                      color: "#2563EB"
                    }}
                  >
                    <MedicalServices />
                  </Avatar>

                  <Box>

                    <Typography fontSize={19} fontWeight={800}>
                      {selectedDoctor.name}
                    </Typography>

                    <Typography fontSize={13} color="#64748B">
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
                    value: `${selectedDoctor.experience} Years`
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

                      <Typography fontSize={11} color="#64748B">
                        {item.label}
                      </Typography>

                      <Typography fontSize={14} fontWeight={600}>
                        {item.value || "Not provided"}
                      </Typography>

                    </Box>

                  </Box>

                ))}

              </Box>

            )}

          </DialogContent>

          <DialogActions>

            <Button onClick={() => setOpenDetails(false)}>
              Close
            </Button>

          </DialogActions>

        </Dialog>


        {/* DELETE CONFIRMATION */}

        <Dialog
          open={openDelete}
          onClose={() => setOpenDelete(false)}
          maxWidth="xs"
          fullWidth
        >

          <DialogTitle fontWeight={800}>
            Delete Doctor?
          </DialogTitle>

          <DialogContent>

            <Typography fontSize={14} color="#64748B">
              Are you sure you want to delete{" "}
              <b>{deleteDoctor?.name}</b>?
              This action cannot be undone.
            </Typography>

          </DialogContent>

          <DialogActions sx={{ p: 2 }}>

            <Button onClick={() => setOpenDelete(false)}>
              Cancel
            </Button>

            <Button
              variant="contained"
              color="error"
              onClick={handleDelete}
            >
              Delete
            </Button>

          </DialogActions>

        </Dialog>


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