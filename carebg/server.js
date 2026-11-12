const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const axios = require("axios");
require("dotenv").config();
const app = express();

const diseaseInfo = require("./diseaseInfo");

app.use(cors());
app.use(express.json());


// =====================================================
// MONGODB CONNECTION
// =====================================================

mongoose
  .connect("mongodb://127.0.0.1:27017/carebridge")
  .then(() => console.log("✅ Connected to MongoDB"))
  .catch((err) =>
    console.log("❌ Error connecting to DB:", err)
  );


// =====================================================
// PATIENT SCHEMA
// =====================================================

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


// =====================================================
// LOGIN LOG SCHEMA
// =====================================================

const loginLogSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: true,
    },

    PatientId: {
      type: String,
      default: null,
    },

    DoctorId: {
      type: String,
      default: null,
    },

    name: {
      type: String,
      required: true,
    },

    email: {
      type: String,
      required: true,
    },

    role: {
      type: String,
      enum: ["patient", "doctor"],
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const LoginLog = mongoose.model(
  "LoginLog",
  loginLogSchema
);


// =====================================================
// SYMPTOM SCHEMA
// =====================================================

const symptomSchema = new mongoose.Schema({
  patientId: String,
  patientName: String,
  symptoms: [String],
  duration: String,
  severity: Number,
  medication: String,
  notes: String,
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Symptom = mongoose.model(
  "Symptom",
  symptomSchema
);

const healthAssessmentSchema = new mongoose.Schema(
  {
    patientId: { type: String,    required: true,     index: true,},
    symptoms: { type: [String], default: [],},
    predictedDisease: {   type: String,   default: "Not available",},
    riskScore: {  type: Number,   required: true,   min: 0,   max: 100,},
    riskLevel: { type: String,  required: true,},
    recommendations: { type: [String],    default: [], },
    assessmentSource: {    type: String,    enum: ["online", "offline"], default: "online",},
  },
  {
    timestamps: true,
  }
);
const HealthAssessment = mongoose.model(
  "HealthAssessment",
  healthAssessmentSchema
);
// =====================================================
// OFFLINE ASSESSMENT SCHEMA
// =====================================================

const offlineAssessmentSchema = new mongoose.Schema({

  patientId: {
    type: String,
    required: true
  },

  symptoms: {
    type: [String],
    default: []
  },

  severity: {
    type: Number,
    default: 0
  },

  predictions: {
    type: Array,
    default: []
  },

  risk: {
    type: Object,
    default: {}
  },

  createdAt: {
    type: Date,
    default: Date.now
  },

  syncedAt: {
    type: Date,
    default: Date.now
  }

});

const OfflineAssessment =
  mongoose.model(
    "OfflineAssessment",
    offlineAssessmentSchema
  );

const doctorSchema = new mongoose.Schema({
  doctorId: {  type: String, unique: true},
  name: {   type: String,required: true},
  email: {  type: String,  required: true,unique: true},
  password: {type: String,  required: true},

  phone: String,

  specialization: String,

  qualification: String,

  experience: Number,

  hospital: String,

  status: {
    type: String,
    default: "Available"
  },

  createdAt: {
    type: Date,
    default: Date.now
  }

});

const Doctor = mongoose.model("Doctor", doctorSchema);
// =====================================================
// RISK ASSESSMENT SCHEMA
// =====================================================
const riskAssessmentSchema = new mongoose.Schema({
  patientId: String,
  patientName: String,
  disease: String,
  confidence: Number,
  severity: Number,
  risk: String,
  riskScore: Number,
  recommendation: [String],
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const RiskAssessment = mongoose.model(
  "RiskAssessment",
  riskAssessmentSchema
);

// =====================================================
// PREDICTION SCHEMA
// =====================================================

const predictionSchema = new mongoose.Schema({
  patientId: String,
  patientName: String,
  symptoms: [String],

  predictions: [
    {
      disease: String,
      confidence: Number,
    },
  ],

  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Prediction = mongoose.model(
  "Prediction",
  predictionSchema
);

const appointmentSchema = new mongoose.Schema(
  {
    // Patient Information
    patientId: {
      type: String,
      required: true,
    },

    patientName: {
      type: String,
      required: true,
    },

    // Appointment Information
    disease: {
      type: String,
      default: "General Consultation",
    },

    specialist: {
      type: String,
      default: "General Physician",
    },

    // Hospital Information
    hospital: {
      name: String,
      address: String,
      latitude: Number,
      longitude: Number,
    },

    // Doctor Information
    doctor: {
      doctorId: {
        type: String,
        required: true,
      },

      name: {
        type: String,
        required: true,
      },

      specialization: {
        type: String,
      },
    },

    // Schedule Information
    appointmentDate: {
      type: String,
      required: true,
    },

    appointmentTime: {
      type: String,
      required: true,
    },

    // Patient GPS Location
    patientLocation: {
      latitude: Number,
      longitude: Number,
    },

    // Appointment Status
    status: {
      type: String,
      enum: ["Pending", "Confirmed", "Completed", "Cancelled"],
      default: "Pending",
    },

    notes: String,
  },
  {
    timestamps: true,
  }
);

const Appointment = mongoose.model(
  "Appointment",
  appointmentSchema
);


// =====================================================
// HOME
// =====================================================

app.get("/", (req, res) => {
  res.send("🚀 CareBridge Backend Running...");
});


// =====================================================
// REGISTER
// =====================================================

app.post("/register", async (req, res) => {

  try {

    const {
      name,
      email,
      phone,
      password,
      age,
      gender,
      bloodGroup,
      medicalHistory,
    } = req.body;

    const existingPatient =
      await Patient.findOne({ email });

    if (existingPatient) {

      return res.status(400).json({
        success: false,
        message: "Email already registered",
      });

    }

    const totalPatients =
      await Patient.countDocuments();

    const patientId =
      "PAT" +
      String(totalPatients + 1).padStart(3, "0");

    const hashedPassword =
      await bcrypt.hash(password, 10);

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

    const loginlog = new LoginLog({

      PatientId: patient.patientId,
      name: patient.name,
      email: patient.email,

    });

    await loginlog.save();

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


// =====================================================
// LOGIN
// =====================================================
// =====================================================
// COMMON LOGIN API - ADMIN, PATIENT & DOCTOR
// =====================================================
app.post("/login", async (req, res) => {
  try {

    const { email, password } = req.body;

    // =========================================
    // 1. VALIDATE INPUT
    // =========================================

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required"
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
console.log("Entered Email:", normalizedEmail);
console.log("Configured Admin Email:", process.env.ADMIN_EMAIL);
console.log("Admin Password Loaded:", !!process.env.ADMIN_PASSWORD);
    // =========================================
// 2. CHECK ADMIN LOGIN
// =========================================

const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const adminPassword = process.env.ADMIN_PASSWORD?.trim();

if (adminEmail && normalizedEmail === adminEmail) {

  if (!adminPassword || password !== adminPassword) {
    return res.status(401).json({
      success: false,
      message: "Invalid Admin Password"
    });
  }

  return res.status(200).json({
    success: true,
    message: "Admin Login Successful",
    role: "admin",
    user: {
      name: "CareBridge Admin",
      email: adminEmail,
      role: "admin"
    }
  });
}

    // =========================================
    // 3. CHECK PATIENT LOGIN
    // =========================================

    const patient = await Patient.findOne({
      email: normalizedEmail
    });

    if (patient) {

      const isMatch = await bcrypt.compare(
        password,
        patient.password
      );

      if (!isMatch) {
        return res.status(401).json({
          success: false,
          message: "Invalid Password"
        });
      }

      // Save Patient Login History

      const loginLog = new LoginLog({
        userId: patient.patientId,
        PatientId: patient.patientId,
        DoctorId: null,
        name: patient.name,
        email: patient.email,
        role: "patient"
      });

      await loginLog.save();

      return res.status(200).json({
        success: true,
        message: "Patient Login Successful",
        role: "patient",
        user: {
          patientId: patient.patientId,
          name: patient.name,
          email: patient.email,
          phone: patient.phone,
          age: patient.age,
          gender: patient.gender,
          bloodGroup: patient.bloodGroup,
          medicalHistory: patient.medicalHistory
        }
      });

    }

    // =========================================
    // 4. CHECK DOCTOR LOGIN
    // =========================================

    const doctor = await Doctor.findOne({
      email: normalizedEmail
    });

    if (doctor) {

      // Simple password comparison
      // Matching your existing doctor registration

      if (password !== doctor.password) {
        return res.status(401).json({
          success: false,
          message: "Invalid Password"
        });
      }

      // Save Doctor Login History

      const loginLog = new LoginLog({
        userId: doctor.doctorId,
        PatientId: null,
        DoctorId: doctor.doctorId,
        name: doctor.name,
        email: doctor.email,
        role: "doctor"
      });

      await loginLog.save();

      return res.status(200).json({
        success: true,
        message: "Doctor Login Successful",
        role: "doctor",
        user: {
          doctorId: doctor.doctorId,
          name: doctor.name,
          email: doctor.email,
          phone: doctor.phone,
          specialization: doctor.specialization,
          qualification: doctor.qualification,
          experience: doctor.experience,
          hospital: doctor.hospital,
          status: doctor.status
        }
      });

    }

    // =========================================
    // 5. NO USER FOUND
    // =========================================

    return res.status(404).json({
      success: false,
      message: "No Admin, Patient or Doctor found with this email"
    });

  } catch (error) {

    console.log("Login Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message
    });

  }
});
// =====================================================
// OFFLINE ASSESSMENT SYNC
// =====================================================

app.post("/api/offline-sync", async (req, res) => {

  try {

    const {
      patientId,
      assessment
    } = req.body;

    // Validate patient ID
    if (!patientId) {

      return res.status(400).json({
        success: false,
        message: "Patient ID is required"
      });

    }

    // Validate assessment
    if (!assessment) {

      return res.status(400).json({
        success: false,
        message: "Assessment data is required"
      });

    }

    const newAssessment =
      new OfflineAssessment({

        patientId,

        symptoms:
          assessment.symptoms || [],

        severity:
          assessment.severity || 0,

        predictions:
          assessment.predictions || [],

        risk:
          assessment.risk || {},

        createdAt:
          assessment.createdAt
            ? new Date(assessment.createdAt)
            : new Date(),

        syncedAt: new Date()

      });

    await newAssessment.save();

    console.log(
      "✅ Offline assessment synced:",
      patientId
    );

    res.status(201).json({

      success: true,

      message:
        "Offline assessment synchronized successfully",

      assessmentId:
        newAssessment._id

    });

  } catch (error) {

    console.error(
      "❌ Offline Sync Error:",
      error
    );

    res.status(500).json({

      success: false,

      message:
        "Failed to synchronize assessment",

      error: error.message

    });

  }

});

// =====================================================
// DOCTOR WELCOME CARD
// =====================================================
// =====================================================
// DOCTOR WELCOME CARD
// =====================================================

app.get("/doctor/welcome", async (req, res) => {
  try {
    // Get latest doctor login only
    const latestLogin = await LoginLog.findOne({
      role: "doctor",
    }).sort({
      createdAt: -1,
    });

    if (!latestLogin || !latestLogin.DoctorId) {
      return res.status(404).json({
        success: false,
        message: "No doctor login found.",
      });
    }

    // Find logged-in doctor
    const doctor = await Doctor.findOne({
      doctorId: latestLogin.DoctorId,
    }).select("-password");

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found.",
      });
    }

    return res.status(200).json({
      success: true,
      doctor: {
        doctorId: doctor.doctorId,
        name: doctor.name,
        email: doctor.email,
        phone: doctor.phone,
        specialization: doctor.specialization,
        qualification: doctor.qualification,
        experience: doctor.experience,
        hospital: doctor.hospital,
        status: doctor.status,
      },
    });

  } catch (error) {
    console.error("Doctor Welcome Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});
// =====================================================
// DOCTOR DASHBOARD STATISTICS
// =====================================================
// =====================================================
// DOCTOR DASHBOARD STATISTICS
// =====================================================

app.get("/doctor/dashboard/stats", async (req, res) => {
  try {
    // Get latest doctor login
    const latestLogin = await LoginLog.findOne({
      role: "doctor",
    }).sort({
      createdAt: -1,
    });

    if (!latestLogin || !latestLogin.DoctorId) {
      return res.status(404).json({
        success: false,
        message: "Doctor login not found.",
      });
    }

    const doctorId = latestLogin.DoctorId;

    // Verify doctor
    const doctor = await Doctor.findOne({
      doctorId,
    }).select("-password");

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found.",
      });
    }

    // Fetch doctor's appointments
    const appointments = await Appointment.find({
      "doctor.doctorId": doctorId,
    }).sort({
      createdAt: -1,
    });

    // Today's date
    const today = new Date();

    const todayDate =
      `${today.getFullYear()}-${String(
        today.getMonth() + 1
      ).padStart(2, "0")}-${String(
        today.getDate()
      ).padStart(2, "0")}`;

    // Today's appointments
    const todayAppointments = appointments.filter(
      (appointment) =>
        appointment.appointmentDate === todayDate
    );

    // Pending appointments
    const pendingAppointments = appointments.filter(
      (appointment) =>
        appointment.status === "Pending"
    );

    // Confirmed appointments
    const confirmedAppointments = appointments.filter(
      (appointment) =>
        appointment.status === "Confirmed"
    );

    // Completed appointments
    const completedAppointments = appointments.filter(
      (appointment) =>
        appointment.status === "Completed"
    );

    // Unique patients
    const patientIds = new Set(
      appointments
        .map((appointment) => appointment.patientId)
        .filter(Boolean)
    );

    return res.status(200).json({
      success: true,

      doctor: {
        doctorId: doctor.doctorId,
        name: doctor.name,
        email: doctor.email,
        specialization: doctor.specialization,
        qualification: doctor.qualification,
        experience: doctor.experience,
        hospital: doctor.hospital,
        status: doctor.status,
      },

      statistics: {
        todayAppointments: todayAppointments.length,
        totalAppointments: appointments.length,
        pendingAppointments: pendingAppointments.length,
        confirmedAppointments: confirmedAppointments.length,
        completedAppointments: completedAppointments.length,
        totalPatients: patientIds.size,
      },

      appointments,
    });

  } catch (error) {
    console.error("Doctor Dashboard Statistics Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

const emergencyEscalationSchema = new mongoose.Schema(
  {
    patientId: {
      type: String,
      required: true,
      index: true,
    },

    riskScore: {
      type: Number,
      required: true,
      min: 70,
      max: 100,
    },

    riskLevel: {
      type: String,
      required: true,
      enum: ["High", "Critical"],
    },

    symptoms: {
      type: [String],
      default: [],
    },

    recommendedAction: {
      type: String,
      required: true,
    },

    createdAt: {
      type: Date,
      default: Date.now,
    },
  }
);

const EmergencyEscalation = mongoose.model(
  "EmergencyEscalation",
  emergencyEscalationSchema
);

// =============================================
// ADMIN - CREATE DOCTOR
// =============================================

app.post("/admin/doctors", async (req, res) => {
  try {

    const {
      name,
      email,
      password,
      phone,
      specialization,
      qualification,
      experience,
      hospital,
      status
    } = req.body;

    // 1. Validate required fields

    if (
      !name ||
      !email ||
      !password ||
      !phone ||
      !specialization ||
      !qualification ||
      experience === undefined ||
      !hospital
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields"
      });
    }

    if (Number(experience) < 0 || !Number.isFinite(Number(experience))) {
      return res.status(400).json({
        success: false,
        message: "Invalid experience value"
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // 2. Check existing doctor

    const existingDoctor = await Doctor.findOne({
      email: normalizedEmail
    });

    if (existingDoctor) {
      return res.status(409).json({
        success: false,
        message: "Doctor email already exists"
      });
    }

    // 3. Generate Doctor ID

    const totalDoctors = await Doctor.countDocuments();

    let doctorId = "DOC" + String(totalDoctors + 1).padStart(3, "0");

    // Avoid duplicate ID if a previous record was deleted
    while (await Doctor.exists({ doctorId })) {
      const nextNumber = Number(doctorId.replace("DOC", "")) + 1;
      doctorId = "DOC" + String(nextNumber).padStart(3, "0");
    }

    // 4. Create Doctor

    const doctor = new Doctor({

      doctorId,

      name: name.trim(),

      email: normalizedEmail,

      // Matches your existing doctor login comparison.
      password: password,

      phone: phone.trim(),

      specialization,

      qualification,

      experience: Number(experience),

      hospital: hospital.trim(),

      status: status || "Available"

    });

    // 5. Save to MongoDB

    await doctor.save();

    // 6. Return response without password

    const doctorResponse = doctor.toObject();
    delete doctorResponse.password;

    return res.status(201).json({

      success: true,

      message: "Doctor created successfully",

      doctor: doctorResponse

    });

  } catch (error) {

    console.log("Create Doctor Error:", error);

    return res.status(500).json({

      success: false,

      message: error.message

    });

  }
});

// =====================================================
// CREATE EMERGENCY ESCALATION
// =====================================================

app.post(
  "/api/emergency-escalation",
  async (req, res) => {
    try {
      const {
        patientId,
        riskScore,
        riskLevel,
        symptoms,
      } = req.body;

      // Validate patient ID
      if (!patientId) {
        return res.status(400).json({
          success: false,
          message: "Patient ID is required.",
        });
      }

      // Validate risk score
      const score = Number(riskScore);

      if (
        !Number.isFinite(score) ||
        score < 0 ||
        score > 100
      ) {
        return res.status(400).json({
          success: false,
          message: "Risk score must be between 0 and 100.",
        });
      }

      // Only High and Critical scores can be escalated.
      if (score < 70) {
        return res.status(400).json({
          success: false,
          message: "Emergency escalation is not required for this demonstration risk score.",
        });
      }

      // Validate symptoms
      if (
        symptoms !== undefined &&
        !Array.isArray(symptoms)
      ) {
        return res.status(400).json({
          success: false,
          message: "Symptoms must be an array.",
        });
      }

      // Verify patient exists
      const patient = await Patient.findOne({
        patientId,
      });

      if (!patient) {
        return res.status(404).json({
          success: false,
          message: "Patient not found.",
        });
      }

      // Determine risk category
      const finalRiskLevel =
        score >= 90 ? "Critical" : "High";

      // Determine recommended action
      let recommendedAction;

      if (score >= 90) {
        recommendedAction =
          "Critical screening result. Seek immediate emergency medical attention.";
      } else {
        recommendedAction =
          "High-risk screening result. Prompt medical evaluation is recommended.";
      }

      // Save escalation to MongoDB
      const escalation = new EmergencyEscalation({
        patientId,
        riskScore: score,
        riskLevel: finalRiskLevel,
        symptoms: symptoms || [],
        recommendedAction,
      });

      await escalation.save();

      console.log(
        "🚨 Emergency Escalation Saved Successfully"
      );

      console.log({
        patientId,
        riskScore: score,
        riskLevel: finalRiskLevel,
      });

      return res.status(201).json({
        success: true,
        message: "Emergency escalation recorded successfully.",

        escalation: {
          id: escalation._id,
          patientId: escalation.patientId,
          riskScore: escalation.riskScore,
          riskLevel: escalation.riskLevel,
          symptoms: escalation.symptoms,
          recommendedAction:
            escalation.recommendedAction,
          createdAt: escalation.createdAt,
        },
      });

    } catch (error) {
      console.error(
        "Emergency Escalation Error:",
        error
      );

      return res.status(500).json({
        success: false,
        message: "Failed to save emergency escalation.",
        error: error.message,
      });
    }
  }
);

app.put(
  "/appointment/:appointmentId/status",
  async (req, res) => {

    try {

      const {
        appointmentId
      } = req.params;

      const {
        status
      } = req.body;


      const appointment =
        await Appointment.findOneAndUpdate(

          {
            appointmentId
          },

          {
            status
          },

          {
            new: true
          }

        );


      if (!appointment) {

        return res.status(404).json({

          success: false,

          message:
            "Appointment not found"

        });

      }


      res.status(200).json({

        success: true,

        message:
          "Appointment status updated",

        appointment

      });

    }

    catch (error) {

      res.status(500).json({

        success: false,

        message: error.message

      });

    }

  }
);

// =====================================================
// LAST LOGIN
// =====================================================
app.get("/lastlogin", async (req, res) => {

  try {

    const lastLogin =
      await LoginLog
        .findOne()
        .sort({ createdAt: -1 });

    if (!lastLogin) {

      return res.status(404).json({

        success: false,

        message: "No Login Found"

      });

    }

    res.status(200).json({
      success: true,
      role: lastLogin.role,
      userId: lastLogin.userId,
      patientId: lastLogin.PatientId,
      doctorId: lastLogin.DoctorId,
      name: lastLogin.name,
      email: lastLogin.email
    });
  } catch (error) {

    res.status(500).json({

      success: false,

      message: error.message

    });

  }

});

app.get("/doctor/dashboard", async (req, res) => {
  try {

    // Get latest doctor login
    const lastLogin = await LoginLog
      .findOne({ role: "doctor" })
      .sort({ createdAt: -1 });

    if (!lastLogin) {
      return res.status(404).json({
        success: false,
        message: "No doctor login found"
      });
    }

    // Find doctor
    const doctor = await Doctor
      .findOne({
        doctorId: lastLogin.DoctorId
      })
      .select("-password");

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found"
      });
    }

    // Get doctor's appointments
    const appointments = await Appointment.find({
      "doctor.doctorId": doctor.doctorId
    }).sort({
      createdAt: -1
    });

    // Today's date
    const today = new Date();

    const todayDate =
      today.toISOString().split("T")[0];

    // Today's appointments
    const todayAppointments =
      appointments.filter((appointment) => {

        if (!appointment.date) {
          return false;
        }

        return appointment.date === todayDate;
      });

    // Pending appointments
    const pendingAppointments =
      appointments.filter(
        appointment =>
          appointment.status === "Pending"
      );

    // Completed appointments
    const completedAppointments =
      appointments.filter(
        appointment =>
          appointment.status === "Completed"
      );

    // Unique patients
    const patientIds = new Set();

    appointments.forEach((appointment) => {

      if (appointment.patientId) {
        patientIds.add(
          appointment.patientId
        );
      }

    });

    res.status(200).json({

      success: true,

      doctor: {
        doctorId: doctor.doctorId,
        name: doctor.name,
        email: doctor.email,
        phone: doctor.phone,
        specialization: doctor.specialization,
        qualification: doctor.qualification,
        experience: doctor.experience,
        hospital: doctor.hospital,
        status: doctor.status
      },

      statistics: {
        todayAppointments:
          todayAppointments.length,

        pendingAppointments:
          pendingAppointments.length,

        completedAppointments:
          completedAppointments.length,

        totalPatients:
          patientIds.size
      },

      appointments:
        appointments

    });

  } catch (error) {

    console.log(
      "Doctor Dashboard Error:",
      error
    );

    res.status(500).json({

    
      success: false,

      message: error.message

    });

  }
});

app.get("/doctor/profile", async (req, res) => {

  try {

    // --------------------------------
    // Get last logged-in user
    // --------------------------------

    const lastLogin =
      await LoginLog
        .findOne({
          role: "doctor"
        })
        .sort({ createdAt: -1 });

    if (!lastLogin) {

      return res.status(404).json({

        success: false,

        message: "No Doctor Login Found"

      });

    }

    // --------------------------------
    // Find doctor
    // --------------------------------

    const doctor =
      await Doctor.findOne({

        doctorId: lastLogin.DoctorId

      }).select("-password");

    if (!doctor) {

      return res.status(404).json({

        success: false,

        message: "Doctor Not Found"

      });

    }

    res.status(200).json({

      success: true,

      doctor

    });

  } catch (error) {

    console.log(
      "Doctor Profile Error:",
      error
    );

    res.status(500).json({

      success: false,

      message: error.message

    });

  }

});

// =====================================================
// PATIENT PROFILE
// =====================================================

app.get("/patient/profile", async (req, res) => {

  try {

    const lastLogin =
      await LoginLog
        .findOne()
        .sort({ _id: -1 });

    if (!lastLogin) {

      return res.status(404).json({

        success: false,
        message: "No login found",

      });

    }

    const patient =
      await Patient.findOne({
        patientId: lastLogin.PatientId,
      }).select("-password");

    if (!patient) {

      return res.status(404).json({

        success: false,
        message: "Patient not found",

      });

    }

    res.status(200).json({

      success: true,
      patient,

    });

  } catch (error) {

    res.status(500).json({

      success: false,
      message: error.message,

    });

  }

});


// =====================================================
// SAVE SYMPTOMS
// =====================================================
// =====================================================
// CREATE DOCTOR
// =====================================================

app.post("/doctor/register", async (req, res) => {

  try {

    const {
      name,
      email,
      password,
      specialization,
      phone,
      experience,
      hospital
    } = req.body;

    const existingDoctor =
      await Doctor.findOne({ email });

    if (existingDoctor) {

      return res.status(400).json({

        success: false,

        message: "Doctor already registered"

      });

    }

    const totalDoctors =
      await Doctor.countDocuments();

    const doctorId =
      "DOC" +
      String(totalDoctors + 1).padStart(3, "0");

    const doctor = new Doctor({

      doctorId,

      name,

      email,

      password,

      specialization,

      phone,

      experience,

      hospital,

      status: "Online"

    });

    await doctor.save();

    res.status(201).json({

      success: true,

      message: "Doctor registered successfully",

      doctor

    });

  }

  catch (error) {

    res.status(500).json({

      success: false,

      message: error.message

    });

  }

});

app.post("/symptoms", async (req, res) => {

  try {

    const {
      symptoms,
      duration,
      severity,
      medication,
      notes,
    } = req.body;

    const lastLogin =
      await LoginLog
        .findOne()
        .sort({ _id: -1 });

    if (!lastLogin) {

      return res.status(404).json({

        success: false,
        message: "No Patient Logged In",

      });

    }

    const patient =
      await Patient.findOne({
        patientId: lastLogin.PatientId,
      });

    if (!patient) {

      return res.status(404).json({

        success: false,
        message: "Patient Not Found",

      });

    }

    const symptom = new Symptom({

      patientId: patient.patientId,
      patientName: patient.name,

      symptoms,
      duration,
      severity,
      medication,
      notes,

    });

    await symptom.save();

    res.status(201).json({

      success: true,
      message: "Symptoms Saved Successfully",
      symptom,

    });

  } catch (error) {

    res.status(500).json({

      success: false,
      message: error.message,

    });

  }

});


// =====================================================
// DISEASE PREDICTION
// =====================================================

app.post("/predictDisease", async (req, res) => {

  try {

    const {
      symptoms,
    } = req.body;

    const lastLogin =
      await LoginLog
        .findOne()
        .sort({ _id: -1 });

    if (!lastLogin) {

      return res.status(404).json({

        success: false,
        message: "No Login Found",

      });

    }

    const patient =
      await Patient.findOne({
        patientId: lastLogin.PatientId,
      });

    if (!patient) {

      return res.status(404).json({

        success: false,
        message: "Patient Not Found",

      });

    }

    // Python AI prediction API

    const response =
      await axios.post(
        "http://127.0.0.1:8000/predict",
        {
          symptoms,
        }
      );

    const enhancedPredictions =
      response.data.predictions.map(
        (item) => ({

          ...item,

          ...(diseaseInfo[item.disease] || {

            description:
              "Information unavailable.",

            specialist:
              "General Physician",

            severity:
              "Unknown",

            precautions: [],

          }),

        })
      );

    const prediction =
      new Prediction({

        patientId:
          patient.patientId,

        patientName:
          patient.name,

        symptoms,

        predictions:
          enhancedPredictions,

      });

    await prediction.save();

    res.json({

      success: true,

      predictions:
        enhancedPredictions,

    });

  } catch (err) {

    console.log(
      "Disease prediction error:",
      err
    );

    res.status(500).json({

      success: false,
      message: err.message,

    });

  }

});


// =====================================================
// HIGH / MEDIUM RISK DISEASES
// =====================================================

const highRiskDiseases = [

  "Malaria",
  "Dengue",
  "Typhoid",
  "Pneumonia",
  "Tuberculosis",
  "Heart attack",
  "AIDS",

];

const mediumRiskDiseases = [

  "Hypertension",
  "Diabetes",
  "Migraine",
  "GERD",
  "Bronchial Asthma",

];


// =====================================================
// RISK ASSESSMENT
// =====================================================
// =====================================================
// CREATE / CONFIRM APPOINTMENT
// =====================================================

app.post("/appointments", async (req, res) => {

  try {

    console.log("\n======================================");
    console.log("📅 APPOINTMENT REQUEST");
    console.log("======================================");

    const {
      disease,
      specialist,

      hospital,
      doctor,

      appointmentDate,
      appointmentTime,

      patientLocation,

      notes,
    } = req.body;

    const lastlogin=LoginLog.findOne().sort({ _id: -1 });
    // =================================================
    // VALIDATION
    // =================================================

    if (!lastlogin) {
      return res.status(400).json({
        success: false,
        message: "Patient ID is required.",
      });
    }
    if (!hospital || !hospital.name) {
      return res.status(400).json({
        success: false,
        message: "Please select a hospital.",
      });
    }

    if (!doctor || !doctor.name) {
      return res.status(400).json({
        success: false,
        message: "Please select a doctor.",
      });
    }

    if (!appointmentDate) {
      return res.status(400).json({
        success: false,
        message: "Please select an appointment date.",
      });
    }

    if (!appointmentTime) {
      return res.status(400).json({
        success: false,
        message: "Please select an appointment time.",
      });
    }


    // =================================================
    // CHECK DOCTOR AVAILABILITY
    // =================================================

    const existingAppointment =
      await Appointment.findOne({

        "doctor.name": doctor.name,

        appointmentDate:
          appointmentDate,

        appointmentTime:
          appointmentTime,

        status: {
          $in: [
            "Pending",
            "Confirmed",
          ],
        },

      });


    if (existingAppointment) {

      return res.status(409).json({

        success: false,

        message:
          "This doctor is already booked for the selected date and time. Please choose another time.",

      });

    }


    // =================================================
    // CREATE APPOINTMENT
    // =================================================

    const appointment = new Appointment({
        patientId: lastlogin.patientId,
        patientName: lastlogin.patientName,
        disease:
          disease ||
          "General Consultation",


        specialist:
          specialist ||
          "General Physician",
        hospital: {

          name:
            hospital.name,

          address:
            hospital.address ||
            "Address unavailable",

          latitude:
            hospital.latitude || null,

          longitude:
            hospital.longitude || null,

        },


        doctor: {

          name:
            doctor.name,

          specialization:
            doctor.specialization ||
            specialist ||
            "General Physician",

        },


        appointmentDate,

        appointmentTime,


        patientLocation: {

          latitude:
            patientLocation?.latitude ||
            null,

          longitude:
            patientLocation?.longitude ||
            null,

        },


        status:
          "Confirmed",


        notes:
          notes || "",

      });


    // =================================================
    // SAVE TO MONGODB
    // =================================================

    const savedAppointment =
      await appointment.save();


    console.log(
      "✅ APPOINTMENT CONFIRMED"
    );

    console.log(
      "Patient:",
      savedAppointment.patientName
    );

    console.log(
      "Hospital:",
      savedAppointment.hospital.name
    );

    console.log(
      "Doctor:",
      savedAppointment.doctor.name
    );

    console.log(
      "Date:",
      savedAppointment.appointmentDate
    );

    console.log(
      "Time:",
      savedAppointment.appointmentTime
    );

    console.log(
      "======================================"
    );


    // =================================================
    // SEND RESPONSE TO FRONTEND
    // =================================================

    return res.status(201).json({

      success: true,

      message:
        "Appointment confirmed successfully.",

      appointment:
        savedAppointment,

    });


  } catch (error) {

    console.error(
      "❌ APPOINTMENT ERROR:"
    );

    console.error(error);


    return res.status(500).json({

      success: false,

      message:
        "Failed to confirm appointment.",

      error:
        error.message,

    });

  }

});

// Save a patient's health assessment
app.post("/api/health-assessments", async (req, res) => {
  try {
    const {
      patientId,
      symptoms,
      predictedDisease,
      riskScore,
      riskLevel,
      recommendations,
      assessmentSource,
    } = req.body;

    if (!patientId) {
      return res.status(400).json({
        success: false,
        message: "Patient ID is required",
      });
    }

    if (
      typeof riskScore !== "number" ||
      !Number.isFinite(riskScore) ||
      riskScore < 0 ||
      riskScore > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Risk score must be a number between 0 and 100",
      });
    }

    if (
      !riskLevel ||
      !Array.isArray(symptoms || []) ||
      !Array.isArray(recommendations || [])
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid assessment data",
      });
    }

    const assessment = await HealthAssessment.create({
      patientId,
      symptoms: symptoms || [],
      predictedDisease: predictedDisease || "Not available",
      riskScore,
      riskLevel,
      recommendations: recommendations || [],
      assessmentSource:
        assessmentSource === "offline" ? "offline" : "online",
    });

    return res.status(201).json({
      success: true,
      message: "Health assessment saved successfully",
      assessment,
    });
  } catch (error) {
    console.error("Save health assessment error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to save health assessment",
    });
  }
});

// =====================================================
// RISK ASSESSMENT API - CONFIDENCE FIX
// =====================================================

app.post("/riskAssessment", async (req, res) => {
  try {
    const {
      patientId,
      severity,
      prediction: frontendPrediction,
      predictedDisease,
      disease: requestedDisease,
    } = req.body;

    // 1. Get latest patient login
    const lastLogin = await LoginLog.findOne().sort({
      createdAt: -1,
      _id: -1,
    });

    if (!lastLogin || !lastLogin.PatientId) {
      return res.status(404).json({
        success: false,
        message: "No patient login found",
      });
    }

    // 2. Find patient
    const patient = await Patient.findOne({
      patientId: patientId || lastLogin.PatientId,
    });

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found",
      });
    }

    // 3. Get latest AI prediction
    const savedPrediction = await Prediction.findOne({
      patientId: patient.patientId,
    }).sort({ createdAt: -1 });

    // 4. Extract prediction data
    const getPredictionObject = (value) => {
      if (!value) return null;

      if (typeof value === "string") {
        try {
          return getPredictionObject(JSON.parse(value));
        } catch {
          return { disease: value };
        }
      }

      if (Array.isArray(value)) {
        return getPredictionObject(value[0]);
      }

      if (typeof value !== "object") return null;

      if (Array.isArray(value.predictions)) {
        return getPredictionObject(value.predictions[0]);
      }

      if (value.result) {
        return getPredictionObject(value.result);
      }

      if (value.data) {
        return getPredictionObject(value.data);
      }

      return value;
    };

    const currentPrediction =
      getPredictionObject(frontendPrediction);

    const databasePrediction =
      getPredictionObject(savedPrediction?.predictions);

    const predictionData =
      currentPrediction || databasePrediction;

    // 5. Get disease
    const disease =
      predictedDisease ||
      requestedDisease ||
      predictionData?.disease ||
      savedPrediction?.predictions?.[0]?.disease;

    if (!disease) {
      return res.status(400).json({
        success: false,
        message: "Disease prediction not found",
      });
    }

    // 6. Get actual AI confidence
    const rawConfidence =
      predictionData?.confidence ??
      predictionData?.probability ??
      savedPrediction?.predictions?.[0]?.confidence ??
      savedPrediction?.predictions?.[0]?.probability ??
      null;

    let confidence = null;

    if (
      rawConfidence !== null &&
      rawConfidence !== undefined &&
      rawConfidence !== ""
    ) {
      const value = Number(rawConfidence);

      if (
        Number.isFinite(value) &&
        value >= 0 &&
        value <= 100
      ) {
        confidence =
          value > 0 && value <= 1
            ? value * 100
            : value;

        confidence = Math.round(confidence * 100) / 100;
      }
    }

    console.log("AI Prediction:", {
      disease,
      rawConfidence,
      confidence,
    });

    // 7. Convert severity
    const severityMap = {
      low: 3,
      mild: 3,
      moderate: 5,
      medium: 5,
      high: 8,
      severe: 9,
    };

    const numericSeverity =
      Number.isFinite(Number(severity))
        ? Number(severity)
        : severityMap[
            String(severity || "moderate").toLowerCase()
          ] || 5;

    // 8. Demonstration risk calculation
    // These rules are not medically validated.

    const highRiskDiseases = [
      "heart attack",
      "heart disease",
      "stroke",
    ];

    const mediumRiskDiseases = [
      "bronchial asthma",
      "asthma",
      "malaria",
      "dengue",
    ];

    const normalizedDisease =
      String(disease).toLowerCase().trim();

    let risk = "Low";
    let riskScore = 30;

    let recommendation = [
      "Monitor your symptoms",
      "Get adequate rest",
      "Consult a doctor if symptoms persist or worsen",
    ];

    if (
      highRiskDiseases.includes(normalizedDisease) ||
      numericSeverity >= 8
    ) {
      risk = "High";
      riskScore = 85;

      recommendation = [
        "Seek prompt medical evaluation",
        "Monitor your symptoms closely",
        "Seek emergency care for severe symptoms",
      ];
    } else if (
      mediumRiskDiseases.includes(normalizedDisease) ||
      numericSeverity >= 5
    ) {
      risk = "Medium";
      riskScore = 65;

      recommendation = [
        "Consider consulting a doctor",
        "Get adequate rest",
        "Monitor your symptoms",
      ];
    }

    // 9. Save assessment
    const assessment = new RiskAssessment({
      patientId: patient.patientId,
      patientName: patient.name,
      disease,
      confidence,
      severity: numericSeverity,
      risk,
      riskScore,
      recommendation,
    });

    await assessment.save();

    // 10. Return result
    return res.json({
      success: true,

      assessment: {
        _id: assessment._id,
        patientId: assessment.patientId,
        patientName: assessment.patientName,
        disease: assessment.disease,
        confidence: assessment.confidence,
        severity: assessment.severity,
        risk: assessment.risk,
        riskScore: assessment.riskScore,
        recommendation: assessment.recommendation,
        createdAt: assessment.createdAt,
      },
    });

  } catch (error) {
    console.error("Risk Assessment Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// =============================================
// ADMIN - GET ALL DOCTORS
// =============================================

app.get("/admin/doctors", async (req, res) => {
  try {

    const doctors = await Doctor.find();
   console.log("Retrieved Doctors:", doctors);
    return res.status(200).json({
      success: true,
      totalDoctors: doctors.length,
      doctors
    });

  } catch (error) {

    console.log("Get Doctors Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message
    });

  }
});

// =============================================
// ADMIN - DELETE DOCTOR
// =============================================

app.delete("/admin/doctors/:doctorId", async (req, res) => {
  try {

    const { doctorId } = req.params;

    const doctor = await Doctor.findOneAndDelete({
      doctorId
    });

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Doctor deleted successfully"
    });

  } catch (error) {

    console.log("Delete Doctor Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message
    });

  }
});
// Retrieve a patient's assessment history
app.get("/api/health-assessments/:patientId", async (req, res) => {
  try {
    const { patientId } = req.params;

    const assessments = await HealthAssessment.find({ patientId })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    return res.status(200).json({
      success: true,
      count: assessments.length,
      assessments,
    });
  } catch (error) {
    console.error("Get health assessment history error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve assessment history",
    });
  }
});


// =====================================================
// DISEASE INFORMATION
// =====================================================

app.get(
  "/diseaseInfo/:disease",
  (req, res) => {

    const disease =
      decodeURIComponent(
        req.params.disease
      );

    console.log(
      "Requested Disease:",
      disease
    );

    const info =
      diseaseInfo[disease];

    if (!info) {

      return res.status(404).json({

        success: false,

        message:
          "Disease information not found",

      });

    }

    res.json(info);

  }
);


// =====================================================
// DISTANCE CALCULATION
// =====================================================

function calculateDistance(
  lat1,
  lon1,
  lat2,
  lon2
) {

  const R = 6371;

  const dLat =
    (lat2 - lat1) *
    Math.PI /
    180;

  const dLon =
    (lon2 - lon1) *
    Math.PI /
    180;

  const a =
    Math.sin(dLat / 2) *
    Math.sin(dLat / 2) +

    Math.cos(
      lat1 * Math.PI / 180
    ) *

    Math.cos(
      lat2 * Math.PI / 180
    ) *

    Math.sin(dLon / 2) *
    Math.sin(dLon / 2);

  const c =
    2 *
    Math.atan2(
      Math.sqrt(a),
      Math.sqrt(1 - a)
    );

  return R * c;

}


// =====================================================
// NEARBY HOSPITALS
// =====================================================
// =====================================================
// NEARBY HOSPITALS
// =====================================================

app.get("/nearbyHospitals", async (req, res) => {

  try {

    const latitude = parseFloat(req.query.latitude);
    const longitude = parseFloat(req.query.longitude);

    console.log("======================================");
    console.log("🏥 NEARBY HOSPITAL SEARCH");
    console.log("Latitude:", latitude);
    console.log("Longitude:", longitude);

    // =================================================
    // VALIDATE GPS
    // =================================================

    if (
      Number.isNaN(latitude) ||
      Number.isNaN(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {

      return res.status(400).json({
        success: false,
        message: "Invalid latitude or longitude"
      });

    }


    // =================================================
    // SEARCH 50 KM
    // =================================================

    const radius = 50000;


    // =================================================
    // OVERPASS QUERY
    // =================================================

    const query = `
      [out:json][timeout:60];

      (
        nwr["amenity"="hospital"]
          (around:${radius},${latitude},${longitude});

        nwr["amenity"="clinic"]
          (around:${radius},${latitude},${longitude});

        nwr["amenity"="doctors"]
          (around:${radius},${latitude},${longitude});

        nwr["healthcare"="hospital"]
          (around:${radius},${latitude},${longitude});

        nwr["healthcare"="clinic"]
          (around:${radius},${latitude},${longitude});

        nwr["healthcare"="centre"]
          (around:${radius},${latitude},${longitude});

        nwr["healthcare"="doctor"]
          (around:${radius},${latitude},${longitude});
      );

      out center tags;
    `;


    // =================================================
    // OVERPASS SERVERS
    // =================================================

    const servers = [

      "https://overpass.private.coffee/api/interpreter",

      "https://maps.mail.ru/osm/tools/overpass/api/interpreter",

      "https://overpass-api.de/api/interpreter"

    ];


    let data = null;


    // =================================================
    // TRY SERVERS
    // =================================================

    for (const server of servers) {

      try {

        console.log(
          "Trying Overpass server:",
          server
        );


        const response = await fetch(
          server,
          {

            method: "POST",

            headers: {

              "Content-Type":
                "application/x-www-form-urlencoded",

              "User-Agent":
                "CareBridge/1.0 (Healthcare Appointment Application)",

              "Referer":
                "http://localhost:3000/",

              "Accept":
                "application/json"

            },

            body:
              "data=" +
              encodeURIComponent(query)

          }
        );


        console.log(
          "HTTP Status:",
          response.status
        );


        if (!response.ok) {

          console.log(
            `❌ Server rejected request: ${response.status}`
          );

          continue;

        }


        data =
          await response.json();


        console.log(
          "✅ Overpass response received"
        );


        console.log(
          "Facilities found:",
          data.elements?.length || 0
        );


        if (
          data.elements &&
          data.elements.length > 0
        ) {

          break;

        }

      }

      catch (error) {

        console.log(
          "❌ Overpass server failed:",
          server
        );

        console.log(
          error.message
        );

      }

    }


    // =================================================
    // NO RESPONSE
    // =================================================

    if (
      !data ||
      !Array.isArray(data.elements)
    ) {

      console.log(
        "❌ All Overpass servers failed."
      );


      return res.status(503).json({

        success: false,

        hospitals: [],

        message:
          "Nearby hospital service is temporarily unavailable. Please try again."

      });

    }


    // =================================================
    // CONVERT RESULTS
    // =================================================

    let hospitals = data.elements

      .map((place) => {

        const placeLat =
          place.lat ??
          place.center?.lat;

        const placeLng =
          place.lon ??
          place.center?.lon;


        // Skip places without coordinates

        if (
          placeLat == null ||
          placeLng == null
        ) {

          return null;

        }


        // =================================================
        // DISTANCE
        // =================================================

        const distance =
          calculateDistance(

            latitude,
            longitude,

            placeLat,
            placeLng

          );


        const tags =
          place.tags || {};


        // =================================================
        // NAME
        // =================================================

        const name =

          tags.name ||

          tags["name:en"] ||

          tags["official_name"] ||

          "Healthcare Facility";


        // =================================================
        // ADDRESS
        // =================================================

        const address =

          tags["addr:full"] ||

          [

            tags["addr:housenumber"],

            tags["addr:street"],

            tags["addr:city"]

          ]

            .filter(Boolean)

            .join(", ") ||

          tags["addr:city"] ||

          "Address unavailable";


        // =================================================
        // PHONE
        // =================================================

        const phone =

          tags.phone ||

          tags["contact:phone"] ||

          "";


        // =================================================
        // WEBSITE
        // =================================================

        const website =

          tags.website ||

          tags["contact:website"] ||

          "";


        // =================================================
        // TYPE
        // =================================================

        let type =
          "Healthcare Facility";


        if (

          tags.amenity === "hospital" ||

          tags.healthcare === "hospital"

        ) {

          type = "Hospital";

        }

        else if (

          tags.amenity === "clinic" ||

          tags.healthcare === "clinic"

        ) {

          type = "Clinic";

        }

        else if (

          tags.amenity === "doctors" ||

          tags.healthcare === "doctor"

        ) {

          type =
            "Doctor / Medical Centre";

        }

        else if (

          tags.healthcare === "centre"

        ) {

          type =
            "Health Centre";

        }


        return {

          id:
            `${place.type}-${place.id}`,

          name,

          type,

          address,

          phone,

          website,

          latitude:
            placeLat,

          longitude:
            placeLng,

          distance:
            Number(
              distance.toFixed(2)
            )

        };

      })

      .filter(Boolean);


    // =================================================
    // SORT NEAREST FIRST
    // =================================================

    hospitals.sort(
      (a, b) =>
        a.distance -
        b.distance
    );


    // =================================================
    // REMOVE DUPLICATES
    // =================================================

    const uniqueHospitals = [];

    const seen = new Set();


    for (
      const hospital of hospitals
    ) {

      const key =

        `${hospital.name.toLowerCase()}-${hospital.latitude.toFixed(5)}-${hospital.longitude.toFixed(5)}`;


      if (
        !seen.has(key)
      ) {

        seen.add(key);

        uniqueHospitals.push(
          hospital
        );

      }

    }


    // =================================================
    // TOP 10
    // =================================================

    hospitals =
      uniqueHospitals
        .sort(
          (a, b) =>
            a.distance -
            b.distance
        )
        .slice(0, 10);


    // =================================================
    // NO HOSPITALS
    // =================================================

    if (
      hospitals.length === 0
    ) {

      console.log(
        "⚠️ No healthcare facilities found."
      );


      return res.json({

        success: true,

        hospitals: [],

        searchedRadius: 50,

        message:
          "No mapped hospitals or healthcare facilities were found within 50 km."

      });

    }


    // =================================================
    // SUCCESS
    // =================================================

    console.log(
      `✅ Found ${hospitals.length} nearby healthcare facilities`
    );


    hospitals.forEach(
      (hospital, index) => {

        console.log(

          `${index + 1}. ${hospital.name} - ${hospital.distance} km`

        );

      }
    );


    return res.json({

      success: true,

      hospitals,

      searchedRadius: 50,

      message:
        `Found ${hospitals.length} nearby healthcare facilities.`

    });


  }

  catch (error) {

    console.error(
      "❌ Nearby hospital error:",
      error
    );


    return res.status(500).json({

      success: false,

      hospitals: [],

      message:
        "Unable to load nearby hospitals.",

      error:
        error.message

    });

  }

});

// =====================================================
// CREATE APPOINTMENT
// =====================================================

app.post(
  "/appointments",
  async (req, res) => {

    try {

      const {

        patientId,

        patientName,

        patientEmail,

        disease,

        specialist,

        hospital,

        doctor,

        appointmentDate,

        appointmentTime,

        patientLocation,

        notes,

      } = req.body;


      // Required fields

      if (

        !patientId ||

        !patientName ||

        !patientEmail ||

        !hospital?.name ||

        !appointmentDate ||

        !appointmentTime

      ) {

        return res.status(400).json({

          success: false,

          message:
            "Required appointment details are missing",

        });

      }


      const appointment =
        new Appointment({

          patientId,

          patientName,

          patientEmail,

          disease:
            disease ||
            "General Consultation",

          specialist:
            specialist ||
            "General Physician",


          hospital: {

            name:
              hospital.name,

            address:
              hospital.address ||
              "",

            latitude:
              hospital.latitude ??
              null,

            longitude:
              hospital.longitude ??
              null,

          },


          doctor: {

            name:
              doctor?.name ||
              "Available Doctor",

            specialization:
              doctor?.specialization ||
              specialist ||
              "General Physician",

          },


          appointmentDate,

          appointmentTime,


          patientLocation: {

            latitude:
              patientLocation?.latitude ??
              null,

            longitude:
              patientLocation?.longitude ??
              null,

          },


          status:
            "Pending",


          notes:
            notes || "",

        });


      const savedAppointment =
        await appointment.save();


      res.status(201).json({

        success: true,

        message:
          "Appointment booked successfully",

        appointment:
          savedAppointment,

      });


    }

    catch (error) {

      console.error(

        "Appointment booking error:",

        error

      );


      res.status(500).json({

        success: false,

        message:
          "Failed to book appointment",

        error:
          error.message,

      });

    }

  }
);


// =====================================================
// GET PATIENT APPOINTMENTS
// =====================================================

app.get(
  "/appointments/:patientId",
  async (req, res) => {

    try {

      const appointments =
        await Appointment.find({

          patientId:
            req.params.patientId,

        })
        .sort({
          createdAt: -1,
        });


      res.status(200).json({

        success: true,

        appointments,

      });


    }

    catch (error) {

      console.error(error);


      res.status(500).json({

        success: false,

        message:
          "Failed to fetch appointments",

        error:
          error.message,

      });

    }

  }
);


// =====================================================
// GET SINGLE APPOINTMENT
// =====================================================

app.get(
  "/appointment/:id",
  async (req, res) => {

    try {

      const appointment =
        await Appointment.findById(
          req.params.id
        );


      if (!appointment) {

        return res.status(404).json({

          success: false,

          message:
            "Appointment not found",

        });

      }


      res.status(200).json({

        success: true,

        appointment,

      });


    }

    catch (error) {

      res.status(500).json({

        success: false,

        message:
          "Failed to fetch appointment",

        error:
          error.message,

      });

    }

  }
);


// =====================================================
// CANCEL APPOINTMENT
// =====================================================

app.put(
  "/appointments/:id/cancel",
  async (req, res) => {

    try {

      const appointment =
        await Appointment.findByIdAndUpdate(

          req.params.id,

          {
            status:
              "Cancelled",
          },

          {
            new: true,
          }

        );


      if (!appointment) {

        return res.status(404).json({

          success: false,

          message:
            "Appointment not found",

        });

      }


      res.status(200).json({

        success: true,

        message:
          "Appointment cancelled successfully",

        appointment,

      });


    }

    catch (error) {

      console.error(error);


      res.status(500).json({

        success: false,

        message:
          "Failed to cancel appointment",

        error:
          error.message,

      });

    }

  }
);


// =====================================================
// ACCEPT APPOINTMENT
// =====================================================

app.put(
  "/appointments/:id/accept",
  async (req, res) => {

    try {

      const appointment =
        await Appointment.findByIdAndUpdate(

          req.params.id,

          {
            status:
              "Accepted",
          },

          {
            new: true,
          }

        );


      if (!appointment) {

        return res.status(404).json({

          success: false,

          message:
            "Appointment not found",

        });

      }


      res.status(200).json({

        success: true,

        message:
          "Appointment accepted successfully",

        appointment,

      });


    }

    catch (error) {

      console.error(error);


      res.status(500).json({

        success: false,

        message:
          "Failed to accept appointment",

        error:
          error.message,

      });

    }

  }
);


// =====================================================
// REJECT APPOINTMENT
// =====================================================

app.put(
  "/appointments/:id/reject",
  async (req, res) => {

    try {

      const appointment =
        await Appointment.findByIdAndUpdate(

          req.params.id,

          {
            status:
              "Rejected",
          },

          {
            new: true,
          }

        );


      if (!appointment) {

        return res.status(404).json({

          success: false,

          message:
            "Appointment not found",

        });

      }


      res.status(200).json({

        success: true,

        message:
          "Appointment rejected",

        appointment,

      });


    }

    catch (error) {

      console.error(error);


      res.status(500).json({

        success: false,

        message:
          "Failed to reject appointment",

        error:
          error.message,

      });

    }

  }
);


// =====================================================
// COMPLETE APPOINTMENT
// =====================================================

app.put(
  "/appointments/:id/complete",
  async (req, res) => {

    try {

      const appointment =
        await Appointment.findByIdAndUpdate(

          req.params.id,

          {
            status:
              "Completed",
          },

          {
            new: true,
          }

        );


      if (!appointment) {

        return res.status(404).json({

          success: false,

          message:
            "Appointment not found",

        });

      }


      res.status(200).json({

        success: true,

        message:
          "Appointment completed",

        appointment,

      });


    }

    catch (error) {

      console.error(error);


      res.status(500).json({

        success: false,

        message:
          "Failed to complete appointment",

        error:
          error.message,

      });

    }

  }
);


// =====================================================
// START SERVER
// =====================================================

const PORT = 5000;

app.listen( 
  PORT,
  () => {
    console.log(
      `✅ Server running on http://localhost:${PORT}`
    );
  })
