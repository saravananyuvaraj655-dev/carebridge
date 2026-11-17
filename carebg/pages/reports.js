import React, { useEffect, useState } from "react";

import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  FormControl,
  Select,
  MenuItem,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Paper,
} from "@mui/material";

import {
  Refresh,
  People,
  MedicalServices,
  CalendarMonth,
  Warning,
  Assessment,
  CheckCircle,
  Cancel,
  PendingActions,
} from "@mui/icons-material";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

const API = "http://localhost:5000";

const COLORS = [
  "#2563eb",
  "#16a34a",
  "#f59e0b",
  "#dc2626",
  "#8b5cf6",
];

export default function Reports() {
  const [data, setData] = useState(null);
  const [period, setPeriod] = useState("6months");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ==========================================
  // FETCH REPORTS
  // ==========================================

  const fetchReports = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API}/admin/reports/analytics?period=${period}`
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to load reports"
        );
      }

      setData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [period]);

  // ==========================================
  // FORMAT MONTH
  // ==========================================

  const formatMonth = (value) => {
    if (!value) return "";

    const date = new Date(value + "-01");

    return date.toLocaleDateString("en-IN", {
      month: "short",
      year: "2-digit",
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
  }) => (
    <Card
      sx={{
        height: "100%",
        width: "100%",
        border: "1px solid #e5e7eb",
        borderRadius: 3,
        boxShadow: "none",
        backgroundColor: "#fff",
      }}
    >
      <CardContent sx={{ p: 2.5 }}>
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
        >
          <Typography
            fontSize={14}
            color="text.secondary"
            fontWeight={500}
          >
            {title}
          </Typography>

          <Box
            sx={{
              width: 46,
              height: 46,
              borderRadius: 2,
              backgroundColor: `${color}18`,
              color,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {icon}
          </Box>
        </Box>

        <Typography
          variant="h4"
          fontWeight={700}
          color="#172033"
          sx={{ mt: 2 }}
        >
          {value ?? 0}
        </Typography>

        <Typography
          fontSize={12}
          color="text.secondary"
          sx={{ mt: 1 }}
        >
          {subtitle}
        </Typography>
      </CardContent>
    </Card>
  );

  // ==========================================
  // SECTION CARD
  // ==========================================

  const SectionCard = ({ title, children }) => (
    <Card
      sx={{
        width: "100%",
        height: "100%",
        border: "1px solid #e5e7eb",
        borderRadius: 3,
        boxShadow: "none",
        backgroundColor: "#fff",
      }}
    >
      <CardContent
        sx={{
          p: 2.5,
          height: "100%",
          "&:last-child": {
            pb: 2.5,
          },
        }}
      >
        <Typography
          fontWeight={700}
          fontSize={16}
          color="#172033"
          mb={2}
        >
          {title}
        </Typography>

        {children}
      </CardContent>
    </Card>
  );

  // ==========================================
  // LOADING
  // ==========================================

  if (loading && !data) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="70vh"
      >
        <CircularProgress />
      </Box>
    );
  }

  // ==========================================
  // ERROR
  // ==========================================

  if (error && !data) {
    return (
      <Box p={4}>
        <Typography color="error">
          {error}
        </Typography>

        <Button
          onClick={fetchReports}
          startIcon={<Refresh />}
          sx={{ mt: 2 }}
        >
          Retry
        </Button>
      </Box>
    );
  }

  if (!data) return null;

  const stats = data.statistics;
  const charts = data.charts;

  const recentAppointments =
    data.recentActivity?.recentAppointments || [];

  // ==========================================
  // MAIN COMPONENT
  // ==========================================

  return (
    <Box
      sx={{
        minHeight: "100vh",
        backgroundColor: "#f5f7fb",
        p: {
          xs: 2,
          md: 3,
        },
      }}
    >
      <Box
        sx={{
          width: "100%",
          maxWidth: "1600px",
          mx: "auto",
        }}
      >

        {/* =====================================
            HEADER
        ===================================== */}

        <Box
          display="flex"
          justifyContent="space-between"
          alignItems={{
            xs: "flex-start",
            md: "center",
          }}
          flexDirection={{
            xs: "column",
            md: "row",
          }}
          gap={2}
          mb={3}
        >
          <Box>
            <Typography
              variant="h5"
              fontWeight={700}
              color="#172033"
            >
              Reports & Analytics
            </Typography>

            <Typography
              fontSize={13}
              color="text.secondary"
              mt={0.5}
            >
              CareBridge / Reports
            </Typography>

            <Typography
              fontSize={14}
              color="text.secondary"
              mt={1}
            >
              Monitor healthcare operations and platform performance.
            </Typography>
          </Box>

          <Box
            display="flex"
            gap={1}
            alignItems="center"
          >
            <FormControl size="small">
              <Select
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                sx={{
                  minWidth: 145,
                  backgroundColor: "#fff",
                  borderRadius: 2,
                }}
              >
                <MenuItem value="7days">
                  Last 7 Days
                </MenuItem>

                <MenuItem value="30days">
                  Last 30 Days
                </MenuItem>

                <MenuItem value="6months">
                  Last 6 Months
                </MenuItem>

                <MenuItem value="12months">
                  Last 12 Months
                </MenuItem>
              </Select>
            </FormControl>

            <Button
              variant="outlined"
              startIcon={<Refresh />}
              onClick={fetchReports}
              sx={{
                height: 40,
                textTransform: "none",
                borderRadius: 2,
              }}
            >
              Refresh
            </Button>
          </Box>
        </Box>

        {error && (
          <Typography color="error" mb={2}>
            {error}
          </Typography>
        )}

        {/* =====================================
            MAIN STATISTICS
        ===================================== */}

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, minmax(0, 1fr))",
              lg: "repeat(4, minmax(0, 1fr))",
            },
            gap: 2,
            mb: 3,
          }}
        >
          <StatCard
            title="Total Patients"
            value={stats.totalPatients}
            icon={<People />}
            color="#2563eb"
            subtitle="Registered patients"
          />

          <StatCard
            title="Total Doctors"
            value={stats.totalDoctors}
            icon={<MedicalServices />}
            color="#16a34a"
            subtitle="Registered doctors"
          />

          <StatCard
            title="Appointments"
            value={stats.totalAppointments}
            icon={<CalendarMonth />}
            color="#7c3aed"
            subtitle="All appointment records"
          />

          <StatCard
            title="Emergency Cases"
            value={stats.totalEmergencies}
            icon={<Warning />}
            color="#dc2626"
            subtitle="Total escalations"
          />
        </Box>

        {/* =====================================
            APPOINTMENT STATISTICS
        ===================================== */}

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, minmax(0, 1fr))",
              lg: "repeat(4, minmax(0, 1fr))",
            },
            gap: 2,
            mb: 3,
          }}
        >
          <StatCard
            title="Pending"
            value={stats.pendingAppointments}
            icon={<PendingActions />}
            color="#f59e0b"
            subtitle="Awaiting confirmation"
          />

          <StatCard
            title="Confirmed"
            value={stats.confirmedAppointments}
            icon={<CalendarMonth />}
            color="#2563eb"
            subtitle="Confirmed bookings"
          />

          <StatCard
            title="Completed"
            value={stats.completedAppointments}
            icon={<CheckCircle />}
            color="#16a34a"
            subtitle="Completed consultations"
          />

          <StatCard
            title="Cancelled"
            value={stats.cancelledAppointments}
            icon={<Cancel />}
            color="#dc2626"
            subtitle="Cancelled bookings"
          />
        </Box>

        {/* =====================================
            MONTHLY ANALYTICS CHARTS
        ===================================== */}

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              lg: "repeat(2, minmax(0, 1fr))",
            },
            gap: 2,
            mb: 3,
          }}
        >
          {/* APPOINTMENT TRENDS */}

          <SectionCard title="Appointment Trends">
            <Box
              sx={{
                width: "100%",
                height: 320,
              }}
            >
              {charts.monthlyAppointments.length === 0 ? (
                <Box
                  height="100%"
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                >
                  <Typography
                    color="text.secondary"
                    fontSize={13}
                  >
                    No appointment trend data available.
                  </Typography>
                </Box>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={charts.monthlyAppointments}
                    margin={{
                      top: 15,
                      right: 15,
                      left: -15,
                      bottom: 5,
                    }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                    />

                    <XAxis
                      dataKey="_id"
                      tickFormatter={formatMonth}
                      tick={{ fontSize: 12 }}
                    />

                    <YAxis
                      allowDecimals={false}
                      tick={{ fontSize: 12 }}
                    />

                    <Tooltip
                      labelFormatter={formatMonth}
                    />

                    <Bar
                      dataKey="total"
                      name="Appointments"
                      fill="#2563eb"
                      radius={[6, 6, 0, 0]}
                      barSize={35}
                    />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </Box>
          </SectionCard>

          {/* PATIENT REGISTRATION TRENDS */}

          <SectionCard title="Patient Registration Trends">
            <Box
              sx={{
                width: "100%",
                height: 320,
              }}
            >
              {charts.monthlyPatients.length === 0 ? (
                <Box
                  height="100%"
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                >
                  <Typography
                    color="text.secondary"
                    fontSize={13}
                  >
                    No patient registration trend data available.
                  </Typography>
                </Box>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={charts.monthlyPatients}
                    margin={{
                      top: 15,
                      right: 15,
                      left: -15,
                      bottom: 5,
                    }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                    />

                    <XAxis
                      dataKey="_id"
                      tickFormatter={formatMonth}
                      tick={{ fontSize: 12 }}
                    />

                    <YAxis
                      allowDecimals={false}
                      tick={{ fontSize: 12 }}
                    />

                    <Tooltip
                      labelFormatter={formatMonth}
                    />

                    <Bar
                      dataKey="total"
                      name="Patients"
                      fill="#16a34a"
                      radius={[6, 6, 0, 0]}
                      barSize={35}
                    />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </Box>
          </SectionCard>
        </Box>

        {/* =====================================
            DISTRIBUTION CHARTS
        ===================================== */}

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              lg: "repeat(2, minmax(0, 1fr))",
            },
            gap: 2,
            mb: 3,
          }}
        >
          {/* APPOINTMENT STATUS */}

          <SectionCard title="Appointment Status Distribution">
            <Box
              sx={{
                width: "100%",
                height: 320,
              }}
            >
              {charts.appointmentStatus.length === 0 ? (
                <Box
                  height="100%"
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                >
                  <Typography color="text.secondary">
                    No appointment data available.
                  </Typography>
                </Box>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={charts.appointmentStatus.map((item) => ({
                        name: item._id || "Unknown",
                        value: item.total,
                      }))}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="45%"
                      outerRadius={100}
                      innerRadius={55}
                      paddingAngle={3}
                      label
                    >
                      {charts.appointmentStatus.map((item, index) => (
                        <Cell
                          key={index}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>

                    <Tooltip />
                    <Legend verticalAlign="bottom" />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </Box>
          </SectionCard>

          {/* EMERGENCY RISK */}

          <SectionCard title="Emergency Risk Distribution">
            <Box
              sx={{
                width: "100%",
                height: 320,
              }}
            >
              {charts.emergencyDistribution.length === 0 ? (
                <Box
                  height="100%"
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                >
                  <Typography color="text.secondary">
                    No emergency data available.
                  </Typography>
                </Box>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={charts.emergencyDistribution.map((item) => ({
                        name: item._id || "Unknown",
                        value: item.total,
                      }))}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="45%"
                      outerRadius={100}
                      innerRadius={55}
                      paddingAngle={3}
                      label
                    >
                      {charts.emergencyDistribution.map((item, index) => (
                        <Cell
                          key={index}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>

                    <Tooltip />
                    <Legend verticalAlign="bottom" />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </Box>
          </SectionCard>
        </Box>

        {/* =====================================
            DOCTOR PERFORMANCE
        ===================================== */}

        <SectionCard title="Doctor Performance">
          <TableContainer
            sx={{
              width: "100%",
              overflowX: "auto",
            }}
          >
            <Table sx={{ minWidth: 600 }}>
              <TableHead>
                <TableRow
                  sx={{
                    backgroundColor: "#f8fafc",
                  }}
                >
                  <TableCell>
                    <b>Doctor</b>
                  </TableCell>

                  <TableCell>
                    <b>Specialization</b>
                  </TableCell>

                  <TableCell>
                    <b>Total Appointments</b>
                  </TableCell>

                  <TableCell>
                    <b>Completed</b>
                  </TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {charts.doctorPerformance.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} align="center">
                      No doctor performance data available.
                    </TableCell>
                  </TableRow>
                ) : (
                  charts.doctorPerformance.map((doctor, index) => (
                    <TableRow key={doctor._id || index}>
                      <TableCell>
                        {doctor.doctorName || "Unknown Doctor"}
                      </TableCell>

                      <TableCell>
                        {doctor.specialization || "Not specified"}
                      </TableCell>

                      <TableCell>
                        {doctor.totalAppointments}
                      </TableCell>

                      <TableCell>
                        <Chip
                          label={doctor.completedAppointments}
                          color="success"
                          size="small"
                        />
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </SectionCard>

        {/* =====================================
            RECENT APPOINTMENTS
        ===================================== */}

        <Box mt={3}>
          <SectionCard title="Recent Appointments">
            <TableContainer
              sx={{
                width: "100%",
                overflowX: "auto",
              }}
            >
              <Table sx={{ minWidth: 650 }}>
                <TableHead>
                  <TableRow
                    sx={{
                      backgroundColor: "#f8fafc",
                    }}
                  >
                    <TableCell>
                      <b>Patient</b>
                    </TableCell>

                    <TableCell>
                      <b>Doctor</b>
                    </TableCell>

                    <TableCell>
                      <b>Specialization</b>
                    </TableCell>

                    <TableCell>
                      <b>Date</b>
                    </TableCell>

                    <TableCell>
                      <b>Status</b>
                    </TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {recentAppointments.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} align="center">
                        No recent appointments available.
                      </TableCell>
                    </TableRow>
                  ) : (
                    recentAppointments.map((appointment) => (
                      <TableRow key={appointment._id}>
                        <TableCell>
                          {appointment.patientName ||
                            appointment.patientId ||
                            "Not available"}
                        </TableCell>

                        <TableCell>
                          {appointment.doctor?.name ||
                            "Not assigned"}
                        </TableCell>

                        <TableCell>
                          {appointment.doctor?.specialization ||
                            appointment.specialist ||
                            "Not specified"}
                        </TableCell>

                        <TableCell>
                          {appointment.appointmentDate || "—"}
                        </TableCell>

                        <TableCell>
                          <Chip
                            label={appointment.status || "Unknown"}
                            size="small"
                            color={
                              appointment.status === "Completed"
                                ? "success"
                                : appointment.status === "Cancelled"
                                ? "error"
                                : appointment.status === "Confirmed"
                                ? "primary"
                                : "warning"
                            }
                          />
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </SectionCard>
        </Box>

      </Box>
    </Box>
  );
}