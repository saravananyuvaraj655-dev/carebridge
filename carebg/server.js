const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");

const app = express();

app.use(cors());
app.use(express.json());

mongoose
  .connect("mongodb://127.0.0.1:27017/carebridge")
  .then(() => console.log("✅ Connected to MongoDB"))
  .catch((err) => console.log("❌ Error connecting to DB:", err));

const patientSchema = new mongoose.Schema({
  patientId: String,
  name: String,
  email: String,
  password: String,
  phone: Number,
  age: Number,
  gender: String,
  bloodGroup: String,
  medicalHistory: String,
});
const Patient = mongoose.model("Patient", patientSchema);

app.get("/", (req, res) => {
  res.send("🚀 CareBridge Backend Running...");
});

app.post("/register", async (req, res) => {
  try {

    const {
      name,
      email,
      phone,
      password,
      age,
      gender,
      bloodGroup,  medicalHistory,    } = req.body;

    const existingPatient = await Patient.findOne({ email });

    if (existingPatient) {
      return res.status(400).json({
        success: false,
        message: "Email already registered",
      });
    }

    const totalPatients = await Patient.countDocuments();

    const patientId = "PAT" + String(totalPatients + 1).padStart(3, "0");

    const hashedPassword = await bcrypt.hash(password, 10);

    const patient = new Patient({
      patientId,
      name,
      email,
      phone,
      password: hashedPassword,
      age,
      gender,
      bloodGroup,
      medicalHistory,
    });

    await patient.save();

    res.status(201).json({
      success: true,
      message: "Registration Successful",
      patient,
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });

  }
});

app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check Patient
    const patient = await Patient.findOne({ email });

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found",
      });
    }

    // Compare Password
    const isMatch = await bcrypt.compare(password, patient.password);

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Invalid Password",
      });
    }

    // Login Success
    res.status(200).json({
      success: true,
      message: "Login Successful",
      patient,
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });

  }
});

const PORT = 5000;

app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});