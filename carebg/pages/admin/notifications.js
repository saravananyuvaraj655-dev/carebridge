import React, { useEffect, useState } from "react";

import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Chip,
  Stack,
  Divider,
  CircularProgress,
  IconButton,
  Snackbar,
  Alert,
  Grid,
  Tooltip,
  Container,
} from "@mui/material";

import {
  Refresh,
  Notifications,
  PersonAdd,
  CalendarMonth,
  Warning,
  DoneAll,
  Delete,
  MarkEmailRead,
  AccessTime,
  Inbox,
} from "@mui/icons-material";

const API = "http://localhost:5000";

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  // ==========================================
  // SHOW MESSAGE
  // ==========================================

  const showMessage = (message, severity = "success") => {
    setSnackbar({
      open: true,
      message,
      severity,
    });
  };

  // ==========================================
  // FETCH NOTIFICATIONS
  // ==========================================

  const fetchNotifications = async () => {
    try {
      setLoading(true);

      const response = await fetch(
        `${API}/admin/notifications`
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to fetch notifications"
        );
      }

      setNotifications(result.notifications || []);
      setUnreadCount(result.unreadCount || 0);
    } catch (error) {
      showMessage(error.message, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  // ==========================================
  // MARK NOTIFICATION AS READ
  // ==========================================

  const markAsRead = async (id) => {
    try {
      const response = await fetch(
        `${API}/admin/notifications/${id}/read`,
        {
          method: "PATCH",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to update notification"
        );
      }

      setNotifications((previous) =>
        previous.map((item) =>
          item._id === id
            ? { ...item, isRead: true }
            : item
        )
      );

      setUnreadCount((previous) =>
        Math.max(0, previous - 1)
      );

      showMessage("Notification marked as read");
    } catch (error) {
      showMessage(error.message, "error");
    }
  };

  // ==========================================
  // MARK ALL AS READ
  // ==========================================

  const markAllAsRead = async () => {
    try {
      const response = await fetch(
        `${API}/admin/notifications/read-all`,
        {
          method: "PATCH",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to update notifications"
        );
      }

      setNotifications((previous) =>
        previous.map((item) => ({
          ...item,
          isRead: true,
        }))
      );

      setUnreadCount(0);

      showMessage("All notifications marked as read");
    } catch (error) {
      showMessage(error.message, "error");
    }
  };

  // ==========================================
  // DELETE NOTIFICATION
  // ==========================================

  const deleteNotification = async (id) => {
    try {
      const response = await fetch(
        `${API}/admin/notifications/${id}`,
        {
          method: "DELETE",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to delete notification"
        );
      }

      const deleted = notifications.find(
        (item) => item._id === id
      );

      setNotifications((previous) =>
        previous.filter((item) => item._id !== id)
      );

      if (deleted && !deleted.isRead) {
        setUnreadCount((previous) =>
          Math.max(0, previous - 1)
        );
      }

      showMessage("Notification deleted successfully");
    } catch (error) {
      showMessage(error.message, "error");
    }
  };

  // ==========================================
  // NOTIFICATION ICON
  // ==========================================

  const getNotificationIcon = (type) => {
    switch (type) {
      case "Patient Registration":
        return <PersonAdd />;

      case "New Appointment":
        return <CalendarMonth />;

      case "Emergency Alert":
        return <Warning />;

      default:
        return <Notifications />;
    }
  };

  // ==========================================
  // NOTIFICATION COLOR
  // ==========================================

  const getNotificationColor = (type) => {
    switch (type) {
      case "Patient Registration":
        return "#2563eb";

      case "New Appointment":
        return "#16a34a";

      case "Emergency Alert":
        return "#dc2626";

      default:
        return "#64748b";
    }
  };

  // ==========================================
  // FILTER NOTIFICATIONS
  // ==========================================

  const filteredNotifications = notifications.filter(
    (item) => {
      if (filter === "Unread") {
        return !item.isRead;
      }

      if (filter === "Read") {
        return item.isRead;
      }

      if (filter === "Emergency") {
        return item.type === "Emergency Alert";
      }

      if (filter === "Appointments") {
        return item.type === "New Appointment";
      }

      if (filter === "Patients") {
        return item.type === "Patient Registration";
      }

      return true;
    }
  );

  // ==========================================
  // FORMAT DATE
  // ==========================================

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // ==========================================
  // STATISTICS CARD
  // ==========================================

  const StatCard = ({
    title,
    value,
    icon,
    color,
    subtitle,
  }) => {
    return (
      <Card
        sx={{
          height: "100%",
          border: "1px solid #e5e7eb",
          borderRadius: 3,
          boxShadow: "none",
          backgroundColor: "#ffffff",
        }}
      >
        <CardContent
          sx={{
            p: 2.5,
            "&:last-child": {
              pb: 2.5,
            },
          }}
        >
          <Box
            display="flex"
            alignItems="flex-start"
            justifyContent="space-between"
            gap={2}
          >
            <Box>
              <Typography
                fontSize={14}
                color="text.secondary"
                fontWeight={500}
              >
                {title}
              </Typography>

              <Typography
                variant="h4"
                fontWeight={700}
                sx={{
                  mt: 1,
                  color: "#172033",
                }}
              >
                {value}
              </Typography>

              <Typography
                fontSize={12}
                color="text.secondary"
                sx={{
                  mt: 1,
                }}
              >
                {subtitle}
              </Typography>
            </Box>

            <Box
              sx={{
                width: 48,
                height: 48,
                borderRadius: 2.5,
                backgroundColor: `${color}15`,
                color: color,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              {icon}
            </Box>
          </Box>
        </CardContent>
      </Card>
    );
  };

  // ==========================================
  // MAIN COMPONENT
  // ==========================================

  return (
    <Box
      sx={{
        minHeight: "100vh",
        backgroundColor: "#f5f7fb",
        padding: {
          xs: 2,
          md: 3,
        },
      }}
    >
      <Container
        maxWidth={false}
        disableGutters
        sx={{
          width: "100%",
          maxWidth: "1600px",
          margin: "0 auto",
        }}
      >
        {/* ======================================
            HEADER
        ====================================== */}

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
            marginBottom: 3,
          }}
        >
          <Box>
            <Typography
              variant="h5"
              fontWeight={700}
              sx={{
                color: "#172033",
              }}
            >
              Notifications
            </Typography>

            <Typography
              fontSize={13}
              color="text.secondary"
              sx={{
                marginTop: 0.5,
              }}
            >
              CareBridge / Notifications
            </Typography>

            <Typography
              fontSize={14}
              color="text.secondary"
              sx={{
                marginTop: 1,
              }}
            >
              Monitor important activities and system alerts.
            </Typography>
          </Box>

          <Stack
            direction="row"
            spacing={1}
            sx={{
              flexWrap: "wrap",
            }}
          >
            <Button
              variant="outlined"
              startIcon={<Refresh />}
              onClick={fetchNotifications}
              sx={{
                textTransform: "none",
                borderRadius: 2,
                px: 2,
                height: 40,
              }}
            >
              Refresh
            </Button>

            <Button
              variant="contained"
              startIcon={<DoneAll />}
              onClick={markAllAsRead}
              disabled={unreadCount === 0}
              sx={{
                textTransform: "none",
                borderRadius: 2,
                px: 2,
                height: 40,
                boxShadow: "none",
              }}
            >
              Mark All Read
            </Button>
          </Stack>
        </Box>

        {/* ======================================
            STATISTICS CARDS
        ====================================== */}

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, minmax(0, 1fr))",
              md: "repeat(3, minmax(0, 1fr))",
            },
            gap: 2,
            marginBottom: 3,
          }}
        >
          <StatCard
            title="Total Notifications"
            value={notifications.length}
            icon={<Notifications />}
            color="#2563eb"
            subtitle="All system notifications"
          />

          <StatCard
            title="Unread Notifications"
            value={unreadCount}
            icon={<Inbox />}
            color="#dc2626"
            subtitle="Require your attention"
          />

          <StatCard
            title="Read Notifications"
            value={notifications.length - unreadCount}
            icon={<DoneAll />}
            color="#16a34a"
            subtitle="Previously reviewed"
          />
        </Box>

        {/* ======================================
            FILTER SECTION
        ====================================== */}

        <Card
          sx={{
            border: "1px solid #e5e7eb",
            borderRadius: 3,
            boxShadow: "none",
            marginBottom: 3,
          }}
        >
          <CardContent
            sx={{
              p: 2.5,
              "&:last-child": {
                pb: 2.5,
              },
            }}
          >
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 2,
              }}
            >
              <Typography
                fontWeight={700}
                fontSize={15}
                color="#172033"
              >
                Filter Notifications
              </Typography>

              <Stack
                direction="row"
                spacing={1}
                flexWrap="wrap"
                useFlexGap
              >
                {[
                  "All",
                  "Unread",
                  "Read",
                  "Emergency",
                  "Appointments",
                  "Patients",
                ].map((item) => (
                  <Button
                    key={item}
                    size="small"
                    variant={
                      filter === item
                        ? "contained"
                        : "outlined"
                    }
                    onClick={() => setFilter(item)}
                    sx={{
                      textTransform: "none",
                      borderRadius: 2,
                      px: 2,
                      height: 36,
                      boxShadow: "none",
                    }}
                  >
                    {item}
                  </Button>
                ))}
              </Stack>
            </Box>
          </CardContent>
        </Card>

        {/* ======================================
            NOTIFICATION LIST
        ====================================== */}

        <Card
          sx={{
            border: "1px solid #e5e7eb",
            borderRadius: 3,
            boxShadow: "none",
            backgroundColor: "#ffffff",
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
            {/* LIST HEADER */}

            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 2,
              }}
            >
              <Box>
                <Typography
                  fontWeight={700}
                  fontSize={17}
                  color="#172033"
                >
                  Recent Notifications
                </Typography>

                <Typography
                  fontSize={13}
                  color="text.secondary"
                  sx={{
                    marginTop: 0.5,
                  }}
                >
                  Showing {filteredNotifications.length} notifications
                </Typography>
              </Box>

              <Chip
                label={filter}
                size="small"
                color="primary"
                variant="outlined"
              />
            </Box>

            <Divider sx={{ marginBottom: 2 }} />

            {/* LOADING */}

            {loading ? (
              <Box
                sx={{
                  minHeight: 250,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <CircularProgress />
              </Box>
            ) : filteredNotifications.length === 0 ? (
              /* EMPTY STATE */

              <Box
                sx={{
                  minHeight: 300,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  textAlign: "center",
                  width: "100%",
                }}
              >
                <Box
                  sx={{
                    width: 75,
                    height: 75,
                    borderRadius: "50%",
                    backgroundColor: "#f1f5f9",
                    color: "#94a3b8",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginBottom: 2,
                  }}
                >
                  <Notifications
                    sx={{
                      fontSize: 36,
                    }}
                  />
                </Box>

                <Typography
                  fontWeight={700}
                  fontSize={16}
                  color="#172033"
                >
                  No notifications found
                </Typography>

                <Typography
                  fontSize={13}
                  color="text.secondary"
                  sx={{
                    marginTop: 1,
                  }}
                >
                  New activity alerts will appear here.
                </Typography>
              </Box>
            ) : (
              /* NOTIFICATION ITEMS */

              <Stack spacing={2}>
                {filteredNotifications.map((item) => {
                  const color = getNotificationColor(item.type);

                  return (
                    <Box
                      key={item._id}
                      sx={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: 2,
                        padding: 2,
                        border: "1px solid #e5e7eb",
                        borderRadius: 2.5,
                        backgroundColor: item.isRead
                          ? "#ffffff"
                          : "#f8fbff",
                        transition: "0.2s",
                        "&:hover": {
                          borderColor: "#bfdbfe",
                          boxShadow:
                            "0 3px 12px rgba(0,0,0,0.04)",
                        },
                      }}
                    >
                      {/* NOTIFICATION ICON */}

                      <Box
                        sx={{
                          width: 46,
                          height: 46,
                          flexShrink: 0,
                          borderRadius: 2,
                          backgroundColor: `${color}15`,
                          color: color,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        {getNotificationIcon(item.type)}
                      </Box>

                      {/* NOTIFICATION DETAILS */}

                      <Box
                        sx={{
                          flex: 1,
                          minWidth: 0,
                        }}
                      >
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            flexWrap: "wrap",
                            gap: 1,
                          }}
                        >
                          <Typography
                            fontWeight={700}
                            fontSize={14}
                          >
                            {item.title}
                          </Typography>

                          {!item.isRead && (
                            <Chip
                              label="New"
                              color="primary"
                              size="small"
                              sx={{
                                height: 21,
                                fontSize: 11,
                              }}
                            />
                          )}
                        </Box>

                        <Typography
                          fontSize={13}
                          color="text.secondary"
                          sx={{
                            marginTop: 0.8,
                            overflowWrap: "anywhere",
                          }}
                        >
                          {item.message}
                        </Typography>

                        <Stack
                          direction="row"
                          alignItems="center"
                          spacing={1}
                          flexWrap="wrap"
                          useFlexGap
                          sx={{
                            marginTop: 1.5,
                          }}
                        >
                          <AccessTime
                            sx={{
                              fontSize: 15,
                              color: "#94a3b8",
                            }}
                          />

                          <Typography
                            fontSize={11}
                            color="text.secondary"
                          >
                            {formatDate(item.createdAt)}
                          </Typography>

                          <Chip
                            label={item.type}
                            size="small"
                            variant="outlined"
                            sx={{
                              height: 23,
                              fontSize: 10,
                            }}
                          />
                        </Stack>
                      </Box>

                      {/* ACTION BUTTONS */}

                      <Stack
                        direction="row"
                        spacing={0.5}
                        sx={{
                          flexShrink: 0,
                        }}
                      >
                        {!item.isRead && (
                          <Tooltip title="Mark as read">
                            <IconButton
                              size="small"
                              color="primary"
                              onClick={() =>
                                markAsRead(item._id)
                              }
                            >
                              <MarkEmailRead fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        )}

                        <Tooltip title="Delete notification">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() =>
                              deleteNotification(item._id)
                            }
                          >
                            <Delete fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    </Box>
                  );
                })}
              </Stack>
            )}
          </CardContent>
        </Card>
      </Container>

      {/* ======================================
          SNACKBAR
      ====================================== */}

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
        onClose={() =>
          setSnackbar((previous) => ({
            ...previous,
            open: false,
          }))
        }
      >
        <Alert
          severity={snackbar.severity}
          variant="filled"
          onClose={() =>
            setSnackbar((previous) => ({
              ...previous,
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