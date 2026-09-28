import { useEffect, useState } from "react";
import Head from "next/head";

import {
  Box,
  Paper,
  Typography,
  Button,
  Chip,
  Alert,
  LinearProgress,
  Stack,
  Divider
} from "@mui/material";

import {
  predictOffline,
  calculateOfflineRisk
} from "../utils/offlinePrediction";

const symptomsList = [

  { label: "High Fever", value: "high_fever" },

  { label: "Headache", value: "headache" },

  { label: "Sweating", value: "sweating" },

  { label: "Chills", value: "chills" },

  { label: "Nausea", value: "nausea" },

  { label: "Vomiting", value: "vomiting" },

  {
    label: "Blurred Vision",
    value: "blurred_and_distorted_vision"
  },

  { label: "Dizziness", value: "dizziness" },

  { label: "Cough", value: "cough" },

  { label: "Runny Nose", value: "runny_nose" },

  { label: "Sneezing", value: "sneezing" },

  { label: "Sore Throat", value: "sore_throat" },

  { label: "Body Pain", value: "body_pain" },

  { label: "Fatigue", value: "fatigue" },

  { label: "Diarrhea", value: "diarrhea" },

  { label: "Stomach Pain", value: "stomach_pain" },

  { label: "Chest Pain", value: "chest_pain" },

  {
    label: "Breathing Difficulty",
    value: "breathing_difficulty"
  }

];

export default function OfflineAssessment() {

  const [selectedSymptoms, setSelectedSymptoms] =
    useState([]);

  const [severity, setSeverity] =
    useState(5);

  const [results, setResults] =
    useState([]);

  const [risk, setRisk] =
    useState(null);

  const [saved, setSaved] =
    useState(false);

  const [online, setOnline] =
    useState(true);

  const [syncing, setSyncing] =
    useState(false);

  const [syncMessage, setSyncMessage] =
    useState("");

  // =====================================================
  // INTERNET STATUS
  // =====================================================

  useEffect(() => {

    setOnline(navigator.onLine);

    const handleOnline = () => {

      setOnline(true);

      syncOfflineData();

    };

    const handleOffline = () => {

      setOnline(false);

    };

    window.addEventListener(
      "online",
      handleOnline
    );

    window.addEventListener(
      "offline",
      handleOffline
    );

    // Try synchronization when page opens
    if (navigator.onLine) {

      syncOfflineData();

    }

    return () => {

      window.removeEventListener(
        "online",
        handleOnline
      );

      window.removeEventListener(
        "offline",
        handleOffline
      );

    };

  }, []);

  // =====================================================
  // TOGGLE SYMPTOM
  // =====================================================

  const toggleSymptom = (value) => {

    setSelectedSymptoms((previous) => {

      if (previous.includes(value)) {

        return previous.filter(
          (item) => item !== value
        );

      }

      return [
        ...previous,
        value
      ];

    });

  };

  // =====================================================
  // RUN OFFLINE ASSESSMENT
  // =====================================================

  const runAssessment = () => {

    const predictions =
      predictOffline(
        selectedSymptoms
      );

    const riskResult =
      calculateOfflineRisk(
        selectedSymptoms,
        severity
      );

    setResults(predictions);

    setRisk(riskResult);

    const assessment = {

      id: Date.now(),

      symptoms:
        selectedSymptoms,

      severity,

      predictions,

      risk:
        riskResult,

      createdAt:
        new Date().toISOString(),

      synced: false

    };

    const existing =
      JSON.parse(
        localStorage.getItem(
          "offlineAssessments"
        ) || "[]"
      );

    existing.push(assessment);

    localStorage.setItem(
      "offlineAssessments",
      JSON.stringify(existing)
    );

    setSaved(true);

    // Try immediately if internet exists
    if (navigator.onLine) {

      syncOfflineData();

    }

  };

  // =====================================================
  // SYNCHRONIZE OFFLINE DATA
  // =====================================================

  const syncOfflineData = async () => {

    if (!navigator.onLine) {

      return;

    }

    const stored =
      JSON.parse(
        localStorage.getItem(
          "offlineAssessments"
        ) || "[]"
      );

    const unsynced =
      stored.filter(
        (item) => item.synced !== true
      );

    if (unsynced.length === 0) {

      return;

    }

    setSyncing(true);

    setSyncMessage(
      "Synchronizing your offline data..."
    );

    let updatedData = [...stored];

    for (const assessment of unsynced) {

      try {

        const response =
          await fetch(
            "http://localhost:5000/api/offline-sync",
            {

              method: "POST",

              headers: {
                "Content-Type":
                  "application/json"
              },

              body: JSON.stringify({

                patientId:
                  localStorage.getItem(
                    "patientId"
                  ) || "PATIENT_OFFLINE",

                assessment

              })

            }
          );

        const data =
          await response.json();

        if (response.ok && data.success) {

          updatedData =
            updatedData.map(
              (item) => {

                if (
                  item.id ===
                  assessment.id
                ) {

                  return {
                    ...item,
                    synced: true,
                    serverId:
                      data.assessmentId
                  };

                }

                return item;

              }
            );

        }

      } catch (error) {

        console.log(
          "Sync failed:",
          error
        );

      }

    }

    localStorage.setItem(
      "offlineAssessments",
      JSON.stringify(updatedData)
    );

    const remaining =
      updatedData.filter(
        (item) =>
          item.synced !== true
      );

    setSyncing(false);

    if (remaining.length === 0) {

      setSyncMessage(
        "✅ All offline data synchronized successfully."
      );

    } else {

      setSyncMessage(
        "Some data is still waiting for synchronization."
      );

    }

  };

  return (

    <>
      <Head>

        <title>
          CareBridge Offline Assessment
        </title>

      </Head>

      <Box
        sx={{
          minHeight: "100vh",
          bgcolor: "#F4F8FC",
          p: {
            xs: 2,
            md: 5
          }
        }}
      >

        <Paper
          elevation={4}
          sx={{
            maxWidth: 1000,
            mx: "auto",
            p: {
              xs: 3,
              md: 5
            },
            borderRadius: 5
          }}
        >

          <Typography
            variant="h4"
            fontWeight="bold"
            color="primary"
          >
            🌾 CareBridge Offline Health Assessment
          </Typography>

          <Typography
            color="text.secondary"
            sx={{ mt: 1 }}
          >
            Healthcare assessment for areas
            with limited connectivity.
          </Typography>

          {/* CONNECTION STATUS */}

          <Alert
            severity={
              online
                ? "success"
                : "warning"
            }
            sx={{ mt: 3 }}
          >

            {online
              ? "🟢 Internet connected"
              : "🔴 Offline mode — your data will be stored locally."
            }

          </Alert>

          {/* SYNC STATUS */}

          {syncing && (

            <Alert
              severity="info"
              sx={{ mt: 2 }}
            >

              🔄 Synchronizing offline
              assessments...

            </Alert>

          )}

          {syncMessage && !syncing && (

            <Alert
              severity="success"
              sx={{ mt: 2 }}
            >

              {syncMessage}

            </Alert>

          )}

          <Divider sx={{ my: 4 }} />

          {/* SYMPTOMS */}

          <Typography
            variant="h6"
            fontWeight="bold"
            mb={2}
          >
            Select Your Symptoms
          </Typography>

          <Stack
            direction="row"
            spacing={1}
            useFlexGap
            flexWrap="wrap"
          >

            {symptomsList.map(
              (symptom) => (

                <Chip
                  key={symptom.value}
                  label={symptom.label}
                  clickable
                  color={
                    selectedSymptoms.includes(
                      symptom.value
                    )
                      ? "primary"
                      : "default"
                  }
                  variant={
                    selectedSymptoms.includes(
                      symptom.value
                    )
                      ? "filled"
                      : "outlined"
                  }
                  onClick={() =>
                    toggleSymptom(
                      symptom.value
                    )
                  }
                  sx={{
                    mb: 1
                  }}
                />

              )
            )}

          </Stack>

          {/* SEVERITY */}

          <Typography
            variant="h6"
            fontWeight="bold"
            mt={4}
            mb={2}
          >
            Symptom Severity
          </Typography>

          <Stack
            direction="row"
            spacing={1}
            flexWrap="wrap"
          >

            {[
              1, 2, 3, 4, 5,
              6, 7, 8, 9, 10
            ].map((value) => (

              <Chip
                key={value}
                label={value}
                clickable
                color={
                  severity === value
                    ? "primary"
                    : "default"
                }
                onClick={() =>
                  setSeverity(value)
                }
              />

            ))}

          </Stack>

          {/* ASSESS BUTTON */}

          <Button
            fullWidth
            variant="contained"
            size="large"
            sx={{
              mt: 4,
              py: 1.5,
              borderRadius: 3,
              fontWeight: "bold"
            }}
            disabled={
              selectedSymptoms.length === 0
            }
            onClick={runAssessment}
          >
            🤖 Run Offline AI Assessment
          </Button>

          {saved && (

            <Alert
              severity="success"
              sx={{ mt: 3 }}
            >

              Assessment saved on this device.

            </Alert>

          )}

          {/* PREDICTIONS */}

          {results.length > 0 && (

            <Box mt={5}>

              <Typography
                variant="h5"
                fontWeight="bold"
                mb={3}
              >
                🧠 Preliminary Prediction
              </Typography>

              <Stack spacing={2}>

                {results.map(
                  (item, index) => (

                    <Paper
                      key={index}
                      variant="outlined"
                      sx={{
                        p: 3,
                        borderRadius: 3
                      }}
                    >

                      <Box
                        display="flex"
                        justifyContent="space-between"
                      >

                        <Typography
                          variant="h6"
                          fontWeight="bold"
                        >
                          {item.disease}
                        </Typography>

                        <Chip
                          label={`${item.confidence}%`}
                          color="success"
                        />

                      </Box>

                      <LinearProgress
                        variant="determinate"
                        value={item.confidence}
                        sx={{
                          mt: 2,
                          height: 8,
                          borderRadius: 5
                        }}
                      />

                    </Paper>

                  )
                )}

              </Stack>

            </Box>

          )}

          {/* RISK */}

          {risk && (

            <Box mt={5}>

              <Typography
                variant="h5"
                fontWeight="bold"
                mb={2}
              >
                🚨 Offline Risk Assessment
              </Typography>

              <Paper
                sx={{
                  p: 3,
                  borderRadius: 3
                }}
              >

                <Typography
                  variant="h6"
                  fontWeight="bold"
                >
                  Risk Level:{" "}
                  {risk.riskLevel}
                </Typography>

                <Typography mt={1}>
                  Risk Score:{" "}
                  {risk.riskScore}/100
                </Typography>

                <LinearProgress
                  variant="determinate"
                  value={risk.riskScore}
                  sx={{
                    mt: 2,
                    height: 10,
                    borderRadius: 5
                  }}
                />

              </Paper>

            </Box>

          )}

          <Alert
            severity="warning"
            sx={{ mt: 4 }}
          >

            This assessment is for preliminary
            screening only and is not a confirmed
            medical diagnosis.

          </Alert>

        </Paper>

      </Box>

    </>

  );

}