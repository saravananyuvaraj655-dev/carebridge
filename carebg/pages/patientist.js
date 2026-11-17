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
  Grid,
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
  PersonAdd,
  Visibility,
  Edit,
  Delete,
  Close,
  Female,
  Male,
  Bloodtype,
  Person,
  Email,
  Phone,
  Cake,
  History,
  FilterList,
  ArrowForward,
  Emergency,
  Groups,
  PersonSearch,
} from "@mui/icons-material";

// =====================================================
// CONFIGURATION
// =====================================================

const API_BASE = "http://localhost:5000";

const DRAWER_WIDTH = 270;

const emptyForm = {
  name: "",
  email: "",
  phone: "",
  age: "",
  gender: "",
  bloodGroup: "",
  medicalHistory: "",
};

// =====================================================
// HELPERS
// =====================================================

const formatDate = (value) => {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getInitial = (name) => {
  return name?.trim()?.charAt(0)?.toUpperCase() || "P";
};

// =====================================================
// REUSABLE STATISTICS CARD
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
        width: "100%",
        minWidth: 0,
        minHeight: 145,
        height: "100%",

        border: "1px solid #E8EDF5",
        borderRadius: "14px",

        bgcolor: "#FFFFFF",

        boxShadow: "0 3px 12px rgba(15,23,42,0.035)",

        transition: "all 0.25s ease",

        "&:hover": {
          transform: "translateY(-4px)",
          boxShadow: "0 10px 25px rgba(15,23,42,0.08)",
          borderColor: "#CBD5E1",
        },
      }}
    >
      <CardContent
        sx={{
          p: 2.5,

          "&:last-child": {
            pb: 2.5,
          },

          height: "100%",

          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 1,
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography
            fontSize={13}
            fontWeight={600}
            color="#64748B"
            sx={{ mb: 1 }}
          >
            {title}
          </Typography>

          <Typography
            fontSize={30}
            fontWeight={800}
            color="#172B4D"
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

            borderRadius: "12px",

            bgcolor: bg,
            color: color,

            display: "flex",
            justifyContent: "center",
            alignItems: "center",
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

      {subtitle && (
        <Typography
          fontSize={13}
          color="#64748B"
          mt={0.5}
        >
          {subtitle}
        </Typography>
      )}
    </Box>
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
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        {icon}
      </Box>

      <Box>
        <Typography
          fontSize={11}
          color="#94A3B8"
        >
          {label}
        </Typography>

        <Typography
          fontSize={13}
          fontWeight={600}
          color="#334155"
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

export default function AdminPatientManagement() {
  const router = useRouter();

  const theme = useTheme();

  const isMobile = useMediaQuery(
    theme.breakpoints.down("md")
  );

  // ---------------------------------------------------
  // STATES
  // ---------------------------------------------------

  const [mobileOpen, setMobileOpen] = useState(false);

  const [patients, setPatients] = useState([]);

  const [loading, setLoading] = useState(true);

  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");

  const [search, setSearch] = useState("");

  const [genderFilter, setGenderFilter] = useState("All");

  const [bloodFilter, setBloodFilter] = useState("All");

  const [selectedPatient, setSelectedPatient] = useState(null);

  const [viewOpen, setViewOpen] = useState(false);

  const [editOpen, setEditOpen] = useState(false);

  const [deleteOpen, setDeleteOpen] = useState(false);

  const [form, setForm] = useState(emptyForm);

  const [saving, setSaving] = useState(false);

  const [notification, setNotification] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  // ---------------------------------------------------
  // NOTIFICATION
  // ---------------------------------------------------

  const showNotification = (
    message,
    severity = "success"
  ) => {
    setNotification({
      open: true,
      message,
      severity,
    });
  };

  const closeNotification = () => {
    setNotification((previous) => ({
      ...previous,
      open: false,
    }));
  };

  // ---------------------------------------------------
  // FETCH PATIENTS
  // ---------------------------------------------------

  const fetchPatients = useCallback(
    async (showLoader = true) => {
      if (showLoader) {
        setLoading(true);
      } else {
        setRefreshing(true);
      }

      setError("");

      try {
        const response = await axios.get(
          `${API_BASE}/admin/patients`
        );

        if (!response.data.success) {
          throw new Error(
            response.data.message ||
              "Unable to fetch patients"
          );
        }

        setPatients(response.data.patients || []);

      } catch (err) {
        console.error("Patient fetch error:", err);

        setError(
          err.response?.data?.message ||
            err.message ||
            "Unable to connect to the backend."
        );

      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    []
  );

  useEffect(() => {
    fetchPatients();
  }, [fetchPatients]);

  // ---------------------------------------------------
  // PATIENT STATISTICS
  // ---------------------------------------------------

  const statistics = useMemo(() => {
    const total = patients.length;

    const male = patients.filter(
      (p) =>
        String(p.gender || "").toLowerCase() === "male"
    ).length;

    const female = patients.filter(
      (p) =>
        String(p.gender || "").toLowerCase() === "female"
    ).length;

    const withMedicalHistory = patients.filter(
      (p) =>
        String(p.medicalHistory || "").trim().length > 0
    ).length;

    const newPatients = patients.filter((p) => {
      if (!p.createdAt) return false;

      const created = new Date(p.createdAt);

      const now = new Date();

      return (
        created.getMonth() === now.getMonth() &&
        created.getFullYear() === now.getFullYear()
      );
    }).length;

    const bloodGroupRecords = patients.filter(
      (p) => Boolean(p.bloodGroup)
    ).length;

    return {
      total,
      male,
      female,
      withMedicalHistory,
      newPatients,
      bloodGroupRecords,
    };
  }, [patients]);

  // ---------------------------------------------------
  // SEARCH AND FILTER
  // ---------------------------------------------------

  const filteredPatients = useMemo(() => {
    return patients.filter((patient) => {
      const query = search.trim().toLowerCase();

      const matchesSearch =
        !query ||
        String(patient.patientId || "")
          .toLowerCase()
          .includes(query) ||
        String(patient.name || "")
          .toLowerCase()
          .includes(query) ||
        String(patient.email || "")
          .toLowerCase()
          .includes(query) ||
        String(patient.phone || "")
          .toLowerCase()
          .includes(query);

      const matchesGender =
        genderFilter === "All" ||
        String(patient.gender || "").toLowerCase() ===
          genderFilter.toLowerCase();

      const matchesBlood =
        bloodFilter === "All" ||
        String(patient.bloodGroup || "").toLowerCase() ===
          bloodFilter.toLowerCase();

      return (
        matchesSearch &&
        matchesGender &&
        matchesBlood
      );
    });
  }, [
    patients,
    search,
    genderFilter,
    bloodFilter,
  ]);

  // ---------------------------------------------------
  // VIEW PATIENT
  // ---------------------------------------------------

  const handleView = (patient) => {
    setSelectedPatient(patient);
    setViewOpen(true);
  };

  // ---------------------------------------------------
  // EDIT PATIENT
  // ---------------------------------------------------

  const handleEdit = (patient) => {
    setSelectedPatient(patient);

    setForm({
      name: patient.name || "",
      email: patient.email || "",
      phone: patient.phone ?? "",
      age: patient.age ?? "",
      gender: patient.gender || "",
      bloodGroup: patient.bloodGroup || "",
      medicalHistory: patient.medicalHistory || "",
    });

    setEditOpen(true);
  };

  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleUpdate = async () => {
    if (!selectedPatient) return;

    if (
      !form.name.trim() ||
      !form.email.trim()
    ) {
      showNotification(
        "Name and email are required.",
        "warning"
      );
      return;
    }

    if (
      form.age !== "" &&
      (Number(form.age) < 0 ||
        !Number.isFinite(Number(form.age)))
    ) {
      showNotification(
        "Please enter a valid age.",
        "warning"
      );
      return;
    }

    setSaving(true);

    try {
      const response = await axios.put(
        `${API_BASE}/admin/patients/${encodeURIComponent(
          selectedPatient.patientId
        )}`,
        {
          ...form,
          name: form.name.trim(),
          email: form.email.trim().toLowerCase(),
          phone: form.phone,
          age:
            form.age === ""
              ? ""
              : Number(form.age),
        }
      );

      if (!response.data.success) {
        throw new Error(response.data.message);
      }

      setPatients((previous) =>
        previous.map((patient) =>
          patient.patientId ===
          selectedPatient.patientId
            ? response.data.patient
            : patient
        )
      );

      setEditOpen(false);

      showNotification(
        "Patient updated successfully."
      );

    } catch (err) {
      showNotification(
        err.response?.data?.message ||
          err.message ||
          "Unable to update patient.",
        "error"
      );

    } finally {
      setSaving(false);
    }
  };

  // ---------------------------------------------------
  // DELETE PATIENT
  // ---------------------------------------------------

  const handleDelete = async () => {
    if (!selectedPatient) return;

    setSaving(true);

    try {
      const response = await axios.delete(
        `${API_BASE}/admin/patients/${encodeURIComponent(
          selectedPatient.patientId
        )}`
      );

      if (!response.data.success) {
        throw new Error(response.data.message);
      }

      setPatients((previous) =>
        previous.filter(
          (patient) =>
            patient.patientId !==
            selectedPatient.patientId
        )
      );

      setDeleteOpen(false);

      setSelectedPatient(null);

      showNotification(
        "Patient deleted successfully."
      );

    } catch (err) {
      showNotification(
        err.response?.data?.message ||
          err.message ||
          "Unable to delete patient.",
        "error"
      );

    } finally {
      setSaving(false);
    }
  };

  // ---------------------------------------------------
  // SIDEBAR NAVIGATION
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
        color: "white",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* BRAND */}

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
          <Typography
            fontWeight={800}
            fontSize={20}
          >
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

      <Divider
        sx={{ borderColor: "#29364C" }}
      />

      {/* MENU */}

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
                selected={
                  item.title === "Patient Management"
                }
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
                    color: "white",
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

      {/* ADMIN PROFILE */}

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
            <Typography
              fontSize={13}
              fontWeight={700}
            >
              CareBridge Admin
            </Typography>

            <Typography
              fontSize={11}
              color="#94A3B8"
            >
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
        alignItems="center"
        justifyContent="center"
        bgcolor="#F4F7FB"
      >
        <Stack
          alignItems="center"
          spacing={2}
        >
          <CircularProgress />

          <Typography color="#64748B">
            Loading patient records...
          </Typography>
        </Stack>
      </Box>
    );
  }

  // =====================================================
  // MAIN UI
  // =====================================================

  return (
    <Box
      sx={{
        display: "flex",
        minHeight: "100vh",
        bgcolor: "#F4F7FB",
      }}
    >
      {/* ================================================
          SIDEBAR
      ================================================ */}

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

      {/* ================================================
          MAIN CONTENT
      ================================================ */}

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          minWidth: 0,
        }}
      >
        {/* ==============================================
            NAVBAR
        ============================================== */}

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
                <Typography
                  fontSize={20}
                  fontWeight={800}
                >
                  Patient Management
                </Typography>

                <Typography
                  fontSize={12}
                  color="#94A3B8"
                >
                  CareBridge / Patients
                </Typography>
              </Box>
            </Box>

            <Box
              display="flex"
              alignItems="center"
              gap={1.5}
            >
              <Tooltip title="Refresh patient records">
                <span>
                  <IconButton
                    onClick={() => fetchPatients(false)}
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

              <Avatar
                sx={{
                  bgcolor: "#2563EB",
                  width: 40,
                  height: 40,
                }}
              >
                A
              </Avatar>
            </Box>
          </Toolbar>
        </AppBar>

        {/* ==============================================
            PAGE BODY
        ============================================== */}

        <Box
          sx={{
            p: {
              xs: 2,
              sm: 3,
              lg: 4,
            },

            maxWidth: 1700,
            width: "100%",
            mx: "auto",
            boxSizing: "border-box",

            "& .MuiTableCell-root": {
              borderColor: "#EDF1F6",
              py: 2,
              px: 2,
              fontSize: 13,
              whiteSpace: "nowrap",
            },

            "& .MuiTableHead-root .MuiTableCell-root": {
              bgcolor: "#F1F5F9",
              color: "#475569",
              fontWeight: 800,
            },
          }}
        >
          {/* ============================================
              PAGE HEADER
          ============================================ */}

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
                Patient Directory
              </Typography>

              <Typography
                color="#64748B"
                fontSize={14}
                mt={0.8}
              >
                Manage and monitor registered CareBridge patients.
              </Typography>
            </Box>

            <Chip
              label={`${statistics.total} Registered Patients`}
              color="primary"
              variant="outlined"
              sx={{
                fontWeight: 700,
                bgcolor: "#EFF6FF",
                height: 34,
              }}
            />
          </Box>

          {/* ============================================
              ERROR MESSAGE
          ============================================ */}

          {error && (
            <Alert
              severity="error"
              sx={{ mb: 3 }}
              action={
                <Button
                  color="inherit"
                  size="small"
                  onClick={() => fetchPatients(true)}
                >
                  Retry
                </Button>
              }
            >
              {error}
            </Alert>
          )}

          {/* ============================================
              PATIENT OVERVIEW
          ============================================ */}

          <Box sx={{ mb: 4 }}>
            <SectionTitle
              title="Patient Overview"
              subtitle="Summary of registered patient information"
            />

            <Box
              sx={{
                display: "grid",

                gridTemplateColumns: {
                  xs: "1fr",
                  sm: "repeat(2, 1fr)",
                  lg: "repeat(4, 1fr)",
                },

                gap: 2.5,
              }}
            >
              <StatCard
                title="Total Patients"
                value={statistics.total}
                subtitle="All registered patients"
                icon={<People />}
                color="#2563EB"
                bg="#DBEAFE"
              />

              <StatCard
                title="Male Patients"
                value={statistics.male}
                subtitle="Registered male patients"
                icon={<Male />}
                color="#0284C7"
                bg="#E0F2FE"
              />

              <StatCard
                title="Female Patients"
                value={statistics.female}
                subtitle="Registered female patients"
                icon={<Female />}
                color="#DB2777"
                bg="#FCE7F3"
              />

              <StatCard
                title="New This Month"
                value={statistics.newPatients}
                subtitle="Based on registration date"
                icon={<PersonAdd />}
                color="#059669"
                bg="#D1FAE5"
              />
            </Box>
          </Box>

          {/* ============================================
              ADDITIONAL INFORMATION
          ============================================ */}

          <Box sx={{ mb: 4 }}>
            <SectionTitle
              title="Patient Health Information"
              subtitle="Availability of important patient health records"
            />

            <Box
              sx={{
                display: "grid",

                gridTemplateColumns: {
                  xs: "1fr",
                  md: "repeat(2, 1fr)",
                },

                gap: 2.5,
              }}
            >
              <StatCard
                title="Medical History Available"
                value={statistics.withMedicalHistory}
                subtitle="Patients with recorded medical history"
                icon={<History />}
                color="#9333EA"
                bg="#F3E8FF"
              />

              <StatCard
                title="Blood Group Records"
                value={statistics.bloodGroupRecords}
                subtitle="Patients with blood group information"
                icon={<Bloodtype />}
                color="#DC2626"
                bg="#FEE2E2"
              />
            </Box>
          </Box>

          {/* ============================================
              PATIENT DIRECTORY
          ============================================ */}

          <Box mt={4}>
            <SectionTitle
              title="All Patients"
              subtitle="Search, filter, view and manage patient records"
            />

            <Card
              elevation={0}
              sx={{
                border: "1px solid #E5EAF2",
                borderRadius: 3,
                bgcolor: "#FFFFFF",
                boxShadow: "0 4px 16px rgba(15,23,42,0.04)",
              }}
            >
              <CardContent
                sx={{
                  p: {
                    xs: 2,
                    md: 3,
                  },

                  "&:last-child": {
                    pb: {
                      xs: 2,
                      md: 3,
                    },
                  },
                }}
              >
                {/* SEARCH AND FILTER TOOLBAR */}

                <Box
                  sx={{
                    display: "grid",

                    gridTemplateColumns: {
                      xs: "1fr",
                      sm: "2fr 1fr 1fr auto",
                    },

                    gap: 1.5,
                    alignItems: "center",
                    mb: 3,
                  }}
                >
                  <TextField
                    fullWidth
                    size="small"
                    placeholder="Search by Patient ID, name, email or phone"
                    value={search}
                    onChange={(e) =>
                      setSearch(e.target.value)
                    }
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
                    label="Gender"
                    value={genderFilter}
                    onChange={(e) =>
                      setGenderFilter(e.target.value)
                    }
                  >
                    <MenuItem value="All">
                      All Genders
                    </MenuItem>

                    <MenuItem value="Male">
                      Male
                    </MenuItem>

                    <MenuItem value="Female">
                      Female
                    </MenuItem>

                    <MenuItem value="Other">
                      Other
                    </MenuItem>
                  </TextField>

                  <TextField
                    select
                    fullWidth
                    size="small"
                    label="Blood Group"
                    value={bloodFilter}
                    onChange={(e) =>
                      setBloodFilter(e.target.value)
                    }
                  >
                    <MenuItem value="All">
                      All Groups
                    </MenuItem>

                    {[
                      "A+",
                      "A-",
                      "B+",
                      "B-",
                      "AB+",
                      "AB-",
                      "O+",
                      "O-",
                    ].map((group) => (
                      <MenuItem
                        key={group}
                        value={group}
                      >
                        {group}
                      </MenuItem>
                    ))}
                  </TextField>

                  <Button
                    variant="outlined"
                    startIcon={<FilterList />}
                    onClick={() => {
                      setSearch("");
                      setGenderFilter("All");
                      setBloodFilter("All");
                    }}
                    sx={{
                      height: 40,
                      px: 2,
                      whiteSpace: "nowrap",
                      borderRadius: 2,
                      textTransform: "none",
                    }}
                  >
                    Clear
                  </Button>
                </Box>

                {/* RESULT INFORMATION */}

                <Box
                  display="flex"
                  justifyContent="space-between"
                  alignItems="center"
                  flexWrap="wrap"
                  gap={1}
                  mb={2}
                >
                  <Typography
                    fontSize={13}
                    color="#64748B"
                  >
                    Showing{" "}
                    <strong>
                      {filteredPatients.length}
                    </strong>{" "}
                    of{" "}
                    <strong>
                      {patients.length}
                    </strong>{" "}
                    patients
                  </Typography>

                  <Typography
                    fontSize={12}
                    color="#94A3B8"
                  >
                    Patient records from MongoDB
                  </Typography>
                </Box>

                {/* PATIENT TABLE */}

                <TableContainer
                  sx={{
                    width: "100%",
                    border: "1px solid #E8EDF5",
                    borderRadius: 2.5,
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
                      minWidth: 1000,

                      "& .MuiTableRow-root:hover": {
                        bgcolor: "#F8FAFC",
                      },
                    }}
                  >
                    <TableHead>
                      <TableRow>
                        <TableCell>Patient</TableCell>

                        <TableCell>Patient ID</TableCell>

                        <TableCell>Email</TableCell>

                        <TableCell>Phone</TableCell>

                        <TableCell>Age</TableCell>

                        <TableCell>Gender</TableCell>

                        <TableCell>Blood Group</TableCell>

                        <TableCell align="center">
                          Actions
                        </TableCell>
                      </TableRow>
                    </TableHead>

                    <TableBody>
                      {filteredPatients.length === 0 ? (
                        <TableRow>
                          <TableCell
                            colSpan={8}
                            align="center"
                          >
                            <Box py={6}>
                              <PersonSearch
                                sx={{
                                  fontSize: 48,
                                  color: "#CBD5E1",
                                  mb: 1,
                                }}
                              />

                              <Typography
                                fontWeight={700}
                                color="#64748B"
                              >
                                No patients found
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
                        filteredPatients.map(
                          (patient, index) => (
                            <TableRow
                              hover
                              key={
                                patient._id ||
                                `${patient.patientId}-${patient.email}-${index}`
                              }
                            >
                              {/* PATIENT */}

                              <TableCell>
                                <Box
                                  display="flex"
                                  alignItems="center"
                                  gap={1.5}
                                >
                                  <Avatar
                                    sx={{
                                      bgcolor: "#DBEAFE",
                                      color: "#2563EB",
                                      width: 40,
                                      height: 40,
                                      fontSize: 14,
                                      fontWeight: 700,
                                    }}
                                  >
                                    {getInitial(patient.name)}
                                  </Avatar>

                                  <Box>
                                    <Typography
                                      fontWeight={700}
                                      color="#172B4D"
                                      fontSize={13}
                                    >
                                      {patient.name || "—"}
                                    </Typography>

                                    <Typography
                                      fontSize={11}
                                      color="#94A3B8"
                                    >
                                      Patient
                                    </Typography>
                                  </Box>
                                </Box>
                              </TableCell>

                              {/* PATIENT ID */}

                              <TableCell>
                                <Chip
                                  label={
                                    patient.patientId || "—"
                                  }
                                  size="small"
                                  color="primary"
                                  variant="outlined"
                                />
                              </TableCell>

                              {/* EMAIL */}

                              <TableCell>
                                {patient.email || "—"}
                              </TableCell>

                              {/* PHONE */}

                              <TableCell>
                                {patient.phone || "—"}
                              </TableCell>

                              {/* AGE */}

                              <TableCell>
                                {patient.age ?? "—"}
                              </TableCell>

                              {/* GENDER */}

                              <TableCell>
                                {patient.gender || "—"}
                              </TableCell>

                              {/* BLOOD GROUP */}

                              <TableCell>
                                {patient.bloodGroup ? (
                                  <Chip
                                    label={patient.bloodGroup}
                                    size="small"
                                    color="error"
                                    variant="outlined"
                                  />
                                ) : (
                                  "—"
                                )}
                              </TableCell>

                              {/* ACTIONS */}

                              <TableCell align="center">
                                <Stack
                                  direction="row"
                                  spacing={0.5}
                                  justifyContent="center"
                                >
                                  <Tooltip title="View Profile">
                                    <IconButton
                                      size="small"
                                      color="primary"
                                      onClick={() =>
                                        handleView(patient)
                                      }
                                    >
                                      <Visibility fontSize="small" />
                                    </IconButton>
                                  </Tooltip>

                                  <Tooltip title="Edit Patient">
                                    <IconButton
                                      size="small"
                                      color="success"
                                      onClick={() =>
                                        handleEdit(patient)
                                      }
                                    >
                                      <Edit fontSize="small" />
                                    </IconButton>
                                  </Tooltip>

                                  <Tooltip title="Delete Patient">
                                    <IconButton
                                      size="small"
                                      color="error"
                                      onClick={() => {
                                        setSelectedPatient(patient);
                                        setDeleteOpen(true);
                                      }}
                                    >
                                      <Delete fontSize="small" />
                                    </IconButton>
                                  </Tooltip>
                                </Stack>
                              </TableCell>
                            </TableRow>
                          )
                        )
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          </Box>

          {/* ============================================
              VIEW PATIENT DIALOG
          ============================================ */}

          <Dialog
            open={viewOpen}
            onClose={() => setViewOpen(false)}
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
              Patient Profile

              <IconButton
                onClick={() => setViewOpen(false)}
              >
                <Close />
              </IconButton>
            </DialogTitle>

            <DialogContent dividers>
              {selectedPatient && (
                <Box>
                  {/* PROFILE HEADER */}

                  <Box
                    display="flex"
                    alignItems="center"
                    gap={2}
                    mb={3}
                  >
                    <Avatar
                      sx={{
                        width: 65,
                        height: 65,
                        bgcolor: "#DBEAFE",
                        color: "#2563EB",
                        fontSize: 25,
                      }}
                    >
                      {getInitial(selectedPatient.name)}
                    </Avatar>

                    <Box>
                      <Typography
                        fontSize={20}
                        fontWeight={800}
                        color="#172B4D"
                      >
                        {selectedPatient.name}
                      </Typography>

                      <Chip
                        size="small"
                        label={
                          selectedPatient.patientId || "No ID"
                        }
                        color="primary"
                        variant="outlined"
                      />
                    </Box>
                  </Box>

                  <Divider sx={{ mb: 3 }} />

                  {/* PATIENT INFORMATION */}

                  <Grid container spacing={3}>
                    <Grid item xs={12} sm={6}>
                      <InformationRow
                        icon={<Email fontSize="small" />}
                        label="Email"
                        value={selectedPatient.email}
                      />
                    </Grid>

                    <Grid item xs={12} sm={6}>
                      <InformationRow
                        icon={<Phone fontSize="small" />}
                        label="Phone"
                        value={selectedPatient.phone}
                      />
                    </Grid>

                    <Grid item xs={12} sm={6}>
                      <InformationRow
                        icon={<Cake fontSize="small" />}
                        label="Age"
                        value={selectedPatient.age}
                      />
                    </Grid>

                    <Grid item xs={12} sm={6}>
                      <InformationRow
                        icon={<Person fontSize="small" />}
                        label="Gender"
                        value={selectedPatient.gender}
                      />
                    </Grid>

                    <Grid item xs={12} sm={6}>
                      <InformationRow
                        icon={<Bloodtype fontSize="small" />}
                        label="Blood Group"
                        value={selectedPatient.bloodGroup}
                      />
                    </Grid>

                    <Grid item xs={12} sm={6}>
                      <InformationRow
                        icon={<CalendarMonth fontSize="small" />}
                        label="Registration Date"
                        value={formatDate(
                          selectedPatient.createdAt
                        )}
                      />
                    </Grid>
                  </Grid>

                  {/* MEDICAL HISTORY */}

                  <Paper
                    elevation={0}
                    sx={{
                      mt: 3,
                      p: 2.5,
                      borderRadius: 2.5,
                      bgcolor: "#F8FAFC",
                      border: "1px solid #E5EAF2",
                    }}
                  >
                    <Box
                      display="flex"
                      alignItems="center"
                      gap={1}
                      mb={1.5}
                    >
                      <History color="primary" />

                      <Typography
                        fontWeight={800}
                        color="#172B4D"
                      >
                        Medical History
                      </Typography>
                    </Box>

                    <Typography
                      fontSize={13}
                      color="#64748B"
                      sx={{
                        whiteSpace: "pre-wrap",
                        lineHeight: 1.8,
                      }}
                    >
                      {selectedPatient.medicalHistory ||
                        "No medical history recorded."}
                    </Typography>
                  </Paper>
                </Box>
              )}
            </DialogContent>

            <DialogActions sx={{ p: 2 }}>
              <Button
                onClick={() => setViewOpen(false)}
              >
                Close
              </Button>

              <Button
                variant="contained"
                onClick={() => {
                  setViewOpen(false);
                  handleEdit(selectedPatient);
                }}
              >
                Edit Patient
              </Button>
            </DialogActions>
          </Dialog>

          {/* ============================================
              EDIT PATIENT DIALOG
          ============================================ */}

          <Dialog
            open={editOpen}
            onClose={() =>
              !saving && setEditOpen(false)
            }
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
              Edit Patient Information

              <IconButton
                onClick={() => setEditOpen(false)}
                disabled={saving}
              >
                <Close />
              </IconButton>
            </DialogTitle>

            <DialogContent dividers>
              <Grid container spacing={2} sx={{ pt: 1 }}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Patient Name"
                    name="name"
                    value={form.name}
                    onChange={handleFormChange}
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Email Address"
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleFormChange}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Phone Number"
                    name="phone"
                    value={form.phone}
                    onChange={handleFormChange}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Age"
                    name="age"
                    type="number"
                    value={form.age}
                    onChange={handleFormChange}
                    inputProps={{ min: 0 }}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    select
                    fullWidth
                    label="Gender"
                    name="gender"
                    value={form.gender}
                    onChange={handleFormChange}
                  >
                    <MenuItem value="Male">Male</MenuItem>
                    <MenuItem value="Female">Female</MenuItem>
                    <MenuItem value="Other">Other</MenuItem>
                  </TextField>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    select
                    fullWidth
                    label="Blood Group"
                    name="bloodGroup"
                    value={form.bloodGroup}
                    onChange={handleFormChange}
                  >
                    {[
                      "A+",
                      "A-",
                      "B+",
                      "B-",
                      "AB+",
                      "AB-",
                      "O+",
                      "O-",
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

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    multiline
                    rows={4}
                    label="Medical History"
                    name="medicalHistory"
                    value={form.medicalHistory}
                    onChange={handleFormChange}
                  />
                </Grid>
              </Grid>
            </DialogContent>

            <DialogActions sx={{ p: 2 }}>
              <Button
                onClick={() => setEditOpen(false)}
                disabled={saving}
              >
                Cancel
              </Button>

              <Button
                variant="contained"
                onClick={handleUpdate}
                disabled={saving}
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
            </DialogActions>
          </Dialog>

          {/* ============================================
              DELETE CONFIRMATION
          ============================================ */}

          <Dialog
            open={deleteOpen}
            onClose={() =>
              !saving && setDeleteOpen(false)
            }
            maxWidth="xs"
            fullWidth
          >
            <DialogTitle fontWeight={800}>
              Delete Patient?
            </DialogTitle>

            <DialogContent>
              <Typography
                color="#64748B"
                fontSize={14}
              >
                Are you sure you want to delete{" "}
                <strong>
                  {selectedPatient?.name}
                </strong>{" "}
                ({selectedPatient?.patientId})?
              </Typography>

              <Alert
                severity="warning"
                sx={{ mt: 2 }}
              >
                This deletes the patient document from the
                Patient collection. Related appointments and
                medical records are not automatically deleted.
              </Alert>
            </DialogContent>

            <DialogActions sx={{ p: 2 }}>
              <Button
                onClick={() => setDeleteOpen(false)}
                disabled={saving}
              >
                Cancel
              </Button>

              <Button
                color="error"
                variant="contained"
                onClick={handleDelete}
                disabled={saving}
              >
                {saving ? (
                  <CircularProgress
                    size={22}
                    color="inherit"
                  />
                ) : (
                  "Delete Patient"
                )}
              </Button>
            </DialogActions>
          </Dialog>

          {/* ============================================
              NOTIFICATION
          ============================================ */}

          <Snackbar
            open={notification.open}
            autoHideDuration={3500}
            onClose={closeNotification}
            anchorOrigin={{
              vertical: "bottom",
              horizontal: "right",
            }}
          >
            <Alert
              severity={notification.severity}
              variant="filled"
              onClose={closeNotification}
            >
              {notification.message}
            </Alert>
          </Snackbar>

          {/* ============================================
              FOOTER
          ============================================ */}

          <Box
            textAlign="center"
            mt={5}
            pb={2}
          >
            <Typography
              fontSize={12}
              color="#94A3B8"
            >
              © 2026 CareBridge. Admin Management Portal.
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}