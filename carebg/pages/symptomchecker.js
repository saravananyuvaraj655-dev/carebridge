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
  "Itching",
  "Skin Rash",
  "Nodal Skin Eruptions",
  "Continuous Sneezing",
  "Shivering",
  "Chills",
  "Joint Pain",
  "Stomach Pain",
  "Acidity",
  "Ulcers On Tongue",
  "Muscle Wasting",
  "Vomiting",
  "Burning Micturition",
  "Spotting Urination",
  "Fatigue",
  "Weight Gain",
  "Anxiety",
  "Cold Hands And Feets",
  "Mood Swings",
  "Weight Loss",
  "Restlessness",
  "Lethargy",
  "Patches In Throat",
  "Irregular Sugar Level",
  "Cough",
  "High Fever",
  "Sunken Eyes",
  "Breathlessness",
  "Sweating",
  "Dehydration",
  "Indigestion",
  "Headache",
  "Yellowish Skin",
  "Dark Urine",
  "Nausea",
  "Loss Of Appetite",
  "Pain Behind The Eyes",
  "Back Pain",
  "Constipation",
  "Abdominal Pain",
  "Diarrhoea",
  "Mild Fever",
  "Runny Nose",
  "Chest Pain",
  "Dizziness",
  "Neck Pain",
  "Blurred And Distorted Vision",
  "Phlegm",
  "Congestion",
  "Loss Of Smell"
];const symptomList = [
  { label: "Itching", value: "itching" },
  { label: "Skin Rash", value: "skin_rash" },
  { label: "Nodal Skin Eruptions", value: "nodal_skin_eruptions" },
  { label: "Continuous Sneezing", value: "continuous_sneezing" },
  { label: "Shivering", value: "shivering" },
  { label: "Chills", value: "chills" },
  { label: "Joint Pain", value: "joint_pain" },
  { label: "Stomach Pain", value: "stomach_pain" },
  { label: "Acidity", value: "acidity" },
  { label: "Ulcers On Tongue", value: "ulcers_on_tongue" },
  { label: "Muscle Wasting", value: "muscle_wasting" },
  { label: "Vomiting", value: "vomiting" },
  { label: "Burning Urination", value: "burning_micturition" },
  { label: "Spotting Urination", value: "spotting_urination" },
  { label: "Fatigue", value: "fatigue" },
  { label: "Weight Gain", value: "weight_gain" },
  { label: "Anxiety", value: "anxiety" },
  { label: "Cold Hands And Feet", value: "cold_hands_and_feets" },
  { label: "Mood Swings", value: "mood_swings" },
  { label: "Weight Loss", value: "weight_loss" },
  { label: "Restlessness", value: "restlessness" },
  { label: "Lethargy", value: "lethargy" },
  { label: "Patches In Throat", value: "patches_in_throat" },
  { label: "Irregular Sugar Level", value: "irregular_sugar_level" },
  { label: "Cough", value: "cough" },
  { label: "High Fever", value: "high_fever" },
  { label: "Sunken Eyes", value: "sunken_eyes" },
  { label: "Breathlessness", value: "breathlessness" },
  { label: "Sweating", value: "sweating" },
  { label: "Dehydration", value: "dehydration" },
  { label: "Indigestion", value: "indigestion" },
  { label: "Headache", value: "headache" },
  { label: "Yellowish Skin", value: "yellowish_skin" },
  { label: "Dark Urine", value: "dark_urine" },
  { label: "Nausea", value: "nausea" },
  { label: "Loss Of Appetite", value: "loss_of_appetite" },
  { label: "Pain Behind The Eyes", value: "pain_behind_the_eyes" },
  { label: "Back Pain", value: "back_pain" },
  { label: "Constipation", value: "constipation" },
  { label: "Abdominal Pain", value: "abdominal_pain" },
  { label: "Diarrhoea", value: "diarrhoea" },
  { label: "Mild Fever", value: "mild_fever" },
  { label: "Yellow Urine", value: "yellow_urine" },
  { label: "Yellowing Of Eyes", value: "yellowing_of_eyes" },
  { label: "Acute Liver Failure", value: "acute_liver_failure" },
  { label: "Fluid Overload", value: "fluid_overload" },
  { label: "Swelling Of Stomach", value: "swelling_of_stomach" },
  { label: "Swelled Lymph Nodes", value: "swelled_lymph_nodes" },
  { label: "Malaise", value: "malaise" },
  { label: "Blurred And Distorted Vision", value: "blurred_and_distorted_vision" },
  { label: "Phlegm", value: "phlegm" },
  { label: "Throat Irritation", value: "throat_irritation" },
  { label: "Redness Of Eyes", value: "redness_of_eyes" },
  { label: "Sinus Pressure", value: "sinus_pressure" },
  { label: "Runny Nose", value: "runny_nose" },
  { label: "Congestion", value: "congestion" },
  { label: "Chest Pain", value: "chest_pain" },
  { label: "Weakness In Limbs", value: "weakness_in_limbs" },
  { label: "Fast Heart Rate", value: "fast_heart_rate" },
  { label: "Pain During Bowel Movements", value: "pain_during_bowel_movements" },
  { label: "Pain In Anal Region", value: "pain_in_anal_region" },
  { label: "Bloody Stool", value: "bloody_stool" },
  { label: "Irritation In Anus", value: "irritation_in_anus" },
  { label: "Neck Pain", value: "neck_pain" },
  { label: "Dizziness", value: "dizziness" },
  { label: "Cramps", value: "cramps" },
  { label: "Bruising", value: "bruising" },
  { label: "Obesity", value: "obesity" },
  { label: "Swollen Legs", value: "swollen_legs" },
  { label: "Swollen Blood Vessels", value: "swollen_blood_vessels" },
  { label: "Puffy Face And Eyes", value: "puffy_face_and_eyes" },
  { label: "Enlarged Thyroid", value: "enlarged_thyroid" },
  { label: "Brittle Nails", value: "brittle_nails" },
  { label: "Swollen Extremities", value: "swollen_extremeties" },
  { label: "Excessive Hunger", value: "excessive_hunger" },
  { label: "Extra Marital Contacts", value: "extra_marital_contacts" },
  { label: "Drying And Tingling Lips", value: "drying_and_tingling_lips" },
  { label: "Slurred Speech", value: "slurred_speech" },
  { label: "Knee Pain", value: "knee_pain" },
  { label: "Hip Joint Pain", value: "hip_joint_pain" },
  { label: "Muscle Weakness", value: "muscle_weakness" },
  { label: "Stiff Neck", value: "stiff_neck" },
  { label: "Swelling Joints", value: "swelling_joints" },
  { label: "Movement Stiffness", value: "movement_stiffness" },
  { label: "Spinning Movements", value: "spinning_movements" },
  { label: "Loss Of Balance", value: "loss_of_balance" },
  { label: "Unsteadiness", value: "unsteadiness" },
  { label: "Weakness Of One Body Side", value: "weakness_of_one_body_side" },
  { label: "Loss Of Smell", value: "loss_of_smell" },
  { label: "Bladder Discomfort", value: "bladder_discomfort" },
  { label: "Foul Smell Of Urine", value: "foul_smell_of_urine" },
  { label: "Continuous Feel Of Urine", value: "continuous_feel_of_urine" },
  { label: "Passage Of Gases", value: "passage_of_gases" },
  { label: "Internal Itching", value: "internal_itching" },
  { label: "Toxic Look (Typhos)", value: "toxic_look_(typhos)" },
  { label: "Depression", value: "depression" },
  { label: "Irritability", value: "irritability" },
  { label: "Muscle Pain", value: "muscle_pain" },
  { label: "Altered Sensorium", value: "altered_sensorium" },
  { label: "Red Spots Over Body", value: "red_spots_over_body" },
  { label: "Belly Pain", value: "belly_pain" },
  { label: "Abnormal Menstruation", value: "abnormal_menstruation" },
  { label: "Dischromic Patches", value: "dischromic _patches" },
  { label: "Watering From Eyes", value: "watering_from_eyes" },
  { label: "Increased Appetite", value: "increased_appetite" },
  { label: "Polyuria", value: "polyuria" },
  { label: "Family History", value: "family_history" },
  { label: "Mucoid Sputum", value: "mucoid_sputum" },
  { label: "Rusty Sputum", value: "rusty_sputum" },
  { label: "Lack Of Concentration", value: "lack_of_concentration" },
  { label: "Visual Disturbances", value: "visual_disturbances" },
  { label: "Receiving Blood Transfusion", value: "receiving_blood_transfusion" },
  { label: "Receiving Unsterile Injections", value: "receiving_unsterile_injections" },
  { label: "Coma", value: "coma" },
  { label: "Stomach Bleeding", value: "stomach_bleeding" },
  { label: "Distention Of Abdomen", value: "distention_of_abdomen" },
  { label: "History Of Alcohol Consumption", value: "history_of_alcohol_consumption" },
  { label: "Blood In Sputum", value: "blood_in_sputum" },
  { label: "Prominent Veins On Calf", value: "prominent_veins_on_calf" },
  { label: "Palpitations", value: "palpitations" },
  { label: "Painful Walking", value: "painful_walking" },
  { label: "Pus Filled Pimples", value: "pus_filled_pimples" },
  { label: "Blackheads", value: "blackheads" },
  { label: "Scurring", value: "scurring" },
  { label: "Skin Peeling", value: "skin_peeling" },
  { label: "Silver Like Dusting", value: "silver_like_dusting" },
  { label: "Small Dents In Nails", value: "small_dents_in_nails" },
  { label: "Inflammatory Nails", value: "inflammatory_nails" },
  { label: "Blister", value: "blister" },
  { label: "Red Sore Around Nose", value: "red_sore_around_nose" },
  { label: "Yellow Crust Ooze", value: "yellow_crust_ooze" }
];
const handleSubmit = async () => {
  try {

    // Validation
    if (formData.symptoms.length === 0) {
      alert("Please select at least one symptom.");
      return;
    }

    if (formData.duration === "") {
      alert("Please select symptom duration.");
      return;
    }

    // -------------------------------
    // Save symptom details
    // -------------------------------

    const symptomRes = await axios.post(
      "http://localhost:5000/symptoms",
      formData
    );

    console.log(symptomRes.data);

    // -------------------------------
    // Convert symptoms for ML Model
    // Example:
    // High Fever -> high_fever
    // Body Pain -> body_pain
    // -------------------------------

    const formattedSymptoms = formData.symptoms.map((symptom) =>
      symptom
        .trim()
        .toLowerCase()
        .replace(/\s+/g, "_")
    );

    console.log("Formatted Symptoms:", formattedSymptoms);

    // -------------------------------
    // Predict Disease
    // -------------------------------

    const predictionRes = await axios.post(
      "http://localhost:5000/predictDisease",
      {
        symptoms: formattedSymptoms,
      }
    );

    console.log(predictionRes.data);

    // Save prediction for next page
    localStorage.setItem(
      "prediction",
      JSON.stringify(predictionRes.data.predictions)
    );

    // Save entered symptoms
    localStorage.setItem(
      "selectedSymptoms",
      JSON.stringify(formData.symptoms)
    );

    // Navigate
    router.push("/diseaseprediction");

  } catch (err) {

    console.error(err);

    alert(
      err.response?.data?.message ||
      "Something went wrong while predicting disease."
    );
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