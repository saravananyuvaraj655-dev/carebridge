import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useRouter } from "next/router";

import {
  Box,
  Card,
  Typography,
  Button,
  TextField,
  Chip,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
  Alert,
  Snackbar,
  MenuItem,
  InputAdornment,
  Avatar,
} from "@mui/material";

import {
  Search,
  CalendarToday,
  AccessTime,
  LocationOn,
  Person,
  MedicalServices,
  Visibility,
  Close,
  EventNote,
} from "@mui/icons-material";

const API = "http://localhost:5000";

export default function MyAppointments() {
  const router = useRouter();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [selectedAppointment, setSelectedAppointment] =
    useState(null);

  const [detailsOpen, setDetailsOpen] = useState(false);

  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelTarget, setCancelTarget] = useState(null);

  const [cancelling, setCancelling] = useState(false);

  const [notification, setNotification] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  // =========================================
  // NOTIFICATION
  // =========================================

  const showNotification = (message, severity = "success") => {
    setNotification({
      open: true,
      message,
      severity,
    });
  };

  // =========================================
  // FETCH APPOINTMENTS
  // =========================================

  const fetchAppointments = async () => {
    try {
      setLoading(true);

      const res = await axios.get(
        `${API}/appointments/patient`
      );

      if (res.data.success) {
        setAppointments(res.data.appointments || []);
      }
    } catch (error) {
      console.error("Appointment Fetch Error:", error);

      showNotification(
        error.response?.data?.message ||
          "Unable to load appointments",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  // =========================================
  // STATISTICS
  // =========================================

  const statistics = useMemo(() => {
    return {
      total: appointments.length,

      pending: appointments.filter(
        (a) => a.status === "Pending"
      ).length,

      confirmed: appointments.filter(
        (a) => a.status === "Confirmed"
      ).length,

      completed: appointments.filter(
        (a) => a.status === "Completed"
      ).length,
    };
  }, [appointments]);

  // =========================================
  // FILTER APPOINTMENTS
  // =========================================

  const filteredAppointments = useMemo(() => {
    return appointments.filter((appointment) => {
      const matchesStatus =
        statusFilter === "All" ||
        appointment.status === statusFilter;

      const searchText = search.toLowerCase();

      const matchesSearch = [
        appointment.doctor?.name,
        appointment.doctor?.specialization,
        appointment.hospital?.name,
        appointment.hospital?.address,
        appointment.disease,
        appointment.specialist,
      ]
        .filter(Boolean)
        .some((value) =>
          String(value).toLowerCase().includes(searchText)
        );

      return matchesStatus && matchesSearch;
    });
  }, [appointments, statusFilter, search]);

  // =========================================
  // DATE FORMAT
  // =========================================

  const formatDate = (dateValue) => {
    if (!dateValue) return "Not available";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return dateValue;
    }

    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  // =========================================
  // STATUS COLORS
  // =========================================

  const getStatusStyle = (status) => {
    switch (status) {
      case "Confirmed":
        return {
          bgcolor: "#E5F5EC",
          color: "#21834C",
        };

      case "Pending":
        return {
          bgcolor: "#FFF4DF",
          color: "#B7791F",
        };

      case "Completed":
        return {
          bgcolor: "#E8F0FE",
          color: "#2459A6",
        };

      case "Cancelled":
        return {
          bgcolor: "#FDECEC",
          color: "#D14343",
        };

      default:
        return {
          bgcolor: "#F1F3F5",
          color: "#555555",
        };
    }
  };

  // =========================================
  // VIEW APPOINTMENT
  // =========================================

  const handleViewDetails = (appointment) => {
    setSelectedAppointment(appointment);
    setDetailsOpen(true);
  };

  // =========================================
  // OPEN CANCEL DIALOG
  // =========================================

  const handleCancelClick = (appointment) => {
    setCancelTarget(appointment);
    setCancelOpen(true);
  };

  // =========================================
  // CANCEL APPOINTMENT
  // =========================================

  const handleCancelAppointment = async () => {
    if (!cancelTarget?._id) return;

    try {
      setCancelling(true);

      const res = await axios.patch(
        `${API}/appointments/${cancelTarget._id}/cancel`
      );

      if (res.data.success) {
        setAppointments((previous) =>
          previous.map((appointment) =>
            appointment._id === cancelTarget._id
              ? {
                  ...appointment,
                  status: "Cancelled",
                }
              : appointment
          )
        );

        if (
          selectedAppointment?._id === cancelTarget._id
        ) {
          setSelectedAppointment((previous) => ({
            ...previous,
            status: "Cancelled",
          }));
        }

        setCancelOpen(false);
        setCancelTarget(null);

        showNotification(
          "Appointment cancelled successfully"
        );
      }
    } catch (error) {
      showNotification(
        error.response?.data?.message ||
          "Unable to cancel appointment",
        "error"
      );
    } finally {
      setCancelling(false);
    }
  };

  // =========================================
  // STATISTIC CARD
  // =========================================

  const StatCard = ({ title, value, color, bg }) => (
    <Card
      sx={{
        p: 2.5,
        borderRadius: 3,
        border: "1px solid #E8EEF6",
        boxShadow: "0 4px 18px rgba(30,60,100,0.04)",
      }}
    >
      <Typography
        color="text.secondary"
        fontSize={14}
        fontWeight={500}
      >
        {title}
      </Typography>

      <Typography
        variant="h4"
        fontWeight={700}
        sx={{ color, mt: 1 }}
      >
        {value}
      </Typography>

      <Box
        sx={{
          height: 4,
          width: 45,
          borderRadius: 5,
          background: bg,
          mt: 2,
        }}
      />
    </Card>
  );

  // =========================================
  // APPOINTMENT CARD
  // =========================================

  const AppointmentCard = ({ appointment }) => {
    const statusStyle = getStatusStyle(
      appointment.status
    );

    const canCancel = [
      "Pending",
      "Confirmed",
    ].includes(appointment.status);

    return (
      <Card
        sx={{
          p: { xs: 2, md: 3 },
          borderRadius: 3,
          border: "1px solid #E7EDF5",
          boxShadow: "0 4px 18px rgba(30,60,100,0.04)",
          transition: "0.25s",
          "&:hover": {
            boxShadow: "0 8px 25px rgba(30,60,100,0.09)",
            transform: "translateY(-3px)",
          },
        }}
      >
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="flex-start"
          flexWrap="wrap"
          gap={2}
        >
          <Box display="flex" gap={2} alignItems="center">
            <Avatar
              sx={{
                width: 55,
                height: 55,
                bgcolor: "#EAF2FF",
                color: "#1976D2",
                fontWeight: 700,
                fontSize: 22,
              }}
            >
              {appointment.doctor?.name
                ?.charAt(0)
                ?.toUpperCase() || "D"}
            </Avatar>

            <Box>
              <Typography
                fontWeight={700}
                color="#173B72"
                fontSize={17}
              >
                Dr. {appointment.doctor?.name || "Not assigned"}
              </Typography>

              <Typography
                color="text.secondary"
                fontSize={13}
                mt={0.5}
              >
                {appointment.doctor?.specialization ||
                  appointment.specialist ||
                  "General Physician"}
              </Typography>
            </Box>
          </Box>

          <Chip
            label={appointment.status || "Unknown"}
            sx={{
              ...statusStyle,
              fontWeight: 600,
              borderRadius: 2,
            }}
          />
        </Box>

        <Divider sx={{ my: 2.5 }} />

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
          <Box display="flex" gap={1.5}>
            <CalendarToday
              sx={{ color: "#1976D2", fontSize: 20 }}
            />

            <Box>
              <Typography
                fontSize={12}
                color="text.secondary"
              >
                Appointment Date
              </Typography>

              <Typography fontWeight={600} fontSize={14}>
                {formatDate(appointment.appointmentDate)}
              </Typography>
            </Box>
          </Box>

          <Box display="flex" gap={1.5}>
            <AccessTime
              sx={{ color: "#1976D2", fontSize: 20 }}
            />

            <Box>
              <Typography
                fontSize={12}
                color="text.secondary"
              >
                Appointment Time
              </Typography>

              <Typography fontWeight={600} fontSize={14}>
                {appointment.appointmentTime || "N/A"}
              </Typography>
            </Box>
          </Box>

          <Box display="flex" gap={1.5}>
            <LocationOn
              sx={{ color: "#1976D2", fontSize: 20 }}
            />

            <Box>
              <Typography
                fontSize={12}
                color="text.secondary"
              >
                Hospital
              </Typography>

              <Typography
                fontWeight={600}
                fontSize={14}
              >
                {appointment.hospital?.name || "N/A"}
              </Typography>
            </Box>
          </Box>

          <Box display="flex" gap={1.5}>
            <MedicalServices
              sx={{ color: "#1976D2", fontSize: 20 }}
            />

            <Box>
              <Typography
                fontSize={12}
                color="text.secondary"
              >
                Consultation
              </Typography>

              <Typography
                fontWeight={600}
                fontSize={14}
              >
                {appointment.disease || "General Consultation"}
              </Typography>
            </Box>
          </Box>
        </Box>

        <Divider sx={{ my: 2.5 }} />

        <Box
          display="flex"
          justifyContent="flex-end"
          flexWrap="wrap"
          gap={1.5}
        >
          <Button
            variant="outlined"
            startIcon={<Visibility />}
            onClick={() => handleViewDetails(appointment)}
            sx={{
              borderRadius: 2,
              textTransform: "none",
              px: 2.5,
            }}
          >
            View Details
          </Button>

          {canCancel && (
            <Button
              variant="outlined"
              color="error"
              onClick={() => handleCancelClick(appointment)}
              sx={{
                borderRadius: 2,
                textTransform: "none",
                px: 2.5,
              }}
            >
              Cancel Appointment
            </Button>
          )}
        </Box>
      </Card>
    );
  };

  // =========================================
  // LOADING
  // =========================================

  if (loading) {
    return (
      <Box
        minHeight="100vh"
        display="flex"
        justifyContent="center"
        alignItems="center"
      >
        <CircularProgress size={45} />
      </Box>
    );
  }

  // =========================================
  // MAIN PAGE
  // =========================================

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background: "#F3F6FB",
        px: { xs: 2, md: 4 },
        py: { xs: 3, md: 5 },
      }}
    >
      <Box
        sx={{
          maxWidth: 1350,
          mx: "auto",
        }}
      >
        {/* HEADER */}

        <Box
          display="flex"
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", md: "center" }}
          flexDirection={{ xs: "column", md: "row" }}
          gap={2}
          mb={4}
        >
          <Box>
            <Button
              variant="outlined"
              onClick={() => router.push("/patientdash")}
              sx={{
                mb: 2,
                borderRadius: 2,
                textTransform: "none",
              }}
            >
              Back to Dashboard
            </Button>

            <Typography
              variant="h4"
              fontWeight={700}
              color="#173B72"
            >
              My Appointments
            </Typography>

            <Typography
              color="text.secondary"
              mt={0.7}
            >
              Manage and track your medical appointments
            </Typography>
          </Box>

          <Button
            variant="contained"
            onClick={() => router.push("/appointments")}
            sx={{
              px: 3,
              py: 1.3,
              borderRadius: 2,
              textTransform: "none",
              fontWeight: 600,
              boxShadow: "none",
            }}
          >
            Book New Appointment
          </Button>
        </Box>

        {/* STATISTICS */}

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "repeat(2, minmax(0, 1fr))",
              md: "repeat(4, minmax(0, 1fr))",
            },
            gap: 2,
            mb: 4,
          }}
        >
          <StatCard
            title="Total Appointments"
            value={statistics.total}
            color="#1976D2"
            bg="#1976D2"
          />

          <StatCard
            title="Pending"
            value={statistics.pending}
            color="#C58A25"
            bg="#EAB54D"
          />

          <StatCard
            title="Confirmed"
            value={statistics.confirmed}
            color="#23844C"
            bg="#36A269"
          />

          <StatCard
            title="Completed"
            value={statistics.completed}
            color="#2459A6"
            bg="#4C80C5"
          />
        </Box>

        {/* FILTER SECTION */}

        <Card
          sx={{
            p: { xs: 2, md: 3 },
            borderRadius: 3,
            mb: 3,
            border: "1px solid #E8EEF6",
            boxShadow: "0 4px 18px rgba(30,60,100,0.04)",
          }}
        >
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems={{ xs: "stretch", md: "center" }}
            flexDirection={{ xs: "column", md: "row" }}
            gap={2}
          >
            <Typography
              variant="h6"
              fontWeight={700}
              color="#173B72"
            >
              Appointment History
            </Typography>

            <Box
              display="flex"
              gap={2}
              flexDirection={{ xs: "column", sm: "row" }}
              width={{ xs: "100%", md: "auto" }}
            >
              <TextField
                placeholder="Search appointments..."
                size="small"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                sx={{
                  width: { xs: "100%", sm: 270 },
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2,
                    background: "#FAFCFF",
                  },
                }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search color="action" />
                    </InputAdornment>
                  ),
                }}
              />

              <TextField
                select
                size="small"
                label="Status"
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value)
                }
                sx={{
                  width: { xs: "100%", sm: 170 },
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2,
                  },
                }}
              >
                <MenuItem value="All">All Status</MenuItem>
                <MenuItem value="Pending">Pending</MenuItem>
                <MenuItem value="Confirmed">Confirmed</MenuItem>
                <MenuItem value="Completed">Completed</MenuItem>
                <MenuItem value="Cancelled">Cancelled</MenuItem>
              </TextField>
            </Box>
          </Box>
        </Card>

        {/* APPOINTMENT LIST */}

        <Box
          display="flex"
          flexDirection="column"
          gap={2.5}
        >
          {filteredAppointments.length > 0 ? (
            filteredAppointments.map((appointment) => (
              <AppointmentCard
                key={appointment._id}
                appointment={appointment}
              />
            ))
          ) : (
            <Card
              sx={{
                p: 6,
                borderRadius: 3,
                textAlign: "center",
                border: "1px solid #E8EEF6",
              }}
            >
              <EventNote
                sx={{
                  fontSize: 55,
                  color: "#AAB8CC",
                  mb: 2,
                }}
              />

              <Typography
                variant="h6"
                fontWeight={700}
                color="#173B72"
              >
                No Appointments Found
              </Typography>

              <Typography
                color="text.secondary"
                mt={1}
              >
                {appointments.length === 0
                  ? "You haven't booked any appointments yet."
                  : "Try changing your search or status filter."}
              </Typography>

              {appointments.length === 0 && (
                <Button
                  variant="contained"
                  sx={{
                    mt: 3,
                    borderRadius: 2,
                    textTransform: "none",
                  }}
                  onClick={() =>
                    router.push("/appointments")
                  }
                >
                  Book Appointment
                </Button>
              )}
            </Card>
          )}
        </Box>

        {/* FOOTER */}

        <Typography
          textAlign="center"
          color="text.secondary"
          fontSize={13}
          mt={5}
        >
          CareBridge Healthcare Platform
        </Typography>
      </Box>

      {/* =====================================
          APPOINTMENT DETAILS DIALOG
      ===================================== */}

      <Dialog
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle
          display="flex"
          justifyContent="space-between"
          alignItems="center"
        >
          <Typography fontWeight={700} variant="h6">
            Appointment Details
          </Typography>

          <Button
            onClick={() => setDetailsOpen(false)}
            color="inherit"
            sx={{ minWidth: 35 }}
          >
            <Close />
          </Button>
        </DialogTitle>

        <DialogContent dividers>
          {selectedAppointment && (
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
                    bgcolor: "#EAF2FF",
                    color: "#1976D2",
                    fontWeight: 700,
                  }}
                >
                  {selectedAppointment.doctor?.name
                    ?.charAt(0)
                    ?.toUpperCase() || "D"}
                </Avatar>

                <Box>
                  <Typography fontWeight={700} fontSize={18}>
                    Dr. {selectedAppointment.doctor?.name}
                  </Typography>

                  <Typography
                    color="text.secondary"
                    fontSize={13}
                  >
                    {selectedAppointment.doctor?.specialization ||
                      selectedAppointment.specialist}
                  </Typography>
                </Box>
              </Box>

              <Divider sx={{ mb: 2 }} />

              {[
                [
                  "Appointment ID",
                  selectedAppointment._id,
                ],
                [
                  "Disease / Consultation",
                  selectedAppointment.disease,
                ],
                [
                  "Specialist",
                  selectedAppointment.specialist,
                ],
                [
                  "Hospital",
                  selectedAppointment.hospital?.name,
                ],
                [
                  "Hospital Address",
                  selectedAppointment.hospital?.address,
                ],
                [
                  "Appointment Date",
                  formatDate(selectedAppointment.appointmentDate),
                ],
                [
                  "Appointment Time",
                  selectedAppointment.appointmentTime,
                ],
                [
                  "Patient Notes",
                  selectedAppointment.notes || "No notes",
                ],
              ].map(([label, value]) => (
                <Box
                  key={label}
                  display="flex"
                  justifyContent="space-between"
                  alignItems="flex-start"
                  gap={2}
                  py={1.3}
                >
                  <Typography
                    color="text.secondary"
                    fontSize={13}
                  >
                    {label}
                  </Typography>

                  <Typography
                    fontWeight={600}
                    fontSize={13}
                    textAlign="right"
                    sx={{
                      maxWidth: "60%",
                      overflowWrap: "anywhere",
                    }}
                  >
                    {value || "Not available"}
                  </Typography>
                </Box>
              ))}

              <Divider sx={{ my: 2 }} />

              <Box
                display="flex"
                justifyContent="space-between"
                alignItems="center"
              >
                <Typography
                  color="text.secondary"
                  fontSize={14}
                >
                  Appointment Status
                </Typography>

                <Chip
                  label={selectedAppointment.status}
                  sx={{
                    ...getStatusStyle(
                      selectedAppointment.status
                    ),
                    fontWeight: 600,
                  }}
                />
              </Box>
            </Box>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <Button
            onClick={() => setDetailsOpen(false)}
            variant="contained"
            sx={{
              borderRadius: 2,
              textTransform: "none",
            }}
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/* =====================================
          CANCEL CONFIRMATION DIALOG
      ===================================== */}

      <Dialog
        open={cancelOpen}
        onClose={() => {
          if (!cancelling) {
            setCancelOpen(false);
          }
        }}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle fontWeight={700}>
          Cancel Appointment?
        </DialogTitle>

        <DialogContent>
          <Typography color="text.secondary">
            Are you sure you want to cancel your appointment
            with Dr. {cancelTarget?.doctor?.name}?
          </Typography>

          <Typography
            color="text.secondary"
            fontSize={13}
            mt={2}
          >
            Date: {formatDate(cancelTarget?.appointmentDate)}
          </Typography>

          <Typography
            color="text.secondary"
            fontSize={13}
          >
            Time: {cancelTarget?.appointmentTime}
          </Typography>
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <Button
            color="inherit"
            onClick={() => setCancelOpen(false)}
            disabled={cancelling}
            sx={{ textTransform: "none" }}
          >
            Keep Appointment
          </Button>

          <Button
            color="error"
            variant="contained"
            onClick={handleCancelAppointment}
            disabled={cancelling}
            sx={{ textTransform: "none" }}
          >
            {cancelling ? (
              <CircularProgress
                size={20}
                color="inherit"
              />
            ) : (
              "Confirm Cancellation"
            )}
          </Button>
        </DialogActions>
      </Dialog>

      {/* NOTIFICATION */}

      <Snackbar
        open={notification.open}
        autoHideDuration={4000}
        onClose={() =>
          setNotification((prev) => ({
            ...prev,
            open: false,
          }))
        }
      >
        <Alert
          severity={notification.severity}
          variant="filled"
          onClose={() =>
            setNotification((prev) => ({
              ...prev,
              open: false,
            }))
          }
        >
          {notification.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}

