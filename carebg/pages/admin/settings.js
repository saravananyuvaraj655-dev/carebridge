import React, { useEffect, useState } from "react";

import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  TextField,
  Switch,
  Divider,
  Snackbar,
  Alert,
  Avatar,
  Chip,
  MenuItem,
  Stack,
} from "@mui/material";

import {
  Person,
  Notifications,
  Settings,
  Security,
  Save,
  Lock,
  AdminPanelSettings,
  Email,
  RestartAlt,
  Shield,
  CalendarMonth,
} from "@mui/icons-material";

export default function AdminSettings() {
  const [profile, setProfile] = useState({
    name: "CareBridge Admin",
    email: "",
    role: "Administrator",
  });

  const [preferences, setPreferences] = useState({
    patientAlerts: true,
    appointmentAlerts: true,
    emergencyAlerts: true,
    emailNotifications: false,
    soundNotifications: true,
  });

  const [system, setSystem] = useState({
    platformName: "CareBridge",
    timezone: "Asia/Kolkata",
    dateFormat: "DD/MM/YYYY",
  });

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  // ==========================================
  // LOAD SETTINGS
  // ==========================================

  useEffect(() => {
    try {
      const savedProfile = localStorage.getItem(
        "carebridge_admin_profile"
      );

      const savedPreferences = localStorage.getItem(
        "carebridge_admin_preferences"
      );

      const savedSystem = localStorage.getItem(
        "carebridge_admin_system"
      );

      const loginUser = localStorage.getItem("user");

      if (savedProfile) {
        setProfile((prev) => ({
          ...prev,
          ...JSON.parse(savedProfile),
        }));
      } else if (loginUser) {
        const user = JSON.parse(loginUser);

        setProfile((prev) => ({
          ...prev,
          name: user.name || prev.name,
          email: user.email || prev.email,
        }));
      }

      if (savedPreferences) {
        setPreferences((prev) => ({
          ...prev,
          ...JSON.parse(savedPreferences),
        }));
      }

      if (savedSystem) {
        setSystem((prev) => ({
          ...prev,
          ...JSON.parse(savedSystem),
        }));
      }
    } catch (error) {
      console.error("Settings loading error:", error);
    }
  }, []);

  // ==========================================
  // MESSAGE
  // ==========================================

  const showMessage = (message, severity = "success") => {
    setSnackbar({
      open: true,
      message,
      severity,
    });
  };

  // ==========================================
  // HANDLE PROFILE
  // ==========================================

  const handleProfileChange = (e) => {
    const { name, value } = e.target;

    setProfile((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ==========================================
  // HANDLE PREFERENCES
  // ==========================================

  const handlePreferenceChange = (e) => {
    const { name, checked } = e.target;

    setPreferences((prev) => ({
      ...prev,
      [name]: checked,
    }));
  };

  // ==========================================
  // HANDLE SYSTEM
  // ==========================================

  const handleSystemChange = (e) => {
    const { name, value } = e.target;

    setSystem((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ==========================================
  // SAVE PROFILE
  // ==========================================

  const saveProfile = () => {
    localStorage.setItem(
      "carebridge_admin_profile",
      JSON.stringify(profile)
    );

    showMessage("Profile settings saved successfully");
  };

  // ==========================================
  // SAVE PREFERENCES
  // ==========================================

  const savePreferences = () => {
    localStorage.setItem(
      "carebridge_admin_preferences",
      JSON.stringify(preferences)
    );

    showMessage("Notification preferences saved successfully");
  };

  // ==========================================
  // SAVE SYSTEM
  // ==========================================

  const saveSystem = () => {
    localStorage.setItem(
      "carebridge_admin_system",
      JSON.stringify(system)
    );

    showMessage("System preferences saved successfully");
  };

  // ==========================================
  // RESET SETTINGS
  // ==========================================

  const resetSettings = () => {
    const confirmReset = window.confirm(
      "Are you sure you want to reset your saved settings?"
    );

    if (!confirmReset) return;

    localStorage.removeItem("carebridge_admin_profile");
    localStorage.removeItem("carebridge_admin_preferences");
    localStorage.removeItem("carebridge_admin_system");

    setProfile({
      name: "CareBridge Admin",
      email: "",
      role: "Administrator",
    });

    setPreferences({
      patientAlerts: true,
      appointmentAlerts: true,
      emergencyAlerts: true,
      emailNotifications: false,
      soundNotifications: true,
    });

    setSystem({
      platformName: "CareBridge",
      timezone: "Asia/Kolkata",
      dateFormat: "DD/MM/YYYY",
    });

    showMessage("Settings reset successfully");
  };

  // ==========================================
  // SECTION HEADER
  // ==========================================

  const SectionHeader = ({
    icon,
    title,
    description,
  }) => (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 2,
        mb: 2.5,
      }}
    >
      <Box
        sx={{
          width: 46,
          height: 46,
          flexShrink: 0,
          borderRadius: 2,
          bgcolor: "#eff6ff",
          color: "#2563eb",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {icon}
      </Box>

      <Box>
        <Typography fontWeight={700} fontSize={16}>
          {title}
        </Typography>

        <Typography
          fontSize={13}
          color="text.secondary"
          mt={0.4}
        >
          {description}
        </Typography>
      </Box>
    </Box>
  );

  // ==========================================
  // SETTINGS CARD
  // ==========================================

  const SettingsCard = ({ children }) => (
    <Card
      sx={{
        width: "100%",
        border: "1px solid #e5e7eb",
        borderRadius: 3,
        boxShadow: "none",
        bgcolor: "#ffffff",
      }}
    >
      <CardContent
        sx={{
          p: {
            xs: 2,
            md: 3,
          },
          "&:last-child": {
            pb: 3,
          },
        }}
      >
        {children}
      </CardContent>
    </Card>
  );

  // ==========================================
  // PREFERENCE ROW
  // ==========================================

  const PreferenceRow = ({
    name,
    title,
    description,
  }) => (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: "minmax(0, 1fr) auto",
        alignItems: "center",
        gap: 2,
        py: 2,
      }}
    >
      <Box>
        <Typography
          fontSize={14}
          fontWeight={600}
          color="#172033"
        >
          {title}
        </Typography>

        <Typography
          fontSize={12}
          color="text.secondary"
          mt={0.5}
        >
          {description}
        </Typography>
      </Box>

      <Switch
        checked={preferences[name]}
        onChange={handlePreferenceChange}
        name={name}
        color="primary"
      />
    </Box>
  );

  // ==========================================
  // MAIN UI
  // ==========================================

  return (
    <Box
      sx={{
        minHeight: "100vh",
        width: "100%",
        bgcolor: "#f5f7fb",
        p: {
          xs: 2,
          md: 3,
        },
        boxSizing: "border-box",
      }}
    >
      <Box
        sx={{
          width: "100%",
          maxWidth: "1600px",
          mx: "auto",
        }}
      >

        {/* ==================================
            PAGE HEADER
        ================================== */}

        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: {
              xs: "flex-start",
              md: "center",
            },
            flexDirection: {
              xs: "column",
              md: "row",
            },
            gap: 2,
            mb: 3,
          }}
        >
          <Box>
            <Typography
              variant="h5"
              fontWeight={700}
              color="#172033"
            >
              Admin Settings
            </Typography>

            <Typography
              fontSize={13}
              color="text.secondary"
              mt={0.5}
            >
              CareBridge / Settings
            </Typography>

            <Typography
              fontSize={14}
              color="text.secondary"
              mt={1}
            >
              Manage your administrator profile and platform preferences.
            </Typography>
          </Box>

          <Button
            variant="outlined"
            color="error"
            startIcon={<RestartAlt />}
            onClick={resetSettings}
            sx={{
              textTransform: "none",
              borderRadius: 2,
              height: 40,
              px: 2,
            }}
          >
            Reset Settings
          </Button>
        </Box>

        {/* ==================================
            ADMIN PROFILE
        ================================== */}

        <Box mb={3}>
          <SettingsCard>
            <SectionHeader
              icon={<Person />}
              title="Admin Profile"
              description="Manage your administrator account information."
            />

            <Divider sx={{ mb: 3 }} />

            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 2,
                mb: 3,
              }}
            >
              <Avatar
                sx={{
                  width: 64,
                  height: 64,
                  bgcolor: "#2563eb",
                  fontSize: 25,
                  fontWeight: 700,
                }}
              >
                {profile.name?.charAt(0)?.toUpperCase() || "A"}
              </Avatar>

              <Box>
                <Typography fontWeight={700}>
                  {profile.name}
                </Typography>

                <Typography
                  color="text.secondary"
                  fontSize={13}
                >
                  {profile.role}
                </Typography>

                <Chip
                  label="Administrator"
                  size="small"
                  color="primary"
                  sx={{ mt: 1 }}
                />
              </Box>
            </Box>

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  md: "repeat(2, minmax(0, 1fr))",
                },
                gap: 2,
                maxWidth: 900,
              }}
            >
              <TextField
                fullWidth
                label="Admin Name"
                name="name"
                value={profile.name}
                onChange={handleProfileChange}
              />

              <TextField
                fullWidth
                label="Email Address"
                name="email"
                value={profile.email}
                onChange={handleProfileChange}
              />
            </Box>

            <Box mt={3}>
              <Button
                variant="contained"
                startIcon={<Save />}
                onClick={saveProfile}
                sx={{
                  textTransform: "none",
                  borderRadius: 2,
                  boxShadow: "none",
                }}
              >
                Save Profile
              </Button>
            </Box>
          </SettingsCard>
        </Box>

        {/* ==================================
            NOTIFICATION PREFERENCES
        ================================== */}

        <Box mb={3}>
          <SettingsCard>
            <SectionHeader
              icon={<Notifications />}
              title="Notification Preferences"
              description="Choose which notifications you want to receive."
            />

            <Divider sx={{ mb: 1 }} />

            <PreferenceRow
              name="patientAlerts"
              title="Patient Registration Alerts"
              description="Receive alerts when a new patient registers."
            />

            <Divider />

            <PreferenceRow
              name="appointmentAlerts"
              title="Appointment Notifications"
              description="Receive alerts for new appointment bookings."
            />

            <Divider />

            <PreferenceRow
              name="emergencyAlerts"
              title="Emergency Alerts"
              description="Receive alerts when patients have emergency escalations."
            />

            <Divider />

            <PreferenceRow
              name="emailNotifications"
              title="Email Notifications"
              description="Preference for receiving notifications through email."
            />

            <Divider />

            <PreferenceRow
              name="soundNotifications"
              title="Sound Notifications"
              description="Preference for sound alerts."
            />

            <Box mt={2}>
              <Button
                variant="contained"
                startIcon={<Save />}
                onClick={savePreferences}
                sx={{
                  textTransform: "none",
                  borderRadius: 2,
                  boxShadow: "none",
                }}
              >
                Save Preferences
              </Button>
            </Box>
          </SettingsCard>
        </Box>

        {/* ==================================
            SYSTEM PREFERENCES
        ================================== */}

        <Box mb={3}>
          <SettingsCard>
            <SectionHeader
              icon={<Settings />}
              title="System Preferences"
              description="Configure basic platform display preferences."
            />

            <Divider sx={{ mb: 3 }} />

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  sm: "repeat(2, minmax(0, 1fr))",
                  lg: "repeat(3, minmax(0, 1fr))",
                },
                gap: 2,
              }}
            >
              <TextField
                fullWidth
                label="Platform Name"
                name="platformName"
                value={system.platformName}
                onChange={handleSystemChange}
              />

              <TextField
                select
                fullWidth
                label="Timezone"
                name="timezone"
                value={system.timezone}
                onChange={handleSystemChange}
              >
                <MenuItem value="Asia/Kolkata">
                  India Standard Time
                </MenuItem>

                <MenuItem value="UTC">
                  UTC
                </MenuItem>

                <MenuItem value="Europe/Berlin">
                  Central European Time
                </MenuItem>

                <MenuItem value="America/New_York">
                  Eastern Time
                </MenuItem>
              </TextField>

              <TextField
                select
                fullWidth
                label="Date Format"
                name="dateFormat"
                value={system.dateFormat}
                onChange={handleSystemChange}
              >
                <MenuItem value="DD/MM/YYYY">
                  DD/MM/YYYY
                </MenuItem>

                <MenuItem value="MM/DD/YYYY">
                  MM/DD/YYYY
                </MenuItem>

                <MenuItem value="YYYY-MM-DD">
                  YYYY-MM-DD
                </MenuItem>
              </TextField>
            </Box>

            <Box mt={3}>
              <Button
                variant="contained"
                startIcon={<Save />}
                onClick={saveSystem}
                sx={{
                  textTransform: "none",
                  borderRadius: 2,
                  boxShadow: "none",
                }}
              >
                Save System Settings
              </Button>
            </Box>
          </SettingsCard>
        </Box>

        {/* ==================================
            SECURITY SETTINGS
        ================================== */}

        <Box mb={3}>
          <SettingsCard>
            <SectionHeader
              icon={<Security />}
              title="Security Settings"
              description="Review administrator account security."
            />

            <Divider sx={{ mb: 3 }} />

            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 2,
                p: 2,
                border: "1px solid #e5e7eb",
                borderRadius: 2,
                mb: 2,
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 2,
                }}
              >
                <Box
                  sx={{
                    width: 46,
                    height: 46,
                    borderRadius: 2,
                    bgcolor: "#f0fdf4",
                    color: "#16a34a",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Lock />
                </Box>

                <Box>
                  <Typography fontWeight={600} fontSize={14}>
                    Account Security
                  </Typography>

                  <Typography
                    fontSize={12}
                    color="text.secondary"
                    mt={0.5}
                  >
                    Protect administrator access to CareBridge.
                  </Typography>
                </Box>
              </Box>

              <Chip
                label="Review Required"
                color="warning"
                size="small"
              />
            </Box>

            <Box
              sx={{
                display: "flex",
                alignItems: "flex-start",
                gap: 2,
                p: 2,
                borderRadius: 2,
                bgcolor: "#f8fafc",
              }}
            >
              <AdminPanelSettings
                sx={{
                  color: "#64748b",
                  mt: 0.3,
                }}
              />

              <Box>
                <Typography fontWeight={600} fontSize={14}>
                  Administrator Access
                </Typography>

                <Typography
                  fontSize={12}
                  color="text.secondary"
                  mt={0.5}
                  lineHeight={1.7}
                >
                  Admin routes should be protected with
                  authentication and role-based authorization
                  before public deployment.
                </Typography>
              </Box>
            </Box>
          </SettingsCard>
        </Box>

        {/* FOOTER */}

        <Typography
          textAlign="center"
          fontSize={12}
          color="text.secondary"
          py={2}
        >
          CareBridge Administration Portal
        </Typography>
      </Box>

      {/* ==================================
          SNACKBAR
      ================================== */}

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
        onClose={() =>
          setSnackbar((prev) => ({
            ...prev,
            open: false,
          }))
        }
      >
        <Alert
          severity={snackbar.severity}
          variant="filled"
          onClose={() =>
            setSnackbar((prev) => ({
              ...prev,
              open: false,
            }))
          }
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}