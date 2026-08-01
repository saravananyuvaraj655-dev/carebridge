import { useState } from "react";
import axios from "axios";
import { useRouter } from "next/router";

import {
  Box,
  Paper,
  Typography,
  TextField,
  Autocomplete,
  Slider,
  Button,
  MenuItem,
  Chip,
  Divider,
  InputAdornment,
} from "@mui/material";

import VaccinesIcon from "@mui/icons-material/Vaccines";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import MedicationIcon from "@mui/icons-material/Medication";
import NotesIcon from "@mui/icons-material/Notes";
import PsychologyIcon from "@mui/icons-material/Psychology";

export default function SymptomChecker() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    symptoms: [],
    duration: "",
    severity: 5,
    medication: "",
    notes: "",
  });

  const symptomList = [
    "Fever",
    "High Fever",
    "Low Fever",
    "Headache",
    "Migraine",
    "Body Pain",
    "Chest Pain",
    "Cough",
    "Dry Cough",
    "Wet Cough",
    "Cold",
    "Runny Nose",
    "Sore Throat",
    "Vomiting",
    "Nausea",
    "Diarrhea",
    "Constipation",
    "Shortness of Breath",
    "Difficulty Breathing",
    "Skin Rash",
    "Itching",
    "Eye Pain",
    "Blurred Vision",
    "Dizziness",
    "Fatigue",
    "Loss of Taste",
    "Loss of Smell",
    "Stomach Pain",
    "Back Pain",
    "Joint Pain"
  ];

const handleSubmit = async () => {

  try {

    const res = await axios.post(
      "http://localhost:5000/symptoms",
      formData
    );

    alert(res.data.message);

    router.push("/diseaseprediction");

  } catch (err) {

    alert(err.response?.data?.message);

  }

};

  return (
    <Box
      sx={{
        background: "#F5F8FC",
        minHeight: "100vh",
        p: 5,
      }}
    >
      <Paper
        elevation={0}
        sx={{
          maxWidth: 900,
          mx: "auto",
          p: 5,
          borderRadius: 5,
        }}
      >
        <Typography
          variant="h4"
          fontWeight="bold"
          color="primary"
        >
          AI Symptom Checker
        </Typography>

        <Typography
          color="text.secondary"
          mt={1}
          mb={4}
        >
          Tell us how you're feeling today. Our AI will analyze
          your symptoms and recommend the next steps.
        </Typography>

        <Divider sx={{ mb: 4 }} />

        {/* Symptoms */}

        <Typography
          fontWeight="bold"
          mb={1}
        >
          Symptoms
        </Typography>

        <Autocomplete
          multiple
          options={symptomList}
          value={formData.symptoms}
          onChange={(e, value) =>
            setFormData({
              ...formData,
              symptoms: value,
            })
          }
          renderTags={(value, getTagProps) =>
            value.map((option, index) => (
              <Chip
                label={option}
                color="primary"
                {...getTagProps({ index })}
              />
            ))
          }
         renderInput={(params) => (
  <TextField
    {...params}
    label="Search Symptoms"
    placeholder="Type symptoms..."
  />
)}
        />

        <Box mt={4} />

        {/* Duration */}

        <TextField
          fullWidth
          select
          label="Duration"
          value={formData.duration}
          onChange={(e) =>
            setFormData({
              ...formData,
              duration: e.target.value,
            })
          }
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <LocalHospitalIcon color="primary" />
              </InputAdornment>
            ),
          }}
        >
          <MenuItem value="Today">Today</MenuItem>
          <MenuItem value="1 Day">1 Day</MenuItem>
          <MenuItem value="2 Days">2 Days</MenuItem>
          <MenuItem value="3 Days">3 Days</MenuItem>
          <MenuItem value="1 Week">1 Week</MenuItem>
          <MenuItem value="More than 1 Week">
            More than 1 Week
          </MenuItem>
        </TextField>

        <Box mt={4} />

        {/* Severity */}

        <Typography
          fontWeight="bold"
        >
          Severity Level
        </Typography>

        <Slider
          min={1}
          max={10}
          step={1}
          marks
          value={formData.severity}
          valueLabelDisplay="on"
          onChange={(e, value) =>
            setFormData({
              ...formData,
              severity: value,
            })
          }
        />

        <Typography color="text.secondary">
          1 = Mild &nbsp;&nbsp;&nbsp;&nbsp;
          10 = Severe
        </Typography>

        <Box mt={4} />

        {/* Medication */}

        <TextField
          fullWidth
          label="Current Medication (Optional)"
          value={formData.medication}
          onChange={(e) =>
            setFormData({
              ...formData,
              medication: e.target.value,
            })
          }
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <MedicationIcon color="primary" />
              </InputAdornment>
            ),
          }}
        />

        <Box mt={4} />

        {/* Notes */}

        <TextField
          fullWidth
          multiline
          rows={5}
          label="Additional Notes (Optional)"
          value={formData.notes}
          onChange={(e) =>
            setFormData({
              ...formData,
              notes: e.target.value,
            })
          }
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <NotesIcon color="primary" />
              </InputAdornment>
            ),
          }}
        />

        <Box mt={5} textAlign="center">
          <Button
            variant="contained"
            size="large"
            startIcon={<PsychologyIcon />}
            onClick={handleSubmit}
            sx={{
              px: 6,
              py: 1.8,
              borderRadius: 3,
              fontWeight: "bold",
              fontSize: 17,
              textTransform: "none",
            }}
          >
            Analyze Symptoms
          </Button>
        </Box>
      </Paper>
    </Box>
  );
}