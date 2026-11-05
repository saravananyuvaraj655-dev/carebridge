import React, { useState } from "react";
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
  Chip,
  Divider,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  useMediaQuery,
  useTheme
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
  TrendingUp,
  EventAvailable,
  PendingActions,
  ArrowForward
} from "@mui/icons-material";

const drawerWidth = 250;

// Demo statistics
const statistics = [
  {
    title: "Total Patients",
    value: "1,250",
    change: "+12%",
    icon: <People />,
    color: "#2563EB",
    background: "#DBEAFE"
  },
  {
    title: "Total Doctors",
    value: "48",
    change: "+8%",
    icon: <MedicalServices />,
    color: "#059669",
    background: "#D1FAE5"
  },
  {
    title: "Appointments",
    value: "856",
    change: "+15%",
    icon: <CalendarMonth />,
    color: "#9333EA",
    background: "#F3E8FF"
  },
  {
    title: "Pending Appointments",
    value: "24",
    change: "Needs attention",
    icon: <PendingActions />,
    color: "#EA580C",
    background: "#FFEDD5"
  }
];

// Demo appointments
const appointments = [
  {
    id: "APT001",
    patient: "Arun Kumar",
    doctor: "Dr. Rajesh",
    specialist: "Cardiologist",
    date: "05 Nov 2026",
    status: "Pending"
  },
  {
    id: "APT002",
    patient: "Priya Sharma",
    doctor: "Dr. Meena",
    specialist: "Dermatologist",
    date: "06 Nov 2026",
    status: "Confirmed"
  },
  {
    id: "APT003",
    patient: "Vijay Kumar",
    doctor: "Dr. Suresh",
    specialist: "Neurologist",
    date: "06 Nov 2026",
    status: "Completed"
  },
  {
    id: "APT004",
    patient: "Divya S",
    doctor: "Dr. Anitha",
    specialist: "General Physician",
    date: "07 Nov 2026",
    status: "Pending"
  }
];

// Demo doctors
const doctors = [
  {
    id: "DOC001",
    name: "Dr. Rajesh",
    specialization: "Cardiologist",
    hospital: "City Care Hospital",
    status: "Available"
  },
  {
    id: "DOC002",
    name: "Dr. Meena",
    specialization: "Dermatologist",
    hospital: "Apollo Hospital",
    status: "Available"
  },
  {
    id: "DOC003",
    name: "Dr. Suresh",
    specialization: "Neurologist",
    hospital: "KMCH Hospital",
    status: "Unavailable"
  }
];

export default function AdminDashboard() {

  const router = useRouter();

  const theme = useTheme();

  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const [mobileOpen, setMobileOpen] = useState(false);

  const [activePage, setActivePage] = useState("Dashboard");

  // Navigation items
  const menuItems = [
    {
      title: "Dashboard",
      icon: <Dashboard />
    },
    {
      title: "Doctor Management",
      icon: <MedicalServices />
    },
    {
      title: "Patient Management",
      icon: <People />
    },
    {
      title: "Appointments",
      icon: <CalendarMonth />
    },
    {
      title: "Hospital Management",
      icon: <LocalHospital />
    },
    {
      title: "Reports & Analytics",
      icon: <Analytics />
    }
  ];

  // Navigation
  const handleNavigation = (title) => {

    setActivePage(title);

    setMobileOpen(false);

    const routes = {
      "Dashboard": "/admin/dashboard",
      "Doctor Management": "/Adddoctors",
      "Patient Management": "/admin/patients",
      "Appointments": "/admin/appointments",
      "Hospital Management": "/admin/hospitals",
      "Reports & Analytics": "/admin/reports"
    };

    if (routes[title]) {
      router.push(routes[title]);
    }
  };

  // Logout
  const handleLogout = () => {

    localStorage.removeItem("user");
    localStorage.removeItem("role");

    router.push("/login");
  };

  // Sidebar
  const drawerContent = (

    <Box
      sx={{
        height: "100%",
        background: "#0F172A",
        color: "white",
        display: "flex",
        flexDirection: "column"
      }}
    >

      {/* Logo */}

      <Box
        sx={{
          p: 3,
          display: "flex",
          alignItems: "center",
          gap: 1.5
        }}
      >

        <Box
          sx={{
            width: 42,
            height: 42,
            borderRadius: 2,
            background: "#2563EB",
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
          }}
        >
          <MedicalServices sx={{ fontSize: 27 }} />
        </Box>

        <Box>
          <Typography fontWeight={800} fontSize={19}>
            CareBridge
          </Typography>

          <Typography
            fontSize={11}
            color="#94A3B8"
            letterSpacing={1}
          >
            ADMIN PORTAL
          </Typography>
        </Box>

      </Box>

      <Divider sx={{ borderColor: "#334155" }} />

      {/* Navigation */}

      <Box sx={{ px: 2, pt: 3 }}>

        <Typography
          fontSize={11}
          fontWeight={700}
          color="#64748B"
          sx={{ px: 2, mb: 1.5 }}
        >
          MAIN MENU
        </Typography>

        <List>

          {menuItems.map((item) => (

            <ListItem key={item.title} disablePadding sx={{ mb: 0.7 }}>

              <ListItemButton
                selected={activePage === item.title}
                onClick={() => handleNavigation(item.title)}
                sx={{
                  borderRadius: 2,
                  py: 1.3,
                  color: "#CBD5E1",

                  "&.Mui-selected": {
                    background: "#2563EB",
                    color: "white"
                  },

                  "&.Mui-selected:hover": {
                    background: "#1D4ED8"
                  },

                  "&:hover": {
                    background: "#1E293B"
                  }
                }}
              >

                <ListItemIcon
                  sx={{
                    color: "inherit",
                    minWidth: 40
                  }}
                >
                  {item.icon}
                </ListItemIcon>

                <ListItemText
                  primary={item.title}
                  primaryTypographyProps={{
                    fontSize: 13,
                    fontWeight: 600
                  }}
                />

              </ListItemButton>

            </ListItem>

          ))}

        </List>

      </Box>

      <Box sx={{ flexGrow: 1 }} />

      {/* Admin Profile */}

      <Box sx={{ p: 2 }}>

        <Divider sx={{ borderColor: "#334155", mb: 2 }} />

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.5,
            mb: 2
          }}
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
            py: 1
          }}
        >
          Logout
        </Button>

      </Box>

    </Box>
  );

  return (

    <Box
      sx={{
        display: "flex",
        minHeight: "100vh",
        background: "#F8FAFC"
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
            border: "none"
          }
        }}
      >

        {drawerContent}

      </Drawer>

      {/* Main Content */}

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          minWidth: 0
        }}
      >

        {/* Navbar */}

        <AppBar
          position="sticky"
          elevation={0}
          sx={{
            background: "white",
            color: "#0F172A",
            borderBottom: "1px solid #E2E8F0"
          }}
        >

          <Toolbar sx={{ justifyContent: "space-between" }}>

            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>

              {isMobile && (

                <IconButton onClick={() => setMobileOpen(true)}>
                  <Menu />
                </IconButton>

              )}

              <Box>

                <Typography fontSize={19} fontWeight={800}>
                  Admin Dashboard
                </Typography>

                <Typography fontSize={11} color="#64748B">
                  CareBridge / Overview
                </Typography>

              </Box>

            </Box>

            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>

              <IconButton>
                <Notifications />
              </IconButton>

              <Avatar
                sx={{
                  bgcolor: "#2563EB",
                  width: 37,
                  height: 37
                }}
              >
                A
              </Avatar>

            </Box>

          </Toolbar>

        </AppBar>

        {/* Dashboard Body */}

        <Box sx={{ p: { xs: 2, md: 4 } }}>

          {/* Welcome Section */}

          <Box
            sx={{
              mb: 4,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 2
            }}
          >

            <Box>

              <Typography
                variant="h5"
                fontWeight={800}
                color="#0F172A"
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
                background: "#F0FDF4"
              }}
            />

          </Box>

          {/* Statistics Cards */}

          <Grid container spacing={2.5}>

            {statistics.map((item, index) => (

              <Grid item xs={12} sm={6} lg={3} key={index}>

                <Card
                  elevation={0}
                  sx={{
                    borderRadius: 3,
                    border: "1px solid #E2E8F0",
                    height: "100%"
                  }}
                >

                  <CardContent sx={{ p: 2.5 }}>

                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center"
                      }}
                    >

                      <Typography
                        color="#64748B"
                        fontSize={13}
                        fontWeight={600}
                      >
                        {item.title}
                      </Typography>

                      <Box
                        sx={{
                          width: 43,
                          height: 43,
                          borderRadius: 2,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: item.color,
                          background: item.background
                        }}
                      >
                        {item.icon}
                      </Box>

                    </Box>

                    <Typography
                      fontSize={29}
                      fontWeight={800}
                      mt={2}
                      color="#0F172A"
                    >
                      {item.value}
                    </Typography>

                    <Typography
                      fontSize={12}
                      color={index === 3 ? "#EA580C" : "#059669"}
                      fontWeight={600}
                      mt={0.5}
                    >
                      {index !== 3 && <TrendingUp sx={{ fontSize: 13, mr: 0.5 }} />}
                      {item.change}
                    </Typography>

                  </CardContent>

                </Card>

              </Grid>

            ))}

          </Grid>

          {/* Quick Actions */}

          <Box sx={{ mt: 4, mb: 4 }}>

            <Typography
              fontSize={18}
              fontWeight={800}
              color="#0F172A"
              mb={2}
            >
              Quick Actions
            </Typography>

            <Grid container spacing={2}>

              <Grid item xs={12} sm={6} md={4}>

                <Button
                  fullWidth
                  variant="contained"
                  startIcon={<PersonAdd />}
                  onClick={() => router.push("/admin/doctors")}
                  sx={{
                    py: 1.8,
                    borderRadius: 2,
                    textTransform: "none",
                    fontWeight: 700,
                    background: "#2563EB"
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
                  onClick={() => router.push("/admin/appointments")}
                  sx={{
                    py: 1.8,
                    borderRadius: 2,
                    textTransform: "none",
                    fontWeight: 700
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
                    borderRadius: 2,
                    textTransform: "none",
                    fontWeight: 700
                  }}
                >
                  View Reports
                </Button>

              </Grid>

            </Grid>

          </Box>

          {/* Recent Appointments */}

          <Card
            elevation={0}
            sx={{
              borderRadius: 3,
              border: "1px solid #E2E8F0",
              mb: 3
            }}
          >

            <CardContent sx={{ p: 2.5 }}>

              <Box
                display="flex"
                justifyContent="space-between"
                alignItems="center"
                mb={2}
              >

                <Box>

                  <Typography fontSize={18} fontWeight={800}>
                    Recent Appointments
                  </Typography>

                  <Typography fontSize={12} color="#64748B">
                    Latest patient appointments
                  </Typography>

                </Box>

                <Button
                  endIcon={<ArrowForward />}
                  onClick={() => router.push("/admin/appointments")}
                  sx={{ textTransform: "none" }}
                >
                  View All
                </Button>

              </Box>

              <TableContainer>

                <Table sx={{ minWidth: 650 }}>

                  <TableHead>

                    <TableRow sx={{ background: "#F8FAFC" }}>

                      <TableCell sx={{ fontWeight: 700 }}>
                        Appointment ID
                      </TableCell>

                      <TableCell sx={{ fontWeight: 700 }}>
                        Patient
                      </TableCell>

                      <TableCell sx={{ fontWeight: 700 }}>
                        Doctor
                      </TableCell>

                      <TableCell sx={{ fontWeight: 700 }}>
                        Specialist
                      </TableCell>

                      <TableCell sx={{ fontWeight: 700 }}>
                        Date
                      </TableCell>

                      <TableCell sx={{ fontWeight: 700 }}>
                        Status
                      </TableCell>

                    </TableRow>

                  </TableHead>

                  <TableBody>

                    {appointments.map((appointment) => (

                      <TableRow key={appointment.id} hover>

                        <TableCell>
                          <Typography fontSize={12} fontWeight={700}>
                            {appointment.id}
                          </Typography>
                        </TableCell>

                        <TableCell>
                          {appointment.patient}
                        </TableCell>

                        <TableCell>
                          {appointment.doctor}
                        </TableCell>

                        <TableCell>
                          {appointment.specialist}
                        </TableCell>

                        <TableCell>
                          {appointment.date}
                        </TableCell>

                        <TableCell>

                          <Chip
                            size="small"
                            label={appointment.status}
                            color={
                              appointment.status === "Completed"
                                ? "success"
                                : appointment.status === "Confirmed"
                                ? "primary"
                                : "warning"
                            }
                          />

                        </TableCell>

                      </TableRow>

                    ))}

                  </TableBody>

                </Table>

              </TableContainer>

            </CardContent>

          </Card>

          {/* Recently Registered Doctors */}

          <Card
            elevation={0}
            sx={{
              borderRadius: 3,
              border: "1px solid #E2E8F0"
            }}
          >

            <CardContent sx={{ p: 2.5 }}>

              <Box
                display="flex"
                justifyContent="space-between"
                alignItems="center"
                mb={2}
              >

                <Box>

                  <Typography fontSize={18} fontWeight={800}>
                    Doctor Management
                  </Typography>

                  <Typography fontSize={12} color="#64748B">
                    Recently added doctors
                  </Typography>

                </Box>

                <Button
                  endIcon={<ArrowForward />}
                  onClick={() => router.push("/admin/doctors")}
                  sx={{ textTransform: "none" }}
                >
                  View All
                </Button>

              </Box>

              <Grid container spacing={2}>

                {doctors.map((doctor) => (

                  <Grid item xs={12} md={4} key={doctor.id}>

                    <Box
                      sx={{
                        p: 2,
                        border: "1px solid #E2E8F0",
                        borderRadius: 2
                      }}
                    >

                      <Box
                        display="flex"
                        alignItems="center"
                        gap={1.5}
                      >

                        <Avatar
                          sx={{
                            bgcolor: "#DBEAFE",
                            color: "#2563EB",
                            width: 45,
                            height: 45
                          }}
                        >
                          <MedicalServices />
                        </Avatar>

                        <Box>

                          <Typography fontWeight={700} fontSize={14}>
                            {doctor.name}
                          </Typography>

                          <Typography fontSize={11} color="#64748B">
                            {doctor.id}
                          </Typography>

                        </Box>

                      </Box>

                      <Divider sx={{ my: 2 }} />

                      <Typography fontSize={12} color="#64748B">
                        Specialization
                      </Typography>

                      <Typography fontSize={13} fontWeight={600} mb={1}>
                        {doctor.specialization}
                      </Typography>

                      <Typography fontSize={12} color="#64748B">
                        Hospital
                      </Typography>

                      <Typography fontSize={13} fontWeight={600} mb={2}>
                        {doctor.hospital}
                      </Typography>

                      <Chip
                        size="small"
                        label={doctor.status}
                        color={
                          doctor.status === "Available"
                            ? "success"
                            : "default"
                        }
                      />

                    </Box>

                  </Grid>

                ))}

              </Grid>

            </CardContent>

          </Card>

          {/* Footer */}

          <Box
            sx={{
              textAlign: "center",
              mt: 4,
              pb: 2
            }}
          >

            <Typography fontSize={12} color="#94A3B8">
              © 2026 CareBridge. Admin Management Portal.
            </Typography>

          </Box>

        </Box>

      </Box>

    </Box>

  );
}