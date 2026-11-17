import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import axios from "axios";
import { useRouter } from "next/router";

import {
  Box,
  Typography,
  Card,
  CardContent,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  AppBar,
  Toolbar,
  IconButton,
  Avatar,
  Divider,
  Button,
  TextField,
  InputAdornment,
  Chip,
  CircularProgress,
  Alert,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  MenuItem,
  Tooltip,
  Snackbar,
  useMediaQuery,
  useTheme,
  Paper,
} from "@mui/material";

import {
  Dashboard,
  People,
  MedicalServices,
  CalendarMonth,
  LocalHospital,
  Analytics,
  Logout,
  Menu as MenuIcon,
  Search,
  Refresh,
  Visibility,
  Edit,
  Delete,
  Close,
  Person,
  Email,
  Phone,
  Cake,
  Bloodtype,
  AccessTime,
  EventAvailable,
  PendingActions,
  CheckCircle,
  Cancel,
  AssignmentInd,
  Emergency,
  FilterList,
  MedicalInformation,
} from "@mui/icons-material";

// =====================================================
// CONFIGURATION
// =====================================================

const API = "http://localhost:5000";

const DRAWER_WIDTH = 270;

const initialStats = {
  totalAppointments: 0,
  pendingAppointments: 0,
  confirmedAppointments: 0,
  completedAppointments: 0,
  cancelledAppointments: 0,
};

const statusStyles = {
  Pending: {
    color: "#B45309",
    bg: "#FEF3C7",
  },
  Confirmed: {
    color: "#15803D",
    bg: "#DCFCE7",
  },
  Completed: {
    color: "#1D4ED8",
    bg: "#DBEAFE",
  },
  Cancelled: {
    color: "#B91C1C",
    bg: "#FEE2E2",
  },
};

// =====================================================
// HELPER FUNCTIONS
// =====================================================

const getInitial = (name) =>
  name?.trim()?.charAt(0)?.toUpperCase() || "P";

const getHospitalName = (hospital) => {
  if (!hospital) return "Not specified";

  if (typeof hospital === "string") return hospital;

  return hospital.name || hospital.hospitalName || "Not specified";
};

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getDateInputValue = (value) => {
  if (!value) return "";

  if (
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    return value;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

// =====================================================
// STAT CARD
// =====================================================

function StatCard({
  title,
  value,
  subtitle,
  icon,
  color,
  bg,
}) {
  return (
    <Card
      elevation={0}
      sx={{
        height: "100%",
        minWidth: 0,
        minHeight: 145,
        border: "1px solid #E8EDF5",
        borderRadius: 3,
        boxShadow: "0 3px 12px rgba(15,23,42,0.035)",
        transition: "0.25s",

        "&:hover": {
          transform: "translateY(-4px)",
          boxShadow: "0 10px 25px rgba(15,23,42,0.08)",
        },
      }}
    >
      <CardContent
        sx={{
          p: 2.5,
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1,
          "&:last-child": {
            pb: 2.5,
          },
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography
            fontSize={13}
            fontWeight={600}
            color="#64748B"
          >
            {title}
          </Typography>

          <Typography
            fontSize={30}
            fontWeight={800}
            color="#172B4D"
            mt={1}
            lineHeight={1.2}
          >
            {value}
          </Typography>

          <Typography
            fontSize={11}
            color="#94A3B8"
            mt={1}
          >
            {subtitle}
          </Typography>
        </Box>

        <Box
          sx={{
            width: 46,
            height: 46,
            minWidth: 46,
            borderRadius: 2.5,
            bgcolor: bg,
            color,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {icon}
        </Box>
      </CardContent>
    </Card>
  );
}

// =====================================================
// SECTION HEADING
// =====================================================

function SectionTitle({ title, subtitle }) {
  return (
    <Box mb={2.5}>
      <Typography
        fontSize={19}
        fontWeight={800}
        color="#172B4D"
      >
        {title}
      </Typography>

      <Typography
        fontSize={13}
        color="#64748B"
        mt={0.5}
      >
        {subtitle}
      </Typography>
    </Box>
  );
}

// =====================================================
// STATUS BADGE
// =====================================================

function StatusBadge({ status }) {
  const style =
    statusStyles[status] || statusStyles.Pending;

  return (
    <Chip
      label={status || "Pending"}
      size="small"
      sx={{
        minWidth: 90,
        height: 27,
        fontWeight: 700,
        fontSize: 11,
        color: style.color,
        bgcolor: style.bg,
        borderRadius: 2,
      }}
    />
  );
}

// =====================================================
// INFORMATION ROW
// =====================================================

function InformationRow({ icon, label, value }) {
  return (
    <Box
      display="flex"
      alignItems="center"
      gap={1.5}
    >
      <Box
        sx={{
          width: 38,
          height: 38,
          minWidth: 38,
          borderRadius: 2,
          bgcolor: "#EFF6FF",
          color: "#2563EB",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {icon}
      </Box>

      <Box sx={{ minWidth: 0 }}>
        <Typography fontSize={11} color="#94A3B8">
          {label}
        </Typography>

        <Typography
          fontSize={13}
          fontWeight={600}
          color="#334155"
          sx={{ overflowWrap: "anywhere" }}
        >
          {value || "Not available"}
        </Typography>
      </Box>
    </Box>
  );
}

// =====================================================
// MAIN COMPONENT
// =====================================================

export default function AdminAppointments() {
  const router = useRouter();

  const theme = useTheme();

  const isMobile = useMediaQuery(
    theme.breakpoints.down("md")
  );

  // ---------------------------------------------------
  // STATES
  // ---------------------------------------------------

  const [mobileOpen, setMobileOpen] = useState(false);

  const [appointments, setAppointments] = useState([]);

  const [doctors, setDoctors] = useState([]);

  const [statistics, setStatistics] = useState(initialStats);

  const [loading, setLoading] = useState(true);

  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");

  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] = useState("All");

  const [specialistFilter, setSpecialistFilter] = useState("All");

  const [dateFilter, setDateFilter] = useState("");

  const [selectedAppointment, setSelectedAppointment] =
    useState(null);

  const [detailsOpen, setDetailsOpen] = useState(false);

  const [assignOpen, setAssignOpen] = useState(false);

  const [selectedDoctor, setSelectedDoctor] = useState("");

  const [saving, setSaving] = useState(false);

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  // ---------------------------------------------------
  // NOTIFICATION
  // ---------------------------------------------------

  const showMessage = (
    message,
    severity = "success"
  ) => {
    setSnackbar({
      open: true,
      message,
      severity,
    });
  };

  const closeSnackbar = () => {
    setSnackbar((previous) => ({
      ...previous,
      open: false,
    }));
  };

  // ---------------------------------------------------
  // FETCH APPOINTMENTS
  // ---------------------------------------------------

  const fetchAppointments = useCallback(
    async (showLoader = true) => {
      if (showLoader) {
        setLoading(true);
      } else {
        setRefreshing(true);
      }

      setError("");

      try {
        const response = await axios.get(
          `${API}/admin/appointments`
        );

        if (!response.data.success) {
          throw new Error(
            response.data.message ||
              "Unable to load appointments"
          );
        }

        setAppointments(
          response.data.appointments || []
        );

        setStatistics({
          ...initialStats,
          ...response.data.statistics,
        });

      } catch (err) {
        console.error("Appointment error:", err);

        setError(
          err.response?.data?.message ||
            err.message ||
            "Unable to connect to backend"
        );

      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    []
  );

  // ---------------------------------------------------
  // FETCH DOCTORS
  // ---------------------------------------------------

  const fetchDoctors = useCallback(async () => {
    try {
      const response = await axios.get(
        `${API}/admin/appointments/doctors`
      );

      if (response.data.success) {
        setDoctors(response.data.doctors || []);
      }
    } catch (err) {
      console.error("Doctor fetch error:", err);
    }
  }, []);

  useEffect(() => {
    fetchAppointments();
    fetchDoctors();
  }, [fetchAppointments, fetchDoctors]);

  // ---------------------------------------------------
  // FILTER SPECIALISTS
  // ---------------------------------------------------

  const specialists = useMemo(() => {
    return [
      ...new Set(
        appointments
          .map((a) => a.specialist)
          .filter(Boolean)
      ),
    ];
  }, [appointments]);

  // ---------------------------------------------------
  // FILTER APPOINTMENTS
  // ---------------------------------------------------

  const filteredAppointments = useMemo(() => {
    return appointments.filter((appointment) => {
      const query = search.trim().toLowerCase();

      const patientName =
        appointment.patientName ||
        appointment.patient?.name ||
        "";

      const doctorName =
        appointment.doctor?.name || "";

      const patientId =
        appointment.patientId ||
        appointment.patient?.patientId ||
        "";

      const appointmentId = String(
        appointment._id || ""
      );

      const matchesSearch =
        !query ||
        patientName.toLowerCase().includes(query) ||
        doctorName.toLowerCase().includes(query) ||
        String(patientId).toLowerCase().includes(query) ||
        appointmentId.toLowerCase().includes(query) ||
        String(appointment.specialist || "")
          .toLowerCase()
          .includes(query);

      const matchesStatus =
        statusFilter === "All" ||
        appointment.status === statusFilter;

      const matchesSpecialist =
        specialistFilter === "All" ||
        appointment.specialist === specialistFilter;

      const matchesDate =
        !dateFilter ||
        getDateInputValue(
          appointment.appointmentDate
        ) === dateFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesSpecialist &&
        matchesDate
      );
    });
  }, [
    appointments,
    search,
    statusFilter,
    specialistFilter,
    dateFilter,
  ]);

  // ---------------------------------------------------
  // UPDATE APPOINTMENT STATUS
  // ---------------------------------------------------

  const updateStatus = async (appointment, status) => {
    try {
      setSaving(true);

      const response = await axios.patch(
        `${API}/admin/appointments/${appointment._id}`,
        { status }
      );

      if (!response.data.success) {
        throw new Error(response.data.message);
      }

      showMessage(
        `Appointment ${status.toLowerCase()} successfully`
      );

      setDetailsOpen(false);

      await fetchAppointments(false);

    } catch (err) {
      showMessage(
        err.response?.data?.message ||
          err.message ||
          "Unable to update appointment",
        "error"
      );

    } finally {
      setSaving(false);
    }
  };

  // ---------------------------------------------------
  // VIEW APPOINTMENT
  // ---------------------------------------------------

  const handleView = (appointment) => {
    setSelectedAppointment(appointment);
    setDetailsOpen(true);
  };

  // ---------------------------------------------------
  // ASSIGN DOCTOR
  // ---------------------------------------------------

  const handleAssign = (appointment) => {
    setSelectedAppointment(appointment);

    setSelectedDoctor(
      appointment.doctor?.doctorId || ""
    );

    setAssignOpen(true);
  };

  const assignDoctor = async () => {
    if (!selectedAppointment || !selectedDoctor) {
      showMessage("Please select a doctor", "warning");
      return;
    }

    try {
      setSaving(true);

      const response = await axios.patch(
        `${API}/admin/appointments/${selectedAppointment._id}`,
        {
          doctorId: selectedDoctor,
        }
      );

      if (!response.data.success) {
        throw new Error(response.data.message);
      }

      setAssignOpen(false);

      showMessage("Doctor assigned successfully");

      await fetchAppointments(false);

    } catch (err) {
      showMessage(
        err.response?.data?.message ||
          err.message ||
          "Doctor assignment failed",
        "error"
      );

    } finally {
      setSaving(false);
    }
  };

  // ---------------------------------------------------
  // SIDEBAR
  // ---------------------------------------------------

  const menuItems = [
    {
      title: "Dashboard",
      icon: <Dashboard />,
      route: "/admin/dashboard",
    },
    {
      title: "Doctor Management",
      icon: <MedicalServices />,
      route: "/Adddoctors",
    },
    {
      title: "Patient Management",
      icon: <People />,
      route: "/admin/patients",
    },
    {
      title: "Appointments",
      icon: <CalendarMonth />,
      route: "/admin/appointments",
    },
    {
      title: "Emergency Management",
      icon: <Emergency />,
      route: "/admin/emergencies",
    },
    {
      title: "Hospital Management",
      icon: <LocalHospital />,
      route: "/admin/hospitals",
    },
    {
      title: "Reports & Analytics",
      icon: <Analytics />,
      route: "/admin/reports",
    },
  ];

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("role");
    router.push("/login");
  };

  // ---------------------------------------------------
  // SIDEBAR CONTENT
  // ---------------------------------------------------

  const drawerContent = (
    <Box
      sx={{
        height: "100%",
        bgcolor: "#101B32",
        color: "#FFFFFF",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Box
        sx={{
          px: 3,
          py: 3.5,
          display: "flex",
          alignItems: "center",
          gap: 1.5,
        }}
      >
        <Box
          sx={{
            width: 46,
            height: 46,
            borderRadius: 2.5,
            bgcolor: "#2563EB",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <MedicalServices sx={{ fontSize: 28 }} />
        </Box>

        <Box>
          <Typography fontWeight={800} fontSize={20}>
            CareBridge
          </Typography>

          <Typography
            fontSize={11}
            color="#94A3B8"
            letterSpacing={1.2}
          >
            ADMIN PORTAL
          </Typography>
        </Box>
      </Box>

      <Divider sx={{ borderColor: "#29364C" }} />

      <Box sx={{ px: 2, pt: 3 }}>
        <Typography
          fontSize={11}
          fontWeight={800}
          color="#64748B"
          sx={{
            px: 2,
            mb: 2,
            letterSpacing: 1,
          }}
        >
          MAIN MENU
        </Typography>

        <List sx={{ p: 0 }}>
          {menuItems.map((item) => (
            <ListItem
              key={item.title}
              disablePadding
              sx={{ mb: 0.8 }}
            >
              <ListItemButton
                selected={item.title === "Appointments"}
                onClick={() => {
                  setMobileOpen(false);
                  router.push(item.route);
                }}
                sx={{
                  borderRadius: 2.5,
                  py: 1.5,
                  px: 2,
                  color: "#CBD5E1",

                  "&.Mui-selected": {
                    bgcolor: "#2563EB",
                    color: "#FFFFFF",
                  },

                  "&.Mui-selected:hover": {
                    bgcolor: "#1D4ED8",
                  },

                  "&:hover": {
                    bgcolor: "#1E2B43",
                  },
                }}
              >
                <ListItemIcon
                  sx={{
                    color: "inherit",
                    minWidth: 42,
                  }}
                >
                  {item.icon}
                </ListItemIcon>

                <ListItemText
                  primary={item.title}
                  primaryTypographyProps={{
                    fontSize: 13,
                    fontWeight: 600,
                  }}
                />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      </Box>

      <Box sx={{ flexGrow: 1 }} />

      <Box sx={{ p: 2.5 }}>
        <Divider
          sx={{
            borderColor: "#29364C",
            mb: 2.5,
          }}
        />

        <Box
          display="flex"
          alignItems="center"
          gap={1.5}
          mb={2}
        >
          <Avatar sx={{ bgcolor: "#2563EB" }}>
            A
          </Avatar>

          <Box>
            <Typography fontSize={13} fontWeight={700}>
              CareBridge Admin
            </Typography>

            <Typography fontSize={11} color="#94A3B8">
              Administrator
            </Typography>
          </Box>
        </Box>

        <Button
          fullWidth
          startIcon={<Logout />}
          onClick={handleLogout}
          sx={{
            color: "#FCA5A5",
            justifyContent: "flex-start",
            textTransform: "none",
          }}
        >
          Logout
        </Button>
      </Box>
    </Box>
  );

  // ---------------------------------------------------
  // LOADING SCREEN
  // ---------------------------------------------------

  if (loading) {
    return (
      <Box
        minHeight="100vh"
        display="flex"
        justifyContent="center"
        alignItems="center"
        bgcolor="#F4F7FB"
      >
        <Stack alignItems="center" spacing={2}>
          <CircularProgress />

          <Typography color="#64748B">
            Loading appointments...
          </Typography>
        </Stack>
      </Box>
    );
  }

  // =====================================================
  // MAIN PAGE
  // =====================================================

  return (
    <Box
      sx={{
        display: "flex",
        minHeight: "100vh",
        bgcolor: "#F4F7FB",
      }}
    >
      {/* SIDEBAR */}

      <Drawer
        variant={isMobile ? "temporary" : "permanent"}
        open={isMobile ? mobileOpen : true}
        onClose={() => setMobileOpen(false)}
        sx={{
          width: isMobile ? undefined : DRAWER_WIDTH,
          flexShrink: 0,

          "& .MuiDrawer-paper": {
            width: DRAWER_WIDTH,
            boxSizing: "border-box",
            border: "none",
            bgcolor: "#101B32",
          },
        }}
      >
        {drawerContent}
      </Drawer>

      {/* MAIN CONTENT */}

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          minWidth: 0,
        }}
      >
        {/* TOP NAVIGATION */}

        <AppBar
          position="sticky"
          elevation={0}
          sx={{
            bgcolor: "rgba(255,255,255,0.97)",
            color: "#172B4D",
            borderBottom: "1px solid #E5EAF2",
            backdropFilter: "blur(12px)",
          }}
        >
          <Toolbar
            sx={{
              minHeight: "76px !important",
              px: { xs: 2, md: 4 },
              justifyContent: "space-between",
            }}
          >
            <Box
              display="flex"
              alignItems="center"
              gap={1.5}
            >
              {isMobile && (
                <IconButton
                  onClick={() => setMobileOpen(true)}
                >
                  <MenuIcon />
                </IconButton>
              )}

              <Box>
                <Typography fontSize={20} fontWeight={800}>
                  Appointment Management
                </Typography>

                <Typography fontSize={12} color="#94A3B8">
                  CareBridge / Appointments
                </Typography>
              </Box>
            </Box>

            <Box display="flex" alignItems="center" gap={1}>
              <Tooltip title="Refresh appointments">
                <span>
                  <IconButton
                    onClick={() => fetchAppointments(false)}
                    disabled={refreshing}
                  >
                    {refreshing ? (
                      <CircularProgress size={22} />
                    ) : (
                      <Refresh />
                    )}
                  </IconButton>
                </span>
              </Tooltip>

              <Avatar sx={{ bgcolor: "#2563EB" }}>
                A
              </Avatar>
            </Box>
          </Toolbar>
        </AppBar>

        {/* PAGE CONTENT */}

        <Box
          sx={{
            width: "100%",
            maxWidth: 1700,
            mx: "auto",
            p: {
              xs: 2,
              sm: 3,
              lg: 4,
            },
            boxSizing: "border-box",
          }}
        >
          {/* PAGE HEADER */}

          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            flexWrap="wrap"
            gap={2}
            mb={4}
          >
            <Box>
              <Typography
                variant="h5"
                fontWeight={800}
                color="#172B4D"
              >
                Appointment Directory
              </Typography>

              <Typography
                fontSize={14}
                color="#64748B"
                mt={0.8}
              >
                Monitor, manage and coordinate patient appointments.
              </Typography>
            </Box>

            <Button
              variant="outlined"
              startIcon={
                refreshing ? (
                  <CircularProgress size={16} />
                ) : (
                  <Refresh />
                )
              }
              onClick={() => fetchAppointments(false)}
              disabled={refreshing}
              sx={{
                height: 40,
                px: 2,
                borderRadius: 2,
                textTransform: "none",
                fontWeight: 700,
              }}
            >
              Refresh
            </Button>
          </Box>

          {/* ERROR */}

          {error && (
            <Alert
              severity="error"
              sx={{ mb: 3 }}
              action={
                <Button
                  color="inherit"
                  size="small"
                  onClick={() => fetchAppointments(true)}
                >
                  Retry
                </Button>
              }
            >
              {error}
            </Alert>
          )}

          {/* STATISTICS */}

          <Box mb={4}>
            <SectionTitle
              title="Appointment Overview"
              subtitle="Summary of appointment activity"
            />

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  sm: "repeat(2, 1fr)",
                  md: "repeat(3, 1fr)",
                  xl: "repeat(5, 1fr)",
                },
                gap: 2.5,
              }}
            >
              <StatCard
                title="Total Appointments"
                value={statistics.totalAppointments}
                subtitle="All booking records"
                icon={<CalendarMonth />}
                color="#2563EB"
                bg="#DBEAFE"
              />

              <StatCard
                title="Pending"
                value={statistics.pendingAppointments}
                subtitle="Awaiting confirmation"
                icon={<PendingActions />}
                color="#D97706"
                bg="#FEF3C7"
              />

              <StatCard
                title="Confirmed"
                value={statistics.confirmedAppointments}
                subtitle="Approved bookings"
                icon={<EventAvailable />}
                color="#059669"
                bg="#D1FAE5"
              />

              <StatCard
                title="Completed"
                value={statistics.completedAppointments}
                subtitle="Completed consultations"
                icon={<CheckCircle />}
                color="#2563EB"
                bg="#DBEAFE"
              />

              <StatCard
                title="Cancelled"
                value={statistics.cancelledAppointments}
                subtitle="Cancelled bookings"
                icon={<Cancel />}
                color="#DC2626"
                bg="#FEE2E2"
              />
            </Box>
          </Box>

          {/* APPOINTMENT TABLE */}

          <Card
            elevation={0}
            sx={{
              border: "1px solid #E5EAF2",
              borderRadius: 3,
              bgcolor: "#FFFFFF",
              boxShadow: "0 4px 16px rgba(15,23,42,0.04)",
            }}
          >
            {/* TABLE HEADER */}

            <Box
              p={{ xs: 2, md: 3 }}
              display="flex"
              justifyContent="space-between"
              alignItems="center"
              flexWrap="wrap"
              gap={2}
            >
              <Box>
                <Typography
                  fontSize={19}
                  fontWeight={800}
                  color="#172B4D"
                >
                  All Appointments
                </Typography>

                <Typography
                  fontSize={13}
                  color="#64748B"
                  mt={0.5}
                >
                  Search, filter and manage appointment records.
                </Typography>
              </Box>

              <Chip
                label={`${filteredAppointments.length} Records`}
                color="primary"
                variant="outlined"
                sx={{
                  fontWeight: 700,
                  bgcolor: "#EFF6FF",
                }}
              />
            </Box>

            <Divider />

            {/* FILTER TOOLBAR */}

            <Box
              sx={{
                p: { xs: 2, md: 3 },
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  sm: "repeat(2, minmax(0, 1fr))",
                  lg: "minmax(220px, 2fr) repeat(3, minmax(130px, 1fr)) auto",
                },
                gap: 1.5,
                alignItems: "center",
              }}
            >
              <TextField
                fullWidth
                size="small"
                placeholder="Search patient, doctor or ID"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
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
                fullWidth
                size="small"
                label="Status"
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value)
                }
              >
                <MenuItem value="All">All Statuses</MenuItem>
                <MenuItem value="Pending">Pending</MenuItem>
                <MenuItem value="Confirmed">Confirmed</MenuItem>
                <MenuItem value="Completed">Completed</MenuItem>
                <MenuItem value="Cancelled">Cancelled</MenuItem>
              </TextField>

              <TextField
                select
                fullWidth
                size="small"
                label="Specialist"
                value={specialistFilter}
                onChange={(e) =>
                  setSpecialistFilter(e.target.value)
                }
              >
                <MenuItem value="All">All Specialists</MenuItem>

                {specialists.map((specialist) => (
                  <MenuItem
                    key={specialist}
                    value={specialist}
                  >
                    {specialist}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                fullWidth
                size="small"
                type="date"
                label="Appointment Date"
                value={dateFilter}
                onChange={(e) =>
                  setDateFilter(e.target.value)
                }
                InputLabelProps={{
                  shrink: true,
                }}
              />

              <Button
                variant="outlined"
                startIcon={<FilterList />}
                onClick={() => {
                  setSearch("");
                  setStatusFilter("All");
                  setSpecialistFilter("All");
                  setDateFilter("");
                }}
                sx={{
                  height: 40,
                  px: 2,
                  borderRadius: 2,
                  textTransform: "none",
                  whiteSpace: "nowrap",
                }}
              >
                Clear
              </Button>
            </Box>

            {/* RESULT COUNT */}

            <Box
              px={{ xs: 2, md: 3 }}
              pb={2}
            >
              <Typography
                fontSize={12}
                color="#64748B"
              >
                Showing{" "}
                <strong>{filteredAppointments.length}</strong>{" "}
                of <strong>{appointments.length}</strong>{" "}
                appointments
              </Typography>
            </Box>

            {/* APPOINTMENT TABLE */}

            <TableContainer
              sx={{
                width: "100%",
                px: { xs: 1, md: 3 },
                pb: 3,
                overflowX: "auto",

                "&::-webkit-scrollbar": {
                  height: 7,
                },

                "&::-webkit-scrollbar-thumb": {
                  bgcolor: "#CBD5E1",
                  borderRadius: 10,
                },
              }}
            >
              <Table
                sx={{
                  minWidth: 1050,

                  "& .MuiTableCell-root": {
                    borderColor: "#EDF1F6",
                    px: 2,
                    py: 2,
                    fontSize: 12,
                    whiteSpace: "nowrap",
                  },

                  "& .MuiTableHead-root .MuiTableCell-root": {
                    bgcolor: "#F1F5F9",
                    color: "#475569",
                    fontWeight: 800,
                  },

                  "& .MuiTableBody-root .MuiTableRow-root:hover": {
                    bgcolor: "#F8FAFC",
                  },
                }}
              >
                <TableHead>
                  <TableRow>
                    <TableCell>Appointment</TableCell>
                    <TableCell>Patient</TableCell>
                    <TableCell>Doctor</TableCell>
                    <TableCell>Specialist</TableCell>
                    <TableCell>Hospital</TableCell>
                    <TableCell>Schedule</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell align="center">Actions</TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {filteredAppointments.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} align="center">
                        <Box py={7}>
                          <CalendarMonth
                            sx={{
                              fontSize: 48,
                              color: "#CBD5E1",
                              mb: 1,
                            }}
                          />

                          <Typography
                            fontWeight={700}
                            color="#475569"
                          >
                            No appointments found
                          </Typography>

                          <Typography
                            fontSize={12}
                            color="#94A3B8"
                            mt={0.5}
                          >
                            Try changing your search or filters.
                          </Typography>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredAppointments.map((appointment) => {
                      const patientName =
                        appointment.patientName ||
                        appointment.patient?.name ||
                        "Patient details unavailable";

                      const patientId =
                        appointment.patientId ||
                        appointment.patient?.patientId ||
                        "—";

                      return (
                        <TableRow
                          hover
                          key={appointment._id}
                        >
                          {/* APPOINTMENT */}

                          <TableCell>
                            <Typography
                              fontWeight={800}
                              color="#2563EB"
                              fontSize={12}
                            >
                              {String(appointment._id)
                                .slice(-8)
                                .toUpperCase()}
                            </Typography>

                            <Typography
                              fontSize={11}
                              color="#94A3B8"
                              mt={0.5}
                            >
                              {appointment.disease || "Consultation"}
                            </Typography>
                          </TableCell>

                          {/* PATIENT */}

                          <TableCell>
                            <Box
                              display="flex"
                              alignItems="center"
                              gap={1.2}
                            >
                              <Avatar
                                sx={{
                                  width: 36,
                                  height: 36,
                                  bgcolor: "#DBEAFE",
                                  color: "#2563EB",
                                  fontSize: 13,
                                  fontWeight: 700,
                                }}
                              >
                                {getInitial(patientName)}
                              </Avatar>

                              <Box sx={{ minWidth: 0 }}>
                                <Typography
                                  fontSize={12}
                                  fontWeight={700}
                                  color="#172B4D"
                                >
                                  {patientName}
                                </Typography>

                                <Typography
                                  fontSize={11}
                                  color="#94A3B8"
                                >
                                  {patientId}
                                </Typography>
                              </Box>
                            </Box>
                          </TableCell>

                          {/* DOCTOR */}

                          <TableCell>
                            <Typography
                              fontSize={12}
                              fontWeight={700}
                              color="#334155"
                            >
                              {appointment.doctor?.name ||
                                "Not assigned"}
                            </Typography>

                            <Typography
                              fontSize={11}
                              color="#94A3B8"
                            >
                              {appointment.doctor?.doctorId || "—"}
                            </Typography>
                          </TableCell>

                          {/* SPECIALIST */}

                          <TableCell>
                            {appointment.specialist || "—"}
                          </TableCell>

                          {/* HOSPITAL */}

                          <TableCell>
                            <Typography
                              fontSize={12}
                              maxWidth={180}
                              sx={{
                                whiteSpace: "normal",
                                lineHeight: 1.5,
                              }}
                            >
                              {getHospitalName(
                                appointment.hospital
                              )}
                            </Typography>
                          </TableCell>

                          {/* SCHEDULE */}

                          <TableCell>
                            <Typography
                              fontWeight={700}
                              fontSize={12}
                            >
                              {formatDate(
                                appointment.appointmentDate
                              )}
                            </Typography>

                            <Box
                              display="flex"
                              alignItems="center"
                              gap={0.5}
                              mt={0.5}
                            >
                              <AccessTime
                                sx={{
                                  fontSize: 13,
                                  color: "#94A3B8",
                                }}
                              />

                              <Typography
                                fontSize={11}
                                color="#64748B"
                              >
                                {appointment.appointmentTime || "—"}
                              </Typography>
                            </Box>
                          </TableCell>

                          {/* STATUS */}

                          <TableCell>
                            <StatusBadge
                              status={appointment.status}
                            />
                          </TableCell>

                          {/* ACTIONS */}

                          <TableCell align="center">
                            <Stack
                              direction="row"
                              spacing={0.5}
                              justifyContent="center"
                            >
                              <Tooltip title="View appointment">
                                <IconButton
                                  size="small"
                                  color="primary"
                                  onClick={() =>
                                    handleView(appointment)
                                  }
                                >
                                  <Visibility fontSize="small" />
                                </IconButton>
                              </Tooltip>

                              <Tooltip title="Assign doctor">
                                <IconButton
                                  size="small"
                                  color="success"
                                  onClick={() =>
                                    handleAssign(appointment)
                                  }
                                >
                                  <AssignmentInd fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            </Stack>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>

          {/* FOOTER */}

          <Box textAlign="center" mt={5} pb={2}>
            <Typography fontSize={12} color="#94A3B8">
              © 2026 CareBridge. Admin Management Portal.
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* =================================================
          APPOINTMENT DETAILS DIALOG
      ================================================= */}

      <Dialog
        open={detailsOpen}
        onClose={() => !saving && setDetailsOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontWeight: 800,
          }}
        >
          Appointment Details

          <IconButton
            onClick={() => setDetailsOpen(false)}
          >
            <Close />
          </IconButton>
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
                    width: 55,
                    height: 55,
                    bgcolor: "#DBEAFE",
                    color: "#2563EB",
                  }}
                >
                  <CalendarMonth />
                </Avatar>

                <Box>
                  <Typography
                    fontWeight={800}
                    fontSize={18}
                    color="#172B4D"
                  >
                    Appointment #
                    {String(selectedAppointment._id)
                      .slice(-8)
                      .toUpperCase()}
                  </Typography>

                  <StatusBadge
                    status={selectedAppointment.status}
                  />
                </Box>
              </Box>

              <Divider sx={{ mb: 3 }} />

              <Typography
                fontWeight={800}
                mb={2}
                color="#172B4D"
              >
                Patient Information
              </Typography>

              <Grid container spacing={2.5}>
                <Grid item xs={12} sm={6}>
                  <InformationRow
                    icon={<Person fontSize="small" />}
                    label="Patient Name"
                    value={
                      selectedAppointment.patientName ||
                      selectedAppointment.patient?.name
                    }
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <InformationRow
                    icon={<MedicalInformation fontSize="small" />}
                    label="Patient ID"
                    value={
                      selectedAppointment.patientId ||
                      selectedAppointment.patient?.patientId
                    }
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <InformationRow
                    icon={<Email fontSize="small" />}
                    label="Email"
                    value={
                      selectedAppointment.patient?.email ||
                      selectedAppointment.patientEmail
                    }
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <InformationRow
                    icon={<Phone fontSize="small" />}
                    label="Phone"
                    value={
                      selectedAppointment.patient?.phone
                    }
                  />
                </Grid>
              </Grid>

              <Divider sx={{ my: 3 }} />

              <Typography
                fontWeight={800}
                mb={2}
                color="#172B4D"
              >
                Appointment Information
              </Typography>

              <Grid container spacing={2.5}>
                <Grid item xs={12} sm={6}>
                  <InformationRow
                    icon={<MedicalServices fontSize="small" />}
                    label="Doctor"
                    value={
                      selectedAppointment.doctor?.name
                    }
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <InformationRow
                    icon={<MedicalInformation fontSize="small" />}
                    label="Specialist"
                    value={selectedAppointment.specialist}
                  />
                </Grid>

                <Grid item xs={12}>
                  <InformationRow
                    icon={<LocalHospital fontSize="small" />}
                    label="Hospital"
                    value={getHospitalName(
                      selectedAppointment.hospital
                    )}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <InformationRow
                    icon={<CalendarMonth fontSize="small" />}
                    label="Appointment Date"
                    value={formatDate(
                      selectedAppointment.appointmentDate
                    )}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <InformationRow
                    icon={<AccessTime fontSize="small" />}
                    label="Appointment Time"
                    value={
                      selectedAppointment.appointmentTime
                    }
                  />
                </Grid>
              </Grid>

              {selectedAppointment.notes && (
                <Paper
                  elevation={0}
                  sx={{
                    mt: 3,
                    p: 2,
                    bgcolor: "#F8FAFC",
                    border: "1px solid #E5EAF2",
                    borderRadius: 2,
                  }}
                >
                  <Typography
                    fontWeight={800}
                    mb={1}
                  >
                    Notes
                  </Typography>

                  <Typography
                    fontSize={13}
                    color="#64748B"
                  >
                    {selectedAppointment.notes}
                  </Typography>
                </Paper>
              )}
            </Box>
          )}
        </DialogContent>

        <DialogActions
          sx={{
            p: 2.5,
            flexWrap: "wrap",
            gap: 1,
          }}
        >
          {selectedAppointment?.status === "Pending" && (
            <Button
              variant="contained"
              color="success"
              disabled={saving}
              onClick={() =>
                updateStatus(
                  selectedAppointment,
                  "Confirmed"
                )
              }
            >
              Confirm Appointment
            </Button>
          )}

          {selectedAppointment?.status === "Confirmed" && (
            <Button
              variant="contained"
              color="primary"
              disabled={saving}
              onClick={() =>
                updateStatus(
                  selectedAppointment,
                  "Completed"
                )
              }
            >
              Mark Completed
            </Button>
          )}

          {["Pending", "Confirmed"].includes(
            selectedAppointment?.status
          ) && (
            <Button
              variant="outlined"
              color="error"
              disabled={saving}
              onClick={() =>
                updateStatus(
                  selectedAppointment,
                  "Cancelled"
                )
              }
            >
              Cancel Appointment
            </Button>
          )}

          <Button
            color="inherit"
            onClick={() => setDetailsOpen(false)}
            disabled={saving}
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/* =================================================
          ASSIGN DOCTOR DIALOG
      ================================================= */}

      <Dialog
        open={assignOpen}
        onClose={() => !saving && setAssignOpen(false)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontWeight: 800,
          }}
        >
          Assign Doctor

          <IconButton
            onClick={() => setAssignOpen(false)}
          >
            <Close />
          </IconButton>
        </DialogTitle>

        <DialogContent dividers>
          <Typography
            fontSize={13}
            color="#64748B"
            mb={2}
          >
            Select a doctor to assign to this appointment.
          </Typography>

          <TextField
            select
            fullWidth
            label="Select Doctor"
            value={selectedDoctor}
            onChange={(e) =>
              setSelectedDoctor(e.target.value)
            }
          >
            {doctors.map((doctor) => (
              <MenuItem
                key={doctor.doctorId}
                value={doctor.doctorId}
              >
                {doctor.name} — {doctor.specialization}
              </MenuItem>
            ))}
          </TextField>

          {doctors.length === 0 && (
            <Alert severity="warning" sx={{ mt: 2 }}>
              No active doctors available.
            </Alert>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <Button
            onClick={() => setAssignOpen(false)}
            disabled={saving}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={assignDoctor}
            disabled={saving || !selectedDoctor}
          >
            {saving ? "Saving..." : "Assign Doctor"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* SNACKBAR */}

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3500}
        onClose={closeSnackbar}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
      >
        <Alert
          severity={snackbar.severity}
          variant="filled"
          onClose={closeSnackbar}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}