import { useEffect, useRef, useState } from "react";
import axios from "axios";

import {
  Box,
  Paper,
  Typography,
  Button,
  CircularProgress,
  Alert,
  TextField,
  Grid,
  Chip,
  Divider,
  Container
} from "@mui/material";

import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import RefreshIcon from "@mui/icons-material/Refresh";

const API = "http://localhost:5000";

const DUMMY_DOCTOR = {
  doctorId: "DOC001",
  name: "Dr. Arun Kumar",
  specialization: "General Physician"
};

export default function NearbyHospitals() {

  const [hospitals, setHospitals] = useState([]);

  const [location, setLocation] = useState(null);

  const [selectedHospital, setSelectedHospital] = useState(null);

  const [disease, setDisease] = useState("General Consultation");

  const [date, setDate] = useState("");

  const [time, setTime] = useState("");

  const [loading, setLoading] = useState(true);

  const [booking, setBooking] = useState(false);

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");

  const locationRequested = useRef(false);

  const today = new Date().toLocaleDateString("en-CA");

  // ==================================================
  // FETCH HOSPITALS
  // ==================================================

  const fetchNearbyHospitals = async (lat, lon) => {

    try {

      setLoading(true);
      setError("");

      console.log("Fetching hospitals...");

      const response = await axios.get(
        `${API}/nearbyHospitals`,
        {
          params: {
            latitude: lat,
            longitude: lon
          },
          timeout: 90000
        }
      );

      console.log("Hospital response:", response.data);

      if (response.data.success) {

        setHospitals(response.data.hospitals || []);

        if (!response.data.hospitals?.length) {

          setError("No hospitals found within 10 km.");

        }

      } else {

        setHospitals([]);

        setError(
          response.data.message ||
          "Unable to find nearby hospitals."
        );

      }

    }

    catch (err) {

      console.error("Hospital API Error:", err);

      if (err.code === "ECONNABORTED") {

        setError(
          "Hospital search is taking too long. Please try again."
        );

      } else {

        setError(
          err.response?.data?.message ||
          "Unable to connect to hospital service."
        );

      }

    }

    finally {

      setLoading(false);

    }

  };

  // ==================================================
  // GET GPS LOCATION
  // ==================================================

  const getPatientLocation = () => {

    setLoading(true);
    setError("");

    if (!navigator.geolocation) {

      setError("GPS is not supported by this browser.");

      setLoading(false);

      return;

    }

    navigator.geolocation.getCurrentPosition(

      async (position) => {

        const lat = position.coords.latitude;
        const lon = position.coords.longitude;

        const patientLocation = {
          latitude: lat,
          longitude: lon
        };

        setLocation(patientLocation);

        await fetchNearbyHospitals(lat, lon);

      },

      (err) => {

        console.error("GPS Error:", err);

        setError(
          err.code === 1
            ? "Please allow GPS permission."
            : "Unable to detect your location. Please try again."
        );

        setLoading(false);

      },

      {
        enableHighAccuracy: true,
        timeout: 20000,
        maximumAge: 0
      }

    );

  };

  // ==================================================
  // INITIAL LOCATION
  // ==================================================

  useEffect(() => {

    if (locationRequested.current) return;

    locationRequested.current = true;

    getPatientLocation();

  }, []);

  // ==================================================
  // BOOK APPOINTMENT
  // ==================================================

  const handleBooking = async () => {

    try {

      setError("");
      setSuccess("");

      if (!selectedHospital) {

        setError("Please select a hospital.");

        return;

      }

      if (!date || !time) {

        setError("Please select appointment date and time.");

        return;

      }

      if (date < today) {

        setError("Please select a valid appointment date.");

        return;

      }

      if (!disease.trim()) {

        setError("Please enter consultation reason.");

        return;

      }

      if (!location) {

        setError("Patient GPS location is unavailable.");

        return;

      }

      setBooking(true);

      // Keep existing Appointment schema
      const appointmentData = {

        disease: disease.trim(),

        specialist: DUMMY_DOCTOR.specialization,

        hospital: {

          name: selectedHospital.name,

          address: selectedHospital.address,

          latitude: selectedHospital.latitude,

          longitude: selectedHospital.longitude

        },

        doctor: {

          doctorId: DUMMY_DOCTOR.doctorId,

          name: DUMMY_DOCTOR.name,

          specialization: DUMMY_DOCTOR.specialization

        },

        appointmentDate: date,

        appointmentTime: time,

        patientLocation: location

      };

      const response = await axios.post(
        `${API}/appointments`,
        appointmentData
      );

      if (response.data.success) {

        setSuccess(
          "Appointment booked successfully!"
        );

        setSelectedHospital(null);

        setDate("");
        setTime("");

        setDisease("General Consultation");

      } else {

        setError(
          response.data.message ||
          "Appointment booking failed."
        );

      }

    }

    catch (err) {

      console.error("Booking Error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to book appointment."
      );

    }

    finally {

      setBooking(false);

    }

  };

  // ==================================================
  // LOADING SCREEN
  // ==================================================

  if (loading) {

    return (

      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          flexDirection: "column",
          bgcolor: "#F5F8FC"
        }}
      >

        <CircularProgress size={45} />

        <Typography mt={2} fontWeight={600}>
          Finding Nearby Hospitals...
        </Typography>

        <Typography
          mt={1}
          color="text.secondary"
          fontSize={14}
        >
          Detecting your GPS location.
        </Typography>

      </Box>

    );

  }

  // ==================================================
  // MAIN UI
  // ==================================================

  return (

    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "#F5F8FC",
        py: 5,
        px: 2
      }}
    >

      <Container maxWidth="lg">

        {/* HEADER */}

        <Paper
          elevation={0}
          sx={{
            p: 4,
            borderRadius: 4,
            border: "1px solid #E1E8F0",
            mb: 4
          }}
        >

          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            flexWrap="wrap"
            gap={2}
          >

            <Box>

              <Typography
                variant="h4"
                fontWeight={800}
                color="#17365D"
              >
                Nearby Hospitals
              </Typography>

              <Typography
                color="text.secondary"
                mt={1}
              >
                Find hospitals near your current location.
              </Typography>

            </Box>

            <Button
              variant="outlined"
              startIcon={<RefreshIcon />}
              onClick={getPatientLocation}
            >
              Refresh Location
            </Button>

          </Box>

          {location && (

            <Chip
              icon={<LocationOnIcon />}
              label="GPS Location Detected"
              color="success"
              variant="outlined"
              sx={{ mt: 3 }}
            />

          )}

        </Paper>

        {/* ERROR */}

        {error && (

          <Alert
            severity="error"
            sx={{ mb: 3 }}
          >
            {error}
          </Alert>

        )}

        {/* SUCCESS */}

        {success && (

          <Alert
            severity="success"
            sx={{ mb: 3 }}
          >
            {success}
          </Alert>

        )}

        {/* HOSPITALS */}

        <Typography
          variant="h5"
          fontWeight={800}
          color="#17365D"
          mb={1}
        >
          Hospitals Near You
        </Typography>

        <Typography
          color="text.secondary"
          mb={3}
        >
          Select a hospital to book your appointment.
        </Typography>

        {hospitals.length > 0 ? (

          <Grid container spacing={3}>

            {hospitals.map((hospital) => (

              <Grid
                item
                xs={12}
                sm={6}
                md={4}
                key={hospital.id}
              >

                <Paper
                  elevation={0}
                  sx={{
                    p: 3,
                    height: "100%",
                    borderRadius: 3,
                    border:
                      selectedHospital?.id === hospital.id
                        ? "2px solid #1976D2"
                        : "1px solid #E1E8F0",
                    transition: "0.2s",
                    "&:hover": {
                      borderColor: "#1976D2",
                      transform: "translateY(-3px)"
                    }
                  }}
                >

                  <Box
                    display="flex"
                    gap={2}
                    alignItems="center"
                  >

                    <LocalHospitalIcon
                      sx={{
                        fontSize: 42,
                        color: "#1976D2"
                      }}
                    />

                    <Box flex={1}>

                      <Typography
                        fontWeight={750}
                        color="#17365D"
                      >
                        {hospital.name}
                      </Typography>

                      <Chip
                        label={hospital.type}
                        size="small"
                        sx={{
                          mt: 1,
                          bgcolor: "#EEF5FF",
                          color: "#1976D2"
                        }}
                      />

                    </Box>

                  </Box>

                  <Divider sx={{ my: 2 }} />

                  <Typography
                    fontSize={13}
                    color="text.secondary"
                  >
                    {hospital.address}
                  </Typography>

                  <Box
                    display="flex"
                    justifyContent="space-between"
                    alignItems="center"
                    mt={2}
                  >

                    <Typography
                      fontSize={14}
                      color="text.secondary"
                    >
                      Distance
                    </Typography>

                    <Chip
                      icon={<LocationOnIcon />}
                      label={`${hospital.distance} km`}
                      color="primary"
                      variant="outlined"
                      size="small"
                    />

                  </Box>

                  <Button
                    fullWidth
                    variant={
                      selectedHospital?.id === hospital.id
                        ? "contained"
                        : "outlined"
                    }
                    startIcon={<CheckCircleIcon />}
                    sx={{
                      mt: 3,
                      py: 1.2,
                      borderRadius: 2,
                      textTransform: "none",
                      fontWeight: 700
                    }}
                    onClick={() => {
                      setSelectedHospital(hospital);
                      setError("");
                    }}
                  >

                    {selectedHospital?.id === hospital.id
                      ? "Hospital Selected"
                      : "Select Hospital"}

                  </Button>

                </Paper>

              </Grid>

            ))}

          </Grid>

        ) : (

          !error && (

            <Alert severity="info">
              No nearby hospitals found.
            </Alert>

          )

        )}

        {/* APPOINTMENT FORM */}

        {selectedHospital && (

          <Paper
            elevation={0}
            sx={{
              mt: 5,
              p: { xs: 2, md: 4 },
              borderRadius: 4,
              border: "1px solid #E1E8F0"
            }}
          >

            <Typography
              variant="h5"
              fontWeight={800}
              color="#17365D"
            >
              Book Appointment
            </Typography>

            <Typography
              color="text.secondary"
              mt={1}
              mb={3}
            >
              Selected Hospital: {selectedHospital.name}
            </Typography>

            <Grid container spacing={3}>

              <Grid item xs={12}>

                <TextField
                  fullWidth
                  label="Disease / Reason for Consultation"
                  value={disease}
                  onChange={(e) => setDisease(e.target.value)}
                />

              </Grid>

              <Grid item xs={12}>

                <TextField
                  fullWidth
                  label="Assigned Doctor"
                  value={`${DUMMY_DOCTOR.name} - ${DUMMY_DOCTOR.specialization}`}
                  disabled
                />

              </Grid>

              <Grid item xs={12} md={6}>

                <TextField
                  fullWidth
                  type="date"
                  label="Appointment Date"
                  InputLabelProps={{ shrink: true }}
                  inputProps={{ min: today }}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />

              </Grid>

              <Grid item xs={12} md={6}>

                <TextField
                  fullWidth
                  type="time"
                  label="Appointment Time"
                  InputLabelProps={{ shrink: true }}
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                />

              </Grid>

            </Grid>

            <Divider sx={{ my: 3 }} />

            <Grid container spacing={2}>

              <Grid item xs={12} sm={4}>

                <Button
                  fullWidth
                  variant="outlined"
                  color="inherit"
                  onClick={() => setSelectedHospital(null)}
                  sx={{
                    py: 1.5,
                    textTransform: "none"
                  }}
                >
                  Cancel
                </Button>

              </Grid>

              <Grid item xs={12} sm={8}>

                <Button
                  fullWidth
                  variant="contained"
                  startIcon={<CalendarMonthIcon />}
                  onClick={handleBooking}
                  disabled={booking}
                  sx={{
                    py: 1.5,
                    fontWeight: 700,
                    textTransform: "none"
                  }}
                >

                  {booking
                    ? "Booking Appointment..."
                    : "Confirm Appointment"}

                </Button>

              </Grid>

            </Grid>

          </Paper>

        )}

      </Container>

    </Box>

  );

}