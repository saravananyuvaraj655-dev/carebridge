import React, { useEffect, useMemo, useState } from "react";

import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  Grid,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import {
  Refresh,
  Search,
  Warning,
  LocalHospital,
  ReportProblem,
  CheckCircle,
  PendingActions,
  Visibility,
  Close,
  Person,
  Phone,
  Email,
  CalendarMonth,
  MedicalServices,
  Shield,
  AssignmentTurnedIn,
} from "@mui/icons-material";

const API = "http://localhost:5000";


// =====================================================
// STATISTIC CARD
// =====================================================

function StatCard({
  title,
  value,
  subtitle,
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
        border: "1px solid #e8edf5",
        transition: "0.2s",
        "&:hover": {
          transform: "translateY(-3px)",
          boxShadow: "0 8px 24px rgba(15,23,42,0.07)",
        },
      }}
    >
      <CardContent sx={{ p: 2.5 }}>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="flex-start"
        >
          <Box>
            <Typography
              color="text.secondary"
              fontSize={13}
              fontWeight={600}
            >
              {title}
            </Typography>

            <Typography
              fontSize={30}
              fontWeight={750}
              sx={{ mt: 1, color: "#172033" }}
            >
              {value}
            </Typography>

            <Typography
              fontSize={12}
              color="text.secondary"
              sx={{ mt: 0.5 }}
            >
              {subtitle}
            </Typography>
          </Box>

          <Avatar
            sx={{
              width: 48,
              height: 48,
              bgcolor: background,
              color: color,
              borderRadius: 2.5,
            }}
          >
            {icon}
          </Avatar>
        </Stack>
      </CardContent>
    </Card>
  );
}


// =====================================================
// STATUS CHIP
// =====================================================

function StatusChip({ status }) {
  const styles = {
    Open: {
      background: "#fff1f0",
      color: "#d92d20",
    },

    Acknowledged: {
      background: "#fff7e6",
      color: "#b76e00",
    },

    Resolved: {
      background: "#e8f8ef",
      color: "#16834a",
    },
  };

  const style = styles[status] || styles.Open;

  return (
    <Chip
      label={status || "Open"}
      size="small"
      sx={{
        fontWeight: 700,
        bgcolor: style.background,
        color: style.color,
        minWidth: 105,
      }}
    />
  );
}


// =====================================================
// RISK CHIP
// =====================================================

function RiskChip({ level }) {
  const critical = level === "Critical";

  return (
    <Chip
      label={level || "Unknown"}
      size="small"
      sx={{
        fontWeight: 700,
        bgcolor: critical ? "#fee2e2" : "#fff1dc",
        color: critical ? "#b91c1c" : "#b45309",
      }}
    />
  );
}


// =====================================================
// MAIN COMPONENT
// =====================================================

export default function Emergencies() {
  const [emergencies, setEmergencies] = useState([]);

  const [statistics, setStatistics] = useState({
    totalCases: 0,
    criticalCases: 0,
    highRiskCases: 0,
    openCases: 0,
    acknowledgedCases: 0,
    resolvedCases: 0,
  });

  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");

  const [riskFilter, setRiskFilter] = useState("All");

  const [statusFilter, setStatusFilter] = useState("All");

  const [selectedEmergency, setSelectedEmergency] =
    useState(null);

  const [detailsOpen, setDetailsOpen] = useState(false);

  const [updateStatus, setUpdateStatus] = useState("Open");

  const [adminNote, setAdminNote] = useState("");

  const [saving, setSaving] = useState(false);

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });


  // =====================================================
  // SNACKBAR
  // =====================================================

  const showMessage = (message, severity = "success") => {
    setSnackbar({
      open: true,
      message,
      severity,
    });
  };


  // =====================================================
  // FETCH EMERGENCY DATA
  // =====================================================

  const fetchEmergencies = async () => {
    try {
      setLoading(true);

      const response = await fetch(
        `${API}/admin/emergencies`
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to fetch emergency records"
        );
      }

      setEmergencies(data.emergencies || []);

      setStatistics(
        data.statistics || {
          totalCases: 0,
          criticalCases: 0,
          highRiskCases: 0,
          openCases: 0,
          acknowledgedCases: 0,
          resolvedCases: 0,
        }
      );

    } catch (error) {
      console.error("Emergency Fetch Error:", error);

      showMessage(
        error.message || "Failed to load emergency records",
        "error"
      );

    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    fetchEmergencies();
  }, []);


  // =====================================================
  // FILTER EMERGENCIES
  // =====================================================

  const filteredEmergencies = useMemo(() => {
    return emergencies.filter((item) => {
      const keyword = search.toLowerCase();

      const matchesSearch =
        !keyword ||
        item.patientId?.toLowerCase().includes(keyword) ||
        item.patientName?.toLowerCase().includes(keyword) ||
        item.patientEmail?.toLowerCase().includes(keyword);

      const matchesRisk =
        riskFilter === "All" ||
        item.riskLevel === riskFilter;

      const matchesStatus =
        statusFilter === "All" ||
        (item.status || "Open") === statusFilter;

      return (
        matchesSearch &&
        matchesRisk &&
        matchesStatus
      );
    });
  }, [
    emergencies,
    search,
    riskFilter,
    statusFilter,
  ]);


  // =====================================================
  // OPEN DETAILS
  // =====================================================

  const handleView = (item) => {
    setSelectedEmergency(item);

    setUpdateStatus(item.status || "Open");

    setAdminNote(item.adminNote || "");

    setDetailsOpen(true);
  };


  // =====================================================
  // UPDATE EMERGENCY STATUS
  // =====================================================

  const handleUpdate = async () => {
    if (!selectedEmergency) return;

    try {
      setSaving(true);

      const response = await fetch(
        `${API}/admin/emergencies/${selectedEmergency._id}`,
        {
          method: "PATCH",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            status: updateStatus,
            adminNote,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to update emergency"
        );
      }

      showMessage(data.message);

      setDetailsOpen(false);

      setSelectedEmergency(null);

      await fetchEmergencies();

    } catch (error) {
      showMessage(error.message, "error");

    } finally {
      setSaving(false);
    }
  };


  // =====================================================
  // DATE FORMAT
  // =====================================================

  const formatDate = (date) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not available";
    }

    return parsedDate.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };


  // =====================================================
  // PAGE
  // =====================================================

  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "#f5f7fb",
        p: {
          xs: 2,
          sm: 3,
          md: 4,
        },
      }}
    >

      {/* =================================================
          HEADER
      ================================================= */}

      <Stack
        direction={{
          xs: "column",
          sm: "row",
        }}
        justifyContent="space-between"
        alignItems={{
          xs: "flex-start",
          sm: "center",
        }}
        spacing={2}
        sx={{ mb: 3 }}
      >
        <Box>
          <Typography
            variant="h4"
            fontWeight={750}
            color="#172033"
            sx={{
              fontSize: {
                xs: 23,
                md: 29,
              },
            }}
          >
            Emergency Management
          </Typography>

          <Typography
            color="text.secondary"
            fontSize={14}
            sx={{ mt: 0.7 }}
          >
            CareBridge / Emergencies
          </Typography>

          <Typography
            color="text.secondary"
            fontSize={13}
            sx={{ mt: 0.5 }}
          >
            Monitor, review and manage patient emergency escalations.
          </Typography>
        </Box>

        <Button
          variant="outlined"
          startIcon={
            loading ? (
              <CircularProgress size={16} />
            ) : (
              <Refresh />
            )
          }
          onClick={fetchEmergencies}
          disabled={loading}
          sx={{
            borderRadius: 2,
            px: 2.5,
            py: 1,
            textTransform: "none",
            fontWeight: 700,
          }}
        >
          Refresh
        </Button>
      </Stack>


      {/* =================================================
          EMERGENCY ALERT BANNER
      ================================================= */}

      {statistics.openCases > 0 && (
        <Alert
          severity="warning"
          icon={<Warning />}
          sx={{
            mb: 3,
            borderRadius: 2.5,
            alignItems: "center",
          }}
        >
          <Typography fontWeight={700}>
            {statistics.openCases} emergency case(s) are awaiting admin review.
          </Typography>
        </Alert>
      )}


      {/* =================================================
          STATISTICS
      ================================================= */}

      <Box sx={{ mb: 3 }}>
        <Typography
          fontWeight={750}
          fontSize={17}
          color="#172033"
        >
          Emergency Overview
        </Typography>

        <Typography
          color="text.secondary"
          fontSize={13}
          sx={{ mb: 2 }}
        >
          Summary of emergency escalation records
        </Typography>

        <Grid container spacing={2}>
          <Grid item xs={12} sm={6} lg={4} xl={2}>
            <StatCard
              title="Total Cases"
              value={statistics.totalCases}
              subtitle="All emergency records"
              icon={<LocalHospital />}
              color="#2563eb"
              background="#e7efff"
            />
          </Grid>

          <Grid item xs={12} sm={6} lg={4} xl={2}>
            <StatCard
              title="Critical Cases"
              value={statistics.criticalCases}
              subtitle="Highest risk level"
             icon={<ReportProblem />}
              color="#dc2626"
              background="#fee2e2"
            />
          </Grid>

          <Grid item xs={12} sm={6} lg={4} xl={2}>
            <StatCard
              title="High Risk"
              value={statistics.highRiskCases}
              subtitle="High-risk escalations"
              icon={<Warning />}
              color="#d97706"
              background="#fef3c7"
            />
          </Grid>

          <Grid item xs={12} sm={6} lg={4} xl={2}>
            <StatCard
              title="Open Cases"
              value={statistics.openCases}
              subtitle="Awaiting review"
              icon={<PendingActions />}
              color="#dc2626"
              background="#fee2e2"
            />
          </Grid>

          <Grid item xs={12} sm={6} lg={4} xl={2}>
            <StatCard
              title="Acknowledged"
              value={statistics.acknowledgedCases}
              subtitle="Under review"
              icon={<Shield />}
              color="#d97706"
              background="#fef3c7"
            />
          </Grid>

          <Grid item xs={12} sm={6} lg={4} xl={2}>
            <StatCard
              title="Resolved"
              value={statistics.resolvedCases}
              subtitle="Marked as resolved"
              icon={<CheckCircle />}
              color="#16a34a"
              background="#dcfce7"
            />
          </Grid>
        </Grid>
      </Box>


      {/* =================================================
          EMERGENCY TABLE
      ================================================= */}

      <Card
        elevation={0}
        sx={{
          borderRadius: 3,
          border: "1px solid #e8edf5",
          overflow: "hidden",
        }}
      >

        {/* TABLE HEADER */}

        <Box
          sx={{
            p: 2.5,
            borderBottom: "1px solid #edf0f5",
          }}
        >
          <Typography
            fontSize={18}
            fontWeight={750}
            color="#172033"
          >
            Emergency Cases
          </Typography>

          <Typography
            fontSize={13}
            color="text.secondary"
            sx={{ mt: 0.5 }}
          >
            Search, filter and manage patient emergency records.
          </Typography>
        </Box>


        {/* FILTER SECTION */}

        <Box sx={{ p: 2.5 }}>
          <Grid container spacing={2} alignItems="center">

            <Grid item xs={12} md={5}>
              <TextField
                fullWidth
                size="small"
                placeholder="Search patient ID, name or email..."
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
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Risk Level</InputLabel>

                <Select
                  value={riskFilter}
                  label="Risk Level"
                  onChange={(e) =>
                    setRiskFilter(e.target.value)
                  }
                >
                  <MenuItem value="All">All Risk Levels</MenuItem>
                  <MenuItem value="Critical">Critical</MenuItem>
                  <MenuItem value="High">High</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Status</InputLabel>

                <Select
                  value={statusFilter}
                  label="Status"
                  onChange={(e) =>
                    setStatusFilter(e.target.value)
                  }
                >
                  <MenuItem value="All">All Statuses</MenuItem>
                  <MenuItem value="Open">Open</MenuItem>
                  <MenuItem value="Acknowledged">
                    Acknowledged
                  </MenuItem>
                  <MenuItem value="Resolved">Resolved</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={1}>
              <Button
                fullWidth
                variant="outlined"
                onClick={() => {
                  setSearch("");
                  setRiskFilter("All");
                  setStatusFilter("All");
                }}
                sx={{
                  textTransform: "none",
                  borderRadius: 2,
                  minWidth: 0,
                }}
              >
                Clear
              </Button>
            </Grid>
          </Grid>

          <Typography
            color="text.secondary"
            fontSize={13}
            sx={{ mt: 2 }}
          >
            Showing {filteredEmergencies.length} of{" "}
            {emergencies.length} emergency records
          </Typography>
        </Box>


        {/* TABLE */}

        <TableContainer
          sx={{
            width: "100%",
            overflowX: "auto",
          }}
        >
          <Table
            sx={{
              minWidth: 1050,
            }}
          >

            <TableHead>
              <TableRow
                sx={{
                  bgcolor: "#f1f5f9",
                }}
              >
                {[
                  "Patient",
                  "Emergency ID",
                  "Risk Score",
                  "Risk Level",
                  "Symptoms",
                  "Date & Time",
                  "Status",
                  "Action",
                ].map((heading) => (
                  <TableCell
                    key={heading}
                    sx={{
                      fontWeight: 750,
                      color: "#475569",
                      whiteSpace: "nowrap",
                      py: 2,
                    }}
                  >
                    {heading}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>


            <TableBody>

              {loading ? (
                <TableRow>
                  <TableCell
                    colSpan={8}
                    align="center"
                    sx={{ py: 8 }}
                  >
                    <CircularProgress />

                    <Typography
                      color="text.secondary"
                      sx={{ mt: 2 }}
                    >
                      Loading emergency records...
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : filteredEmergencies.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={8}
                    align="center"
                    sx={{ py: 8 }}
                  >
                    <LocalHospital
                      sx={{
                        fontSize: 45,
                        color: "#94a3b8",
                      }}
                    />

                    <Typography
                      fontWeight={700}
                      sx={{ mt: 1 }}
                    >
                      No emergency records found
                    </Typography>

                    <Typography
                      fontSize={13}
                      color="text.secondary"
                    >
                      Try changing your search or filters.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                filteredEmergencies.map((item) => (
                  <TableRow
                    key={item._id}
                    hover
                    sx={{
                      "& td": {
                        py: 2,
                        borderBottom: "1px solid #edf0f5",
                      },
                    }}
                  >

                    {/* PATIENT */}

                    <TableCell>
                      <Stack
                        direction="row"
                        spacing={1.2}
                        alignItems="center"
                      >
                        <Avatar
                          sx={{
                            width: 37,
                            height: 37,
                            bgcolor: "#e5edff",
                            color: "#2563eb",
                            fontWeight: 700,
                          }}
                        >
                          {item.patientName?.charAt(0)?.toUpperCase() || "P"}
                        </Avatar>

                        <Box>
                          <Typography
                            fontWeight={700}
                            fontSize={13}
                            noWrap
                          >
                            {item.patientName}
                          </Typography>

                          <Typography
                            fontSize={12}
                            color="text.secondary"
                          >
                            {item.patientId}
                          </Typography>
                        </Box>
                      </Stack>
                    </TableCell>


                    {/* EMERGENCY ID */}

                    <TableCell>
                      <Typography
                        fontSize={12}
                        fontWeight={600}
                        color="#475569"
                      >
                        {item._id?.slice(-8).toUpperCase()}
                      </Typography>
                    </TableCell>


                    {/* SCORE */}

                    <TableCell>
                      <Typography
                        fontSize={15}
                        fontWeight={750}
                        color={
                          item.riskScore >= 90
                            ? "#dc2626"
                            : "#d97706"
                        }
                      >
                        {item.riskScore}/100
                      </Typography>
                    </TableCell>


                    {/* RISK */}

                    <TableCell>
                      <RiskChip level={item.riskLevel} />
                    </TableCell>


                    {/* SYMPTOMS */}

                    <TableCell>
                      <Typography
                        fontSize={12}
                        color="#475569"
                        sx={{
                          maxWidth: 180,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {item.symptoms?.length
                          ? item.symptoms.join(", ")
                          : "Not available"}
                      </Typography>
                    </TableCell>


                    {/* DATE */}

                    <TableCell>
                      <Typography
                        fontSize={12}
                        color="#475569"
                        sx={{ minWidth: 130 }}
                      >
                        {formatDate(item.createdAt)}
                      </Typography>
                    </TableCell>


                    {/* STATUS */}

                    <TableCell>
                      <StatusChip status={item.status || "Open"} />
                    </TableCell>


                    {/* ACTION */}

                    <TableCell>
                      <IconButton
                        color="primary"
                        onClick={() => handleView(item)}
                        title="View emergency details"
                      >
                        <Visibility />
                      </IconButton>
                    </TableCell>

                  </TableRow>
                ))
              )}

            </TableBody>
          </Table>
        </TableContainer>
      </Card>


      {/* =================================================
          EMERGENCY DETAILS DIALOG
      ================================================= */}

      <Dialog
        open={detailsOpen}
        onClose={() => {
          if (!saving) setDetailsOpen(false);
        }}
        fullWidth
        maxWidth="md"
      >

        <DialogTitle
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            pr: 2,
          }}
        >
          <Box>
            <Typography
              fontSize={20}
              fontWeight={750}
            >
              Emergency Case Details
            </Typography>

            <Typography
              fontSize={12}
              color="text.secondary"
            >
              Review patient emergency information
            </Typography>
          </Box>

          <IconButton
            onClick={() => setDetailsOpen(false)}
            disabled={saving}
          >
            <Close />
          </IconButton>
        </DialogTitle>


        <Divider />


        {selectedEmergency && (
          <DialogContent sx={{ p: 3 }}>

            {/* RISK SUMMARY */}

            <Card
              elevation={0}
              sx={{
                bgcolor: "#fff5f4",
                border: "1px solid #fee2e2",
                borderRadius: 2.5,
                mb: 3,
              }}
            >
              <CardContent>
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  flexWrap="wrap"
                  gap={2}
                >
                  <Box>
                    <Typography
                      color="text.secondary"
                      fontSize={12}
                    >
                      Emergency Risk Score
                    </Typography>

                    <Typography
                      fontSize={34}
                      fontWeight={800}
                      color="#dc2626"
                    >
                      {selectedEmergency.riskScore}/100
                    </Typography>
                  </Box>

                  <Stack spacing={1}>
                    <RiskChip
                      level={selectedEmergency.riskLevel}
                    />

                    <StatusChip
                      status={selectedEmergency.status || "Open"}
                    />
                  </Stack>
                </Stack>
              </CardContent>
            </Card>


            {/* PATIENT INFORMATION */}

            <Typography
              fontWeight={750}
              fontSize={16}
              sx={{ mb: 2 }}
            >
              Patient Information
            </Typography>

            <Grid container spacing={2} sx={{ mb: 3 }}>

              <Grid item xs={12} sm={6}>
                <Stack direction="row" spacing={1.5}>
                  <Person color="action" />

                  <Box>
                    <Typography
                      fontSize={11}
                      color="text.secondary"
                    >
                      Patient Name
                    </Typography>

                    <Typography fontWeight={650}>
                      {selectedEmergency.patient?.name ||
                        "Unknown Patient"}
                    </Typography>
                  </Box>
                </Stack>
              </Grid>


              <Grid item xs={12} sm={6}>
                <Stack direction="row" spacing={1.5}>
                  <MedicalServices color="action" />

                  <Box>
                    <Typography
                      fontSize={11}
                      color="text.secondary"
                    >
                      Patient ID
                    </Typography>

                    <Typography fontWeight={650}>
                      {selectedEmergency.patientId}
                    </Typography>
                  </Box>
                </Stack>
              </Grid>


              <Grid item xs={12} sm={6}>
                <Stack direction="row" spacing={1.5}>
                  <Email color="action" />

                  <Box>
                    <Typography
                      fontSize={11}
                      color="text.secondary"
                    >
                      Email
                    </Typography>

                    <Typography fontWeight={650}>
                      {selectedEmergency.patient?.email ||
                        "Not available"}
                    </Typography>
                  </Box>
                </Stack>
              </Grid>


              <Grid item xs={12} sm={6}>
                <Stack direction="row" spacing={1.5}>
                  <Phone color="action" />

                  <Box>
                    <Typography
                      fontSize={11}
                      color="text.secondary"
                    >
                      Phone
                    </Typography>

                    <Typography fontWeight={650}>
                      {selectedEmergency.patient?.phone ||
                        "Not available"}
                    </Typography>
                  </Box>
                </Stack>
              </Grid>


              <Grid item xs={12} sm={6}>
                <Stack direction="row" spacing={1.5}>
                  <Person color="action" />

                  <Box>
                    <Typography
                      fontSize={11}
                      color="text.secondary"
                    >
                      Age / Gender
                    </Typography>

                    <Typography fontWeight={650}>
                      {selectedEmergency.patient?.age ?? "N/A"}
                      {" / "}
                      {selectedEmergency.patient?.gender || "N/A"}
                    </Typography>
                  </Box>
                </Stack>
              </Grid>


              <Grid item xs={12} sm={6}>
                <Stack direction="row" spacing={1.5}>
                  <CalendarMonth color="action" />

                  <Box>
                    <Typography
                      fontSize={11}
                      color="text.secondary"
                    >
                      Emergency Created
                    </Typography>

                    <Typography fontWeight={650}>
                      {formatDate(selectedEmergency.createdAt)}
                    </Typography>
                  </Box>
                </Stack>
              </Grid>

            </Grid>


            <Divider sx={{ mb: 3 }} />


            {/* SYMPTOMS */}

            <Typography
              fontWeight={750}
              fontSize={16}
              sx={{ mb: 1.5 }}
            >
              Reported Symptoms
            </Typography>

            <Stack
              direction="row"
              flexWrap="wrap"
              gap={1}
              sx={{ mb: 3 }}
            >
              {selectedEmergency.symptoms?.length ? (
                selectedEmergency.symptoms.map((symptom, index) => (
                  <Chip
                    key={index}
                    label={symptom}
                    variant="outlined"
                    color="warning"
                  />
                ))
              ) : (
                <Typography
                  color="text.secondary"
                  fontSize={13}
                >
                  No symptoms recorded.
                </Typography>
              )}
            </Stack>


            {/* RECOMMENDED ACTION */}

            <Typography
              fontWeight={750}
              fontSize={16}
              sx={{ mb: 1 }}
            >
              Recommended Action
            </Typography>

            <Alert
              severity="warning"
              sx={{ mb: 3 }}
            >
              {selectedEmergency.recommendedAction ||
                "No recommended action recorded."}
            </Alert>


            {/* MEDICAL HISTORY */}

            <Typography
              fontWeight={750}
              fontSize={16}
              sx={{ mb: 1 }}
            >
              Medical History
            </Typography>

            <Box
              sx={{
                p: 2,
                bgcolor: "#f8fafc",
                borderRadius: 2,
                mb: 3,
              }}
            >
              <Typography
                fontSize={13}
                color="text.secondary"
              >
                {selectedEmergency.patient?.medicalHistory ||
                  "No medical history available."}
              </Typography>
            </Box>


            <Divider sx={{ mb: 3 }} />


            {/* ADMIN MANAGEMENT */}

            <Typography
              fontWeight={750}
              fontSize={16}
              sx={{ mb: 2 }}
            >
              Admin Case Management
            </Typography>

            <Grid container spacing={2}>

              <Grid item xs={12} md={5}>
                <FormControl fullWidth>
                  <InputLabel>Case Status</InputLabel>

                  <Select
                    value={updateStatus}
                    label="Case Status"
                    onChange={(e) =>
                      setUpdateStatus(e.target.value)
                    }
                  >
                    <MenuItem value="Open">
                      Open
                    </MenuItem>

                    <MenuItem value="Acknowledged">
                      Acknowledged
                    </MenuItem>

                    <MenuItem value="Resolved">
                      Resolved
                    </MenuItem>
                  </Select>
                </FormControl>
              </Grid>


              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  minRows={3}
                  label="Admin Notes"
                  placeholder="Enter case review notes..."
                  value={adminNote}
                  onChange={(e) =>
                    setAdminNote(e.target.value)
                  }
                />
              </Grid>

            </Grid>

          </DialogContent>
        )}


        <Divider />


        <DialogActions sx={{ p: 2.5 }}>

          <Button
            color="inherit"
            onClick={() => setDetailsOpen(false)}
            disabled={saving}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            startIcon={<AssignmentTurnedIn />}
            onClick={handleUpdate}
            disabled={saving || !selectedEmergency}
            sx={{
              textTransform: "none",
              borderRadius: 2,
              px: 3,
            }}
          >
            {saving ? "Saving..." : "Save Changes"}
          </Button>

        </DialogActions>

      </Dialog>


      {/* =================================================
          SNACKBAR
      ================================================= */}

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3500}
        onClose={() =>
          setSnackbar((prev) => ({
            ...prev,
            open: false,
          }))
        }
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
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