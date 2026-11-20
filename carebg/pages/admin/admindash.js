import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/router";
import axios from "axios";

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
  Chip,
  Divider,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  useMediaQuery,
  useTheme,
  CircularProgress,
  Alert,
  Stack,
  LinearProgress,
  Tooltip,
} from "@mui/material";

import {
  Dashboard,
  People,
  MedicalServices,
  CalendarMonth,
  LocalHospital,
  Analytics,
  Logout,
  Menu,
  Notifications,
  PersonAdd,
  EventAvailable,
  PendingActions,
  ArrowForward,
  Refresh,
  WarningAmber,
  CheckCircle,
  Cancel,
  Emergency,
} from "@mui/icons-material";

const drawerWidth = 270;
const API_BASE = "http://localhost:5000";

// Default dashboard values
const emptyStatistics = {
  totalPatients: 0,
  totalDoctors: 0,
  totalAppointments: 0,
  pendingAppointments: 0,
  confirmedAppointments: 0,
  completedAppointments: 0,
  cancelledAppointments: 0,
  totalEmergencyCases: 0,
  criticalCases: 0,
  highRiskCases: 0,
};

// Date formatter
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

// Status colors
const statusColor = (status) => {
  switch (String(status || "").toLowerCase()) {
    case "confirmed":
    case "completed":
      return "success";
    case "pending":
      return "warning";
    case "cancelled":
    case "critical":
      return "error";
    case "high":
      return "warning";
    default:
      return "default";
  }
};

// Reusable statistics card
function StatCard({
  title,
  value,
  description,
  icon,
  color,
  background,
}) {
  return (
    <Card
      elevation={0}
      sx={{
        height: "100%",
        borderRadius: 3,
        border: "1px solid #E5EAF2",
        boxShadow: "0 4px 16px rgba(15,23,42,0.04)",
        transition: "all 0.2s ease",
        "&:hover": {
          transform: "translateY(-3px)",
          boxShadow: "0 10px 25px rgba(15,23,42,0.08)",
        },
      }}
    >
      <CardContent sx={{ p: 3 }}>
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="flex-start"
        >
          <Box>
            <Typography
              fontSize={13}
              fontWeight={700}
              color="#64748B"
            >
              {title}
            </Typography>

            <Typography
              fontSize={34}
              fontWeight={800}
              color="#14213D"
              mt={1.5}
            >
              {Number(value || 0).toLocaleString("en-IN")}
            </Typography>

            <Typography
              fontSize={12}
              color="#94A3B8"
              mt={0.7}
            >
              {description}
            </Typography>
          </Box>

          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: 2.5,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color,
              bgcolor: background,
            }}
          >
            {icon}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}

// Reusable analytics chart
function SimpleBarChart({
  title,
  subtitle,
  data,
}) {
  const rows = Array.isArray(data) ? data : [];

  const maxValue = Math.max(
    1,
    ...rows.map((item) => Number(item.total || 0))
  );

  return (
    <Card
      elevation={0}
      sx={{
        height: "100%",
        borderRadius: 3,
        border: "1px solid #E5EAF2",
        boxShadow: "0 4px 16px rgba(15,23,42,0.04)",
      }}
    >
      <CardContent sx={{ p: 3 }}>
        <Typography
          fontSize={16}
          fontWeight={800}
          color="#14213D"
        >
          {title}
        </Typography>

        <Typography
          fontSize={12}
          color="#94A3B8"
          mt={0.5}
          mb={3}
        >
          {subtitle}
        </Typography>

        {rows.length === 0 ? (
          <Box
            minHeight={130}
            display="flex"
            alignItems="center"
            justifyContent="center"
          >
            <Typography color="#94A3B8" fontSize={13}>
              No data available yet
            </Typography>
          </Box>
        ) : (
          <Stack spacing={2.5}>
            {rows.map((item, index) => (
              <Box key={index}>
                <Box
                  display="flex"
                  justifyContent="space-between"
                  mb={0.8}
                >
                  <Typography
                    fontSize={13}
                    color="#475569"
                    fontWeight={500}
                  >
                    {item._id || "Unknown"}
                  </Typography>

                  <Typography
                    fontSize={13}
                    fontWeight={800}
                    color="#14213D"
                  >
                    {item.total}
                  </Typography>
                </Box>

                <LinearProgress
                  variant="determinate"
                  value={
                    (Number(item.total || 0) / maxValue) * 100
                  }
                  sx={{
                    height: 9,
                    borderRadius: 5,
                    bgcolor: "#EAF0F8",
                    "& .MuiLinearProgress-bar": {
                      borderRadius: 5,
                      bgcolor: "#2563EB",
                    },
                  }}
                />
              </Box>
            ))}
          </Stack>
        )}
      </CardContent>
    </Card>
  );
}

// Reusable section heading
function SectionHeading({ title, subtitle }) {
  return (
    <Box mb={2.5}>
      <Typography
        fontSize={20}
        fontWeight={800}
        color="#14213D"
      >
        {title}
      </Typography>

      {subtitle && (
        <Typography
          fontSize={13}
          color="#94A3B8"
          mt={0.5}
        >
          {subtitle}
        </Typography>
      )}
    </Box>
  );
}

export default function AdminDashboard() {
  const router = useRouter();
  const theme = useTheme();

  const isMobile = useMediaQuery(
    theme.breakpoints.down("md")
  );

  const [mobileOpen, setMobileOpen] = useState(false);

  const [activePage, setActivePage] = useState("Dashboard");

  const [statistics, setStatistics] = useState(
    emptyStatistics
  );

  const [charts, setCharts] = useState({
    monthlyAppointments: [],
    monthlyPatients: [],
    appointmentStatus: [],
    doctorSpecializations: [],
  });

  const [recentActivity, setRecentActivity] = useState({
    recentPatients: [],
    recentAppointments: [],
    recentEmergencies: [],
  });

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // Fetch dashboard data from backend
  const fetchDashboardData = useCallback(
    async (showLoader = true) => {
      if (showLoader) {
        setLoading(true);
      } else {
        setRefreshing(true);
      }

      setError("");

      try {
        const response = await axios.get(
          `${API_BASE}/admin/dashboard/stats`
        );

        const payload = response.data;

        if (!payload.success) {
          throw new Error(
            payload.message || "Unable to load dashboard data"
          );
        }

        setStatistics({
          ...emptyStatistics,
          ...(payload.statistics || {}),
        });

        setCharts({
          monthlyAppointments:
            payload.charts?.monthlyAppointments || [],

          monthlyPatients:
            payload.charts?.monthlyPatients || [],

          appointmentStatus:
            payload.charts?.appointmentStatus || [],

          doctorSpecializations:
            payload.charts?.doctorSpecializations || [],
        });

        setRecentActivity({
          recentPatients:
            payload.recentActivity?.recentPatients || [],

          recentAppointments:
            payload.recentActivity?.recentAppointments || [],

          recentEmergencies:
            payload.recentActivity?.recentEmergencies || [],
        });
      } catch (err) {
        console.error("Dashboard error:", err);

        setError(
          err.response?.data?.message ||
          err.message ||
          "Unable to connect to the backend server."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    []
  );

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // Sidebar navigation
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
      route: "/patientist",
    },
    {
      title: "Appointments",
      icon: <CalendarMonth />,
      route: "/appointments",
    },
    {
      title: "Emergency Management",
      icon: <Emergency />,
      route: "/emergencies",
    },
    {
      title: "Hospital Management",
      icon: <LocalHospital />,
      route: "/admin/hospitals",
    },
    {
      title: "Reports & Analytics",
      icon: <Analytics />,
      route: "/reports",
    },
    {
      title: "Notifications",
      icon: <Notifications />,
      route: "/admin/notifications",
    },
     {
      title: "Settings",
      icon: <Notifications />,
      route: "/admin/settings",
    }
  ];

  const handleNavigation = (item) => {
    setActivePage(item.title);
    setMobileOpen(false);
    router.push(item.route);
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("role");
    router.push("/login");
  };

  // Sidebar content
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
      {/* Logo */}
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

      {/* Navigation */}
      <Box sx={{ px: 2, pt: 3 }}>
        <Typography
          fontSize={11}
          fontWeight={800}
          color="#64748B"
          sx={{ px: 2, mb: 2, letterSpacing: 1 }}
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
                selected={activePage === item.title}
                onClick={() => handleNavigation(item)}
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

      {/* Admin profile */}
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
            py: 1.2,
          }}
        >
          Logout
        </Button>
      </Box>
    </Box>
  );

  // Loading screen
  if (loading) {
    return (
      <Box
        minHeight="100vh"
        display="flex"
        alignItems="center"
        justifyContent="center"
        bgcolor="#F4F7FB"
      >
        <Stack alignItems="center" spacing={2}>
          <CircularProgress />

          <Typography color="#64748B">
            Loading CareBridge Dashboard...
          </Typography>
        </Stack>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        display: "flex",
        minHeight: "100vh",
        bgcolor: "#F4F7FB",
      }}
    >
      {/* Sidebar */}
      <Drawer
        variant={isMobile ? "temporary" : "permanent"}
        open={isMobile ? mobileOpen : true}
        onClose={() => setMobileOpen(false)}
        sx={{
          width: isMobile ? undefined : drawerWidth,
          flexShrink: 0,

          "& .MuiDrawer-paper": {
            width: drawerWidth,
            boxSizing: "border-box",
            border: "none",
            height: "100vh",
            bgcolor: "#101B32",
          },
        }}
      >
        {drawerContent}
      </Drawer>

      {/* Main content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          minWidth: 0,
        }}
      >
        {/* Top navbar */}
        <AppBar
          position="sticky"
          elevation={0}
          sx={{
            bgcolor: "rgba(255,255,255,0.96)",
            color: "#14213D",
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
                  <Menu />
                </IconButton>
              )}

              <Box>
                <Typography
                  fontSize={20}
                  fontWeight={800}
                >
                  Admin Dashboard
                </Typography>

                <Typography
                  fontSize={12}
                  color="#94A3B8"
                >
                  CareBridge / Overview
                </Typography>
              </Box>
            </Box>

            <Box
              display="flex"
              alignItems="center"
              gap={1.5}
            >
              <Tooltip title="Refresh dashboard">
                <span>
                  <IconButton
                    onClick={() => fetchDashboardData(false)}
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

              <IconButton>
                <Notifications />
              </IconButton>

              <Avatar
                sx={{
                  bgcolor: "#2563EB",
                  width: 40,
                  height: 40,
                  fontWeight: 700,
                }}
              >
                A
              </Avatar>
            </Box>
          </Toolbar>
        </AppBar>

        {/* Dashboard body */}
        <Box
          sx={{
            p: { xs: 2, sm: 3, lg: 4 },
            maxWidth: 1600,
            mx: "auto",
            width: "100%",

            "& .MuiTableCell-root": {
              borderColor: "#EDF1F6",
              py: 1.8,
              fontSize: 13,
              whiteSpace: "nowrap",
            },

            "& .MuiTableHead-root .MuiTableCell-root": {
              color: "#475569",
              fontWeight: 800,
              bgcolor: "#F4F7FB",
            },
          }}
        >
          {/* Welcome section */}
          <Box
            mb={4}
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            flexWrap="wrap"
            gap={2}
          >
            <Box>
              <Typography
                variant="h5"
                fontWeight={800}
                color="#14213D"
              >
                Welcome back, Admin 👋
              </Typography>

              <Typography
                color="#64748B"
                fontSize={14}
                mt={0.8}
              >
                Here's what's happening with CareBridge today.
              </Typography>
            </Box>

            <Chip
              label="System Active"
              color="success"
              variant="outlined"
              sx={{
                fontWeight: 700,
                bgcolor: "#F0FDF4",
                px: 1,
              }}
            />
          </Box>

          {/* Error message */}
          {error && (
            <Alert
              severity="error"
              sx={{ mb: 3 }}
              action={
                <Button
                  color="inherit"
                  size="small"
                  onClick={() => fetchDashboardData(true)}
                >
                  Retry
                </Button>
              }
            >
              {error}
            </Alert>
          )}

          {/* Main statistics */}
          <SectionHeading
            title="Platform Overview"
            subtitle="Key statistics from your CareBridge system"
          />

          <Grid container spacing={2.5}>
            <Grid item xs={12} sm={6} xl={3}>
              <StatCard
                title="Total Patients"
                value={statistics.totalPatients}
                description="Registered patients"
                icon={<People />}
                color="#2563EB"
                background="#DBEAFE"
              />
            </Grid>

            <Grid item xs={12} sm={6} xl={3}>
              <StatCard
                title="Total Doctors"
                value={statistics.totalDoctors}
                description="Registered doctors"
                icon={<MedicalServices />}
                color="#059669"
                background="#D1FAE5"
              />
            </Grid>

            <Grid item xs={12} sm={6} xl={3}>
              <StatCard
                title="Total Appointments"
                value={statistics.totalAppointments}
                description="All appointment records"
                icon={<CalendarMonth />}
                color="#9333EA"
                background="#F3E8FF"
              />
            </Grid>

            <Grid item xs={12} sm={6} xl={3}>
              <StatCard
                title="Emergency Cases"
                value={statistics.totalEmergencyCases}
                description="Recorded escalations"
                icon={<Emergency />}
                color="#DC2626"
                background="#FEE2E2"
              />
            </Grid>
          </Grid>

          {/* Appointment overview */}
          <Box mt={4}>
            <SectionHeading
              title="Appointment Overview"
              subtitle="Current appointment status and consultation activity"
            />

            <Grid container spacing={2.5}>
              <Grid item xs={12} sm={6} lg={3}>
                <StatCard
                  title="Pending Appointments"
                  value={statistics.pendingAppointments}
                  description="Waiting for action"
                  icon={<PendingActions />}
                  color="#EA580C"
                  background="#FFEDD5"
                />
              </Grid>

              <Grid item xs={12} sm={6} lg={3}>
                <StatCard
                  title="Confirmed Appointments"
                  value={statistics.confirmedAppointments}
                  description="Confirmed bookings"
                  icon={<EventAvailable />}
                  color="#2563EB"
                  background="#DBEAFE"
                />
              </Grid>

              <Grid item xs={12} sm={6} lg={3}>
                <StatCard
                  title="Completed Consultations"
                  value={statistics.completedAppointments}
                  description="Completed appointments"
                  icon={<CheckCircle />}
                  color="#059669"
                  background="#D1FAE5"
                />
              </Grid>

              <Grid item xs={12} sm={6} lg={3}>
                <StatCard
                  title="Cancelled Appointments"
                  value={statistics.cancelledAppointments}
                  description="Cancelled bookings"
                  icon={<Cancel />}
                  color="#DC2626"
                  background="#FEE2E2"
                />
              </Grid>
            </Grid>
          </Box>

          {/* Emergency overview */}
          <Box mt={4}>
            <SectionHeading
              title="Emergency Overview"
              subtitle="Patient risk and emergency escalation statistics"
            />

            <Grid container spacing={2.5}>
              <Grid item xs={12} sm={6}>
                <StatCard
                  title="Critical Emergency Cases"
                  value={statistics.criticalCases}
                  description="Critical risk escalations"
                  icon={<WarningAmber />}
                  color="#DC2626"
                  background="#FEE2E2"
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <StatCard
                  title="High-Risk Emergency Cases"
                  value={statistics.highRiskCases}
                  description="High-risk escalations"
                  icon={<Emergency />}
                  color="#EA580C"
                  background="#FFEDD5"
                />
              </Grid>
            </Grid>
          </Box>

          {/* Analytics */}
          <Box mt={4}>
            <SectionHeading
              title="Reports & Analytics"
              subtitle="Visual summary of platform activity"
            />

            <Grid container spacing={2.5}>
              <Grid item xs={12} md={6}>
                <SimpleBarChart
                  title="Monthly Appointments"
                  subtitle="Appointment count by month"
                  data={charts.monthlyAppointments}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <SimpleBarChart
                  title="Patient Registrations"
                  subtitle="New registrations by month"
                  data={charts.monthlyPatients}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <SimpleBarChart
                  title="Appointment Status"
                  subtitle="Current appointment distribution"
                  data={charts.appointmentStatus}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <SimpleBarChart
                  title="Doctor Specializations"
                  subtitle="Doctors grouped by specialization"
                  data={charts.doctorSpecializations}
                />
              </Grid>
            </Grid>
          </Box>

          {/* Quick actions */}
          <Box mt={4}>
            <SectionHeading
              title="Quick Actions"
              subtitle="Frequently used administration tools"
            />

            <Grid container spacing={2}>
              <Grid item xs={12} sm={6} md={4}>
                <Button
                  fullWidth
                  variant="contained"
                  startIcon={<PersonAdd />}
                  onClick={() => router.push("/Adddoctors")}
                  sx={{
                    py: 1.8,
                    borderRadius: 2.5,
                    textTransform: "none",
                    fontWeight: 700,
                    boxShadow: "none",
                  }}
                >
                  Add New Doctor
                </Button>
              </Grid>

              <Grid item xs={12} sm={6} md={4}>
                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<EventAvailable />}
                  onClick={() =>
                    router.push("/admin/appointments")
                  }
                  sx={{
                    py: 1.8,
                    borderRadius: 2.5,
                    textTransform: "none",
                    fontWeight: 700,
                  }}
                >
                  Manage Appointments
                </Button>
              </Grid>

              <Grid item xs={12} sm={6} md={4}>
                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<Analytics />}
                  onClick={() => router.push("/admin/reports")}
                  sx={{
                    py: 1.8,
                    borderRadius: 2.5,
                    textTransform: "none",
                    fontWeight: 700,
                  }}
                >
                  View Reports
                </Button>
              </Grid>
            </Grid>
          </Box>

          {/* Recent patients */}
          <Box mt={4}>
            <Card
              elevation={0}
              sx={{
                border: "1px solid #E5EAF2",
                borderRadius: 3,
                boxShadow: "0 4px 16px rgba(15,23,42,0.04)",
              }}
            >
              <CardContent sx={{ p: { xs: 2, md: 3 } }}>
                <Box
                  display="flex"
                  justifyContent="space-between"
                  alignItems="center"
                  flexWrap="wrap"
                  gap={1}
                  mb={2.5}
                >
                  <Box>
                    <Typography
                      fontSize={18}
                      fontWeight={800}
                      color="#14213D"
                    >
                      Recently Registered Patients
                    </Typography>

                    <Typography
                      fontSize={12}
                      color="#94A3B8"
                      mt={0.5}
                    >
                      Latest patient records
                    </Typography>
                  </Box>

                  <Button
                    endIcon={<ArrowForward />}
                    onClick={() =>
                      router.push("/admin/patients")
                    }
                    sx={{ textTransform: "none" }}
                  >
                    View All
                  </Button>
                </Box>

                <TableContainer>
                  <Table sx={{ minWidth: 600 }}>
                    <TableHead>
                      <TableRow>
                        <TableCell>Patient ID</TableCell>
                        <TableCell>Name</TableCell>
                        <TableCell>Email</TableCell>
                        <TableCell>Registered</TableCell>
                      </TableRow>
                    </TableHead>

                    <TableBody>
                      {recentActivity.recentPatients.length ? (
                        recentActivity.recentPatients.map(
                          (patient, index) => (
                            <TableRow
                              hover
                              key={
                                patient._id ||
                                patient.patientId ||
                                index
                              }
                            >
                              <TableCell>
                                {patient.patientId || "—"}
                              </TableCell>

                              <TableCell>
                                {patient.name || "—"}
                              </TableCell>

                              <TableCell>
                                {patient.email || "—"}
                              </TableCell>

                              <TableCell>
                                {formatDate(patient.createdAt)}
                              </TableCell>
                            </TableRow>
                          )
                        )
                      ) : (
                        <TableRow>
                          <TableCell colSpan={4} align="center">
                            No patient records found.
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          </Box>

          {/* Recent appointments */}
          <Box mt={3}>
            <Card
              elevation={0}
              sx={{
                border: "1px solid #E5EAF2",
                borderRadius: 3,
                boxShadow: "0 4px 16px rgba(15,23,42,0.04)",
              }}
            >
              <CardContent sx={{ p: { xs: 2, md: 3 } }}>
                <Box
                  display="flex"
                  justifyContent="space-between"
                  alignItems="center"
                  flexWrap="wrap"
                  gap={1}
                  mb={2.5}
                >
                  <Box>
                    <Typography
                      fontSize={18}
                      fontWeight={800}
                      color="#14213D"
                    >
                      Recent Appointments
                    </Typography>

                    <Typography
                      fontSize={12}
                      color="#94A3B8"
                      mt={0.5}
                    >
                      Latest appointment activity
                    </Typography>
                  </Box>

                  <Button
                    endIcon={<ArrowForward />}
                    onClick={() =>
                      router.push("/admin/appointments")
                    }
                    sx={{ textTransform: "none" }}
                  >
                    View All
                  </Button>
                </Box>

                <TableContainer>
                  <Table sx={{ minWidth: 650 }}>
                    <TableHead>
                      <TableRow>
                        <TableCell>Patient</TableCell>
                        <TableCell>Doctor</TableCell>
                        <TableCell>Specialist</TableCell>
                        <TableCell>Date</TableCell>
                        <TableCell>Status</TableCell>
                      </TableRow>
                    </TableHead>

                    <TableBody>
                      {recentActivity.recentAppointments.length ? (
                        recentActivity.recentAppointments.map(
                          (appointment, index) => (
                            <TableRow
                              hover
                              key={appointment._id || index}
                            >
                              <TableCell>
                                {appointment.patientName || "—"}
                              </TableCell>

                              <TableCell>
                                {appointment.doctor?.name ||
                                  appointment.doctorName ||
                                  "—"}
                              </TableCell>

                              <TableCell>
                                {appointment.specialist || "—"}
                              </TableCell>

                              <TableCell>
                                {formatDate(
                                  appointment.appointmentDate
                                )}
                              </TableCell>

                              <TableCell>
                                <Chip
                                  size="small"
                                  label={
                                    appointment.status || "Unknown"
                                  }
                                  color={statusColor(
                                    appointment.status
                                  )}
                                />
                              </TableCell>
                            </TableRow>
                          )
                        )
                      ) : (
                        <TableRow>
                          <TableCell colSpan={5} align="center">
                            No appointments found.
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          </Box>

          {/* Recent emergency alerts */}
          <Box mt={3}>
            <Card
              elevation={0}
              sx={{
                border: "1px solid #E5EAF2",
                borderRadius: 3,
                boxShadow: "0 4px 16px rgba(15,23,42,0.04)",
              }}
            >
              <CardContent sx={{ p: { xs: 2, md: 3 } }}>
                <Box
                  display="flex"
                  justifyContent="space-between"
                  alignItems="center"
                  flexWrap="wrap"
                  gap={1}
                  mb={2.5}
                >
                  <Box>
                    <Typography
                      fontSize={18}
                      fontWeight={800}
                      color="#14213D"
                    >
                      Recent Emergency Alerts
                    </Typography>

                    <Typography
                      fontSize={12}
                      color="#94A3B8"
                      mt={0.5}
                    >
                      Latest escalated patient cases
                    </Typography>
                  </Box>

                  <Button
                    endIcon={<ArrowForward />}
                    onClick={() =>
                      router.push("/admin/emergencies")
                    }
                    sx={{ textTransform: "none" }}
                  >
                    View All
                  </Button>
                </Box>

                <TableContainer>
                  <Table sx={{ minWidth: 550 }}>
                    <TableHead>
                      <TableRow>
                        <TableCell>Patient ID</TableCell>
                        <TableCell>Risk Level</TableCell>
                        <TableCell>Risk Score</TableCell>
                        <TableCell>Created</TableCell>
                      </TableRow>
                    </TableHead>

                    <TableBody>
                      {recentActivity.recentEmergencies.length ? (
                        recentActivity.recentEmergencies.map(
                          (emergency, index) => (
                            <TableRow
                              hover
                              key={emergency._id || index}
                            >
                              <TableCell>
                                {emergency.patientId || "—"}
                              </TableCell>

                              <TableCell>
                                <Chip
                                  size="small"
                                  label={
                                    emergency.riskLevel || "Unknown"
                                  }
                                  color={statusColor(
                                    emergency.riskLevel
                                  )}
                                />
                              </TableCell>

                              <TableCell>
                                {emergency.riskScore ?? "—"}
                              </TableCell>

                              <TableCell>
                                {formatDate(emergency.createdAt)}
                              </TableCell>
                            </TableRow>
                          )
                        )
                      ) : (
                        <TableRow>
                          <TableCell colSpan={4} align="center">
                            No emergency alerts found.
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          </Box>

          {/* Footer */}
          <Box textAlign="center" mt={5} pb={2}>
            <Typography fontSize={12} color="#94A3B8">
              © 2026 CareBridge. Admin Management Portal.
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}