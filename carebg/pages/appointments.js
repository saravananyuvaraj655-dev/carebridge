import { useEffect, useState } from "react";
import { useRouter } from "next/router";

import {
  Box,
  Paper,
  Typography,
  Button,
  CircularProgress,
  Chip,
  Alert,
  TextField,
  MenuItem,
  Divider,
} from "@mui/material";

import LocationOnIcon from "@mui/icons-material/LocationOn";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import MyLocationIcon from "@mui/icons-material/MyLocation";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import MedicalServicesIcon from "@mui/icons-material/MedicalServices";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

import axios from "axios";

export default function Appointments() {
  const router = useRouter();

  // =====================================================
  // STATE
  // =====================================================

  const [locationLoading, setLocationLoading] = useState(true);

  const [latitude, setLatitude] = useState(null);
  const [longitude, setLongitude] = useState(null);

  const [locationError, setLocationError] = useState("");

  const [hospitals, setHospitals] = useState([]);

  const [hospitalLoading, setHospitalLoading] = useState(false);

  const [selectedHospital, setSelectedHospital] = useState(null);

  const [specialist, setSpecialist] =
    useState("General Physician");

  const [disease, setDisease] = useState("");

  const [doctor, setDoctor] = useState("");

  const [date, setDate] = useState("");

  const [time, setTime] = useState("");

  const [reason, setReason] = useState("");

  const [success, setSuccess] = useState(false);

  // =====================================================
  // GET DISEASE / SPECIALIST FROM LOCAL STORAGE
  // =====================================================

  useEffect(() => {
    if (typeof window === "undefined") return;

    try {
      const predictions =
        JSON.parse(
          localStorage.getItem("prediction")
        ) || [];

      const storedDiseaseInfo =
        JSON.parse(
          localStorage.getItem("diseaseInfo")
        );

      if (predictions.length > 0) {
        setDisease(
          predictions[0].disease || ""
        );
      }

      if (storedDiseaseInfo?.specialist) {
        setSpecialist(
          storedDiseaseInfo.specialist
        );
      }
    } catch (error) {
      console.log(
        "LocalStorage error:",
        error
      );
    }
  }, []);

  // =====================================================
  // DETECT GPS LOCATION
  // =====================================================

  useEffect(() => {
    if (!navigator.geolocation) {
      setLocationError(
        "Geolocation is not supported by this browser."
      );

      setLocationLoading(false);

      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat =
          position.coords.latitude;

        const lng =
          position.coords.longitude;

        console.log(
          "Patient Latitude:",
          lat
        );

        console.log(
          "Patient Longitude:",
          lng
        );

        setLatitude(lat);
        setLongitude(lng);

        setLocationLoading(false);

        // Find nearby hospitals
        findNearbyHospitals(lat, lng);
      },

      (error) => {
        console.log(
          "GPS Error:",
          error
        );

        setLocationLoading(false);

        setLocationError(
          "Unable to detect your location. Please allow location access in your browser."
        );
      },

      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  }, []);

  // =====================================================
  // FIND NEARBY HOSPITALS
  // =====================================================
  //
  // Backend will search:
  //
  // 10 KM
  //    ↓
  // if none
  //    ↓
  // 20 KM
  //    ↓
  // if none
  //    ↓
  // 50 KM
  //
  // =====================================================

  const findNearbyHospitals = async (
    lat,
    lng
  ) => {
    try {
      setHospitalLoading(true);

      setLocationError("");

      console.log(
        "Searching hospitals near:",
        lat,
        lng
      );

      const response = await axios.get(
        "http://localhost:5000/nearbyHospitals",
        {
          params: {
            latitude: lat,
            longitude: lng,
          },
        }
      );

      console.log(
        "Hospital API response:",
        response.data
      );

      if (response.data.success) {
        setHospitals(
          response.data.hospitals || []
        );

        if (
          response.data.hospitals?.length === 0
        ) {
          setLocationError(
            response.data.message ||
              "No hospitals were found within 50 km of your current location."
          );
        }
      } else {
        setHospitals([]);

        setLocationError(
          "Unable to find nearby hospitals."
        );
      }
    } catch (error) {
      console.log(
        "Hospital search error:",
        error
      );

      console.log(
        "Server response:",
        error.response?.data
      );

      setHospitals([]);

      setLocationError(
        "Unable to load nearby hospitals. Please make sure the backend server is running."
      );
    } finally {
      setHospitalLoading(false);
    }
  };

  // =====================================================
  // SELECT HOSPITAL
  // =====================================================

  const handleHospitalSelect = (
    hospital
  ) => {
    setSelectedHospital(hospital);

    setDoctor("");
  };

  // =====================================================
  // CONFIRM APPOINTMENT
  // =====================================================
 const handleConfirmAppointment = async () => {

  // ============================================
  // VALIDATION
  // ============================================

  if (!selectedHospital) {
    alert("Please select a hospital.");
    return;
  }

  if (!doctor) {
    alert("Please select a doctor.");
    return;
  }

  if (!date) {
    alert("Please select an appointment date.");
    return;
  }

  if (!time) {
    alert("Please select an appointment time.");
    return;
  }


  try {

    // ============================================
    // GET PATIENT DATA
    // ============================================

    const patientData =
      JSON.parse(
        localStorage.getItem("patient")
      ) || {};

    const patientId =
      patientData.patientId ||
      localStorage.getItem("patientId");

    const patientName =
      patientData.name ||
      patientData.patientName ||
      localStorage.getItem("patientName");

    const patientEmail =
      patientData.email ||
      localStorage.getItem("patientEmail");

    const appointmentData = {

      // Disease
      disease:
        disease ||
        "General Consultation",


      // Specialist
      specialist:
        specialist ||
        "General Physician",


      // Hospital
      hospital: {

        name:
          selectedHospital.name,

        address:
          selectedHospital.address ||
          "Address unavailable",

        latitude:
          selectedHospital.latitude ||
          null,

        longitude:
          selectedHospital.longitude ||
          null,

      },


      // Doctor
      doctor: {

        name:
          doctor,

        specialization:
          specialist ||
          "General Physician",

      },


      // Appointment
      appointmentDate:
        date,

      appointmentTime:
        time,


      // Patient GPS location
      patientLocation: {

        latitude:
          latitude ||
          null,

        longitude:
          longitude ||
          null,

      },


      // Reason / notes
      notes:
        reason ||
        "",

    };


    console.log(
      "📅 Sending appointment:",
      appointmentData
    );


    // ============================================
    // CALL BACKEND API
    // ============================================

    const response = await axios.post(

      "http://localhost:5000/appointments",

      appointmentData,

      {
        headers: {
          "Content-Type":
            "application/json",
        },
      }

    );


    console.log(
      "✅ Backend response:",
      response.data
    );


    // ============================================
    // SUCCESS
    // ============================================

    if (response.data.success) {

      // Save confirmed appointment locally
      localStorage.setItem(

        "appointment",

        JSON.stringify(
          response.data.appointment
        )

      );


      // Show success UI
      setSuccess(true);


      alert(
        "Appointment confirmed successfully!"
      );

    }


  } catch (error) {

    // ============================================
    // ERROR HANDLING
    // ============================================

    console.error(
      "❌ Appointment booking error:",
      error
    );


    if (error.response) {

      console.error(
        "Backend error:",
        error.response.data
      );


      alert(

        error.response.data.message ||

        "Failed to confirm appointment."

      );

    } else {

      alert(

        "Unable to connect to backend. " +
        "Make sure your server is running on port 5000."

      );

    }

  }

};

  if (locationLoading) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          bgcolor: "#F5F8FC",
        }}
      >
        <Paper
          sx={{
            p: 6,
            textAlign: "center",
            borderRadius: 5,
            width: 430,
          }}
        >
          <MyLocationIcon
            sx={{
              fontSize: 65,
              color: "#1976d2",
            }}
          />

          <Typography
            variant="h5"
            fontWeight="bold"
            mt={2}
          >
            Detecting Your Location
          </Typography>

          <Typography
            color="text.secondary"
            mt={2}
          >
            CareBridge is finding your
            current location to suggest
            nearby hospitals.
          </Typography>

          <CircularProgress
            sx={{
              mt: 4,
            }}
          />
        </Paper>
      </Box>
    );
  }

  // =====================================================
  // SUCCESS SCREEN
  // =====================================================

  if (success) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          bgcolor: "#F5F8FC",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          p: 3,
        }}
      >
        <Paper
          sx={{
            maxWidth: 650,
            width: "100%",
            p: 5,
            textAlign: "center",
            borderRadius: 5,
          }}
        >
          <CheckCircleIcon
            sx={{
              fontSize: 80,
              color: "success.main",
            }}
          />

          <Typography
            variant="h4"
            fontWeight="bold"
            mt={2}
          >
            Appointment Confirmed
          </Typography>

          <Typography
            color="text.secondary"
            mt={2}
          >
            Your CareBridge appointment
            has been successfully created.
          </Typography>

          <Divider
            sx={{
              my: 3,
            }}
          />

          <Typography fontWeight="bold">
            {selectedHospital?.name}
          </Typography>

          <Typography
            color="text.secondary"
            mt={1}
          >
            {selectedHospital?.address}
          </Typography>

          <Typography
            color="primary"
            mt={1}
          >
            📍{" "}
            {selectedHospital?.distance?.toFixed(
              2
            )}{" "}
            km from your location
          </Typography>

          <Typography mt={1}>
            {doctor}
          </Typography>

          <Typography mt={1}>
            {date} at {time}
          </Typography>

          <Button
            variant="contained"
            sx={{
              mt: 4,
              px: 5,
              py: 1.5,
              borderRadius: 3,
              fontWeight: "bold",
            }}
            onClick={() =>
              router.push(
                "/patientdash"
              )
            }
          >
            Go to Dashboard
          </Button>
        </Paper>
      </Box>
    );
  }

  // =====================================================
  // MAIN PAGE
  // =====================================================

  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "#F5F8FC",
        p: {
          xs: 2,
          md: 4,
        },
      }}
    >
      <Paper
        sx={{
          maxWidth: 1200,
          mx: "auto",
          p: {
            xs: 3,
            md: 5,
          },
          borderRadius: 5,
          boxShadow: 3,
        }}
      >
        {/* =================================================
            HEADER
        ================================================= */}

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
              fontWeight="bold"
              color="primary"
            >
              🏥 Book Appointment
            </Typography>

            <Typography
              color="text.secondary"
              mt={1}
            >
              Find a nearby hospital and
              book your medical consultation.
            </Typography>
          </Box>

          <Chip
            icon={
              <MedicalServicesIcon />
            }
            label={specialist}
            color="primary"
            sx={{
              fontWeight: "bold",
              px: 1,
            }}
          />
        </Box>

        <Divider sx={{ my: 4 }} />

        {/* =================================================
            LOCATION
        ================================================= */}

        <Paper
          variant="outlined"
          sx={{
            p: 3,
            borderRadius: 4,
            mb: 4,
          }}
        >
          <Box
            display="flex"
            alignItems="center"
            gap={1}
          >
            <LocationOnIcon color="error" />

            <Typography
              variant="h6"
              fontWeight="bold"
            >
              Your Current Location
            </Typography>
          </Box>

          {latitude && longitude ? (
            <>
              <Alert
                severity="success"
                sx={{ mt: 2 }}
              >
                Location detected
                successfully.
              </Alert>

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    sm: "1fr 1fr",
                  },
                  gap: 2,
                  mt: 2,
                }}
              >
                <Typography
                  color="text.secondary"
                >
                  Latitude:{" "}
                  <strong>
                    {latitude.toFixed(6)}
                  </strong>
                </Typography>

                <Typography
                  color="text.secondary"
                >
                  Longitude:{" "}
                  <strong>
                    {longitude.toFixed(6)}
                  </strong>
                </Typography>
              </Box>
            </>
          ) : (
            <Alert
              severity="warning"
              sx={{ mt: 2 }}
            >
              {locationError ||
                "Location unavailable."}
            </Alert>
          )}
        </Paper>

        {/* =================================================
            HOSPITALS
        ================================================= */}

        <Box
          display="flex"
          alignItems="center"
          gap={1}
          mb={1}
        >
          <LocalHospitalIcon color="primary" />

          <Typography
            variant="h5"
            fontWeight="bold"
          >
            Nearby Hospitals
          </Typography>
        </Box>

        <Typography
          color="text.secondary"
          mb={3}
        >
          Hospitals are sorted from nearest
          to farthest from your current
          location.
        </Typography>

        {/* SEARCH STATUS */}

        {hospitalLoading ? (
          <Box
            textAlign="center"
            py={5}
          >
            <CircularProgress />

            <Typography
              mt={2}
              color="text.secondary"
            >
              Finding nearby hospitals...
            </Typography>

            <Typography
              mt={1}
              fontSize={13}
              color="text.secondary"
            >
              Searching within 10 km,
              then 20 km and 50 km if
              necessary.
            </Typography>
          </Box>
        ) : hospitals.length === 0 ? (
          <Alert severity="info">
            {locationError ||
              "No hospitals were found within 50 km of your current location."}
          </Alert>
        ) : (
          <>
            <Alert
              severity="success"
              sx={{
                mb: 3,
              }}
            >
              Found {hospitals.length} nearby
              hospital
              {hospitals.length > 1
                ? "s"
                : ""}.
            </Alert>

            {/* HOSPITAL GRID */}

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  md: "1fr 1fr",
                },
                gap: 2,
              }}
            >
              {hospitals.map(
                (hospital) => {
                  const selected =
                    selectedHospital?.id ===
                    hospital.id;

                  return (
                    <Paper
                      key={hospital.id}
                      variant="outlined"
                      sx={{
                        p: 3,
                        borderRadius: 4,
                        cursor: "pointer",
                        border: selected
                          ? "2px solid #1976d2"
                          : "1px solid #ddd",
                        bgcolor: selected
                          ? "#F0F7FF"
                          : "white",
                        transition:
                          "0.2s",

                        "&:hover": {
                          boxShadow: 3,
                          transform:
                            "translateY(-2px)",
                        },
                      }}
                      onClick={() =>
                        handleHospitalSelect(
                          hospital
                        )
                      }
                    >
                      <Box
                        display="flex"
                        justifyContent="space-between"
                        alignItems="flex-start"
                        gap={2}
                      >
                        <Box>
                          <Typography
                            variant="h6"
                            fontWeight="bold"
                          >
                            🏥{" "}
                            {hospital.name}
                          </Typography>

                          <Typography
                            color="text.secondary"
                            mt={1}
                          >
                            📍{" "}
                            {hospital.address ||
                              "Address unavailable"}
                          </Typography>

                          <Typography
                            mt={1}
                            color="primary"
                            fontWeight="bold"
                          >
                            📏{" "}
                            {Number(
                              hospital.distance
                            ).toFixed(2)}{" "}
                            km away
                          </Typography>

                          {hospital.phone && (
                            <Typography
                              mt={1}
                              color="text.secondary"
                            >
                              ☎{" "}
                              {hospital.phone}
                            </Typography>
                          )}
                        </Box>

                        {selected && (
                          <CheckCircleIcon
                            color="primary"
                          />
                        )}
                      </Box>

                      <Button
                        variant={
                          selected
                            ? "contained"
                            : "outlined"
                        }
                        fullWidth
                        sx={{
                          mt: 2,
                          borderRadius: 2,
                        }}
                      >
                        {selected
                          ? "✓ Selected"
                          : "Select Hospital"}
                      </Button>
                    </Paper>
                  );
                }
              )}
            </Box>
          </>
        )}

        {/* =================================================
            APPOINTMENT FORM
        ================================================= */}

        {selectedHospital && (
          <>
            <Divider
              sx={{
                my: 4,
              }}
            />

            <Typography
              variant="h5"
              fontWeight="bold"
              mb={3}
            >
              📅 Appointment Details
            </Typography>

            <Paper
              variant="outlined"
              sx={{
                p: 3,
                borderRadius: 4,
              }}
            >
              {/* SELECTED HOSPITAL */}

              <Box
                sx={{
                  p: 2,
                  mb: 3,
                  borderRadius: 3,
                  bgcolor: "#F0F7FF",
                }}
              >
                <Typography
                  fontWeight="bold"
                >
                  Selected Hospital
                </Typography>

                <Typography
                  color="primary"
                  variant="h6"
                  mt={0.5}
                >
                  🏥{" "}
                  {selectedHospital.name}
                </Typography>

                <Typography
                  color="text.secondary"
                  mt={0.5}
                >
                  {selectedHospital.address}
                </Typography>

                <Typography
                  color="primary"
                  mt={0.5}
                  fontWeight="bold"
                >
                  📍{" "}
                  {Number(
                    selectedHospital.distance
                  ).toFixed(2)}{" "}
                  km from your location
                </Typography>
              </Box>

              {/* FORM GRID */}

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    md: "1fr 1fr",
                  },
                  gap: 3,
                }}
              >
                {/* SPECIALIST */}

                <TextField
                  label="Specialist"
                  value={specialist}
                  disabled
                  fullWidth
                />

                {/* DOCTOR */}

                <TextField
                  select
                  label="Select Doctor"
                  value={doctor}
                  onChange={(e) =>
                    setDoctor(
                      e.target.value
                    )
                  }
                  fullWidth
                >
                  <MenuItem value="">
                    Select Doctor
                  </MenuItem>

                  <MenuItem value="Dr. Arun Kumar">
                    Dr. Arun Kumar
                  </MenuItem>

                  <MenuItem value="Dr. Priya Sharma">
                    Dr. Priya Sharma
                  </MenuItem>

                  <MenuItem value="Dr. Rahul">
                    Dr. Rahul
                  </MenuItem>

                  <MenuItem value="Dr. Meena">
                    Dr. Meena
                  </MenuItem>
                </TextField>

                {/* DATE */}

                <TextField
                  label="Appointment Date"
                  type="date"
                  value={date}
                  onChange={(e) =>
                    setDate(
                      e.target.value
                    )
                  }
                  InputLabelProps={{
                    shrink: true,
                  }}
                  inputProps={{
                    min: new Date()
                      .toISOString()
                      .split("T")[0],
                  }}
                  fullWidth
                />

                {/* TIME */}

                <TextField
                  select
                  label="Appointment Time"
                  value={time}
                  onChange={(e) =>
                    setTime(
                      e.target.value
                    )
                  }
                  fullWidth
                >
                  <MenuItem value="">
                    Select Time
                  </MenuItem>

                  <MenuItem value="09:00 AM">
                    09:00 AM
                  </MenuItem>

                  <MenuItem value="10:00 AM">
                    10:00 AM
                  </MenuItem>

                  <MenuItem value="11:00 AM">
                    11:00 AM
                  </MenuItem>

                  <MenuItem value="02:00 PM">
                    02:00 PM
                  </MenuItem>

                  <MenuItem value="03:00 PM">
                    03:00 PM
                  </MenuItem>

                  <MenuItem value="04:00 PM">
                    04:00 PM
                  </MenuItem>

                  <MenuItem value="05:00 PM">
                    05:00 PM
                  </MenuItem>
                </TextField>
              </Box>

              {/* REASON */}

              <TextField
                label="Reason for Appointment"
                placeholder="Describe your symptoms or reason for consultation"
                value={reason}
                onChange={(e) =>
                  setReason(
                    e.target.value
                  )
                }
                multiline
                rows={4}
                fullWidth
                sx={{
                  mt: 3,
                }}
              />

              {/* CONFIRM */}

              <Box
                display="flex"
                justifyContent="center"
                mt={4}
              >
                <Button
                  variant="contained"
                  size="large"
                  startIcon={
                    <CalendarMonthIcon />
                  }
                  onClick={handleConfirmAppointment}
                  sx={{
                    px: 6,
                    py: 1.5,
                    borderRadius: 3,
                    fontWeight: "bold",
                    fontSize: 16,
                  }}
                >
                  Confirm Appointment
                </Button>
              </Box>
            </Paper>
          </>
        )}

        {/* FOOTER */}

        <Typography
          textAlign="center"
          color="text.secondary"
          fontSize={13}
          mt={4}
        >
         Location is used only to
          suggest nearby hospitals.
        </Typography>
      </Paper>
    </Box>
  );
}