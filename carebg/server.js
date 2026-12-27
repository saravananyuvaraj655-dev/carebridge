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

const patientSchema = new mongoose.Schema(
  {
    patientId: String,
    name: String,
    email: String,
    password: String,
    phone: Number,
    age: Number,
    gender: String,
    bloodGroup: String,
    medicalHistory: String,
  },
  {
    timestamps: true,
  }
);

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
// MEDICAL REPORT SCHEMA
// =====================================================

const medicalReportSchema = new mongoose.Schema({

  reportId: {
    type: String,
    unique: true
  },

  patientId: {
    type: String,
    required: true
  },

  patientName: {
    type: String,
    required: true
  },

  reportName: {
    type: String,
    required: true
  },

  reportType: {
    type: String,
    required: true
  },

  fileName: {
    type: String,
    required: true
  },

  filePath: {
    type: String,
    required: true
  },

  fileSize: {
    type: Number
  },

  uploadDate: {
    type: Date,
    default: Date.now
  }

}, { timestamps: true });

const MedicalReport = mongoose.model(
  "MedicalReport",
  medicalReportSchema
);

// =====================================================
// MEDICAL REPORT UPLOAD CONFIGURATION
// =====================================================

const multer = require("multer");
const path = require("path");
const fs = require("fs");

const reportDirectory = path.join(
  __dirname,
  "uploads",
  "medical-reports"
);

if (!fs.existsSync(reportDirectory)) {
  fs.mkdirSync(reportDirectory, {
    recursive: true
  });
}

const storage = multer.diskStorage({

  destination: (req, file, cb) => {
    cb(null, reportDirectory);
  },

  filename: (req, file, cb) => {

    const uniqueName =
      Date.now() +
      "-" +
      Math.round(Math.random() * 1E9) +
      path.extname(file.originalname);

    cb(null, uniqueName);

  }

});

const upload = multer({

  storage,

  limits: {
    fileSize: 5 * 1024 * 1024
  },

  fileFilter: (req, file, cb) => {

    const allowedTypes = [
      "application/pdf",
      "image/jpeg",
      "image/png"
    ];

    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only PDF, JPG and PNG files are allowed."));
    }

  }

});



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


  // =============================================
// CONSULTATION SCHEMA
// =============================================

const consultationSchema = new mongoose.Schema(
  {
    // Appointment Reference
    appointmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Appointment",
      required: true
    },

    // Patient Information
    patientId: {
      type: String,
      required: true
    },

    patientName: {
      type: String,
      required: true
    },

    // Doctor Information
    doctorId: {
      type: String,
      required: true
    },

    doctorName: {
      type: String,
      required: true
    },

    specialization: String,

    // Consultation Information
    consultationDate: {
      type: Date,
      default: Date.now
    },

    diagnosis: {
      type: String,
      default: ""
    },

    symptoms: {
      type: String,
      default: ""
    },

    consultationNotes: {
      type: String,
      default: ""
    },

    // Prescription Information
    prescription: [
      {
        medicineName: {
          type: String,
          required: true
        },

        dosage: String,

        frequency: String,

        duration: String,

        instructions: String
      }
    ],

    // Follow-up
    followUpDate: {
      type: Date,
      default: null
    },

    doctorInstructions: {
      type: String,
      default: ""
    },

    // Status
    status: {
      type: String,
      enum: [
        "Scheduled",
        "In Progress",
        "Completed",
        "Cancelled"
      ],
      default: "Scheduled"
    }
  },
  {
    timestamps: true
  }
);

const Consultation = mongoose.model(
  "Consultation",
  consultationSchema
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
// HOSPITAL CACHE SCHEMA
// =====================================================

const hospitalSchema = new mongoose.Schema(
  {
    osmId: {
      type: String,
      required: true,
      unique: true
    },

    name: {
      type: String,
      required: true
    },

    type: {
      type: String,
      default: "Hospital"
    },

    address: {
      type: String,
      default: "Address unavailable"
    },

    phone: {
      type: String,
      default: ""
    },

    website: {
      type: String,
      default: ""
    },

    latitude: {
      type: Number,
      required: true
    },

    longitude: {
      type: Number,
      required: true
    },

    location: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point"
      },

      coordinates: {
        type: [Number],
        required: true
      }
    },

    lastFetched: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

// Geospatial index
hospitalSchema.index({
  location: "2dsphere"
});

const Hospital = mongoose.model(
  "Hospital",
  hospitalSchema
);
// =====================================================
// ADMIN APPOINTMENT MANAGEMENT
// =====================================================


// -----------------------------------------------------
// GET ALL APPOINTMENTS
// -----------------------------------------------------

app.get("/admin/appointments", async (req, res) => {
  try {
    const appointments = await Appointment.find()
      .sort({ createdAt: -1 })
      .lean();

    // Collect patient IDs and emails from appointments
    const patientIds = appointments
      .map((a) => a.patientId)
      .filter(Boolean);

    const patientEmails = appointments
      .map((a) => a.patientEmail || a.email)
      .filter(Boolean);

    // Find matching patients
    const patients = await Patient.find({
      $or: [
        { patientId: { $in: patientIds } },
        {
          email: {
            $in: patientEmails.map((email) =>
              String(email).toLowerCase()
            ),
          },
        },
      ],
    })
      .select("-password")
      .lean();

    // Match patient records to appointments
    const enrichedAppointments = appointments.map((appointment) => {
      const patient = patients.find((p) => {
        if (
          appointment.patientId &&
          p.patientId === appointment.patientId
        ) {
          return true;
        }

        const appointmentEmail =
          appointment.patientEmail || appointment.email;

        return (
          appointmentEmail &&
          p.email?.toLowerCase() ===
            String(appointmentEmail).toLowerCase()
        );
      });

      return {
        ...appointment,

        patient: patient
          ? {
              patientId: patient.patientId,
              name: patient.name,
              email: patient.email,
              phone: patient.phone,
              age: patient.age,
              gender: patient.gender,
              bloodGroup: patient.bloodGroup,
            }
          : null,

        patientName:
          appointment.patientName ||
          patient?.name ||
          null,

        patientId:
          appointment.patientId ||
          patient?.patientId ||
          null,
      };
    });

    const statistics = {
      totalAppointments: appointments.length,

      pendingAppointments: appointments.filter(
        (a) => a.status === "Pending"
      ).length,

      confirmedAppointments: appointments.filter(
        (a) => a.status === "Confirmed"
      ).length,

      completedAppointments: appointments.filter(
        (a) => a.status === "Completed"
      ).length,

      cancelledAppointments: appointments.filter(
        (a) => a.status === "Cancelled"
      ).length,
    };

    return res.status(200).json({
      success: true,
      statistics,
      appointments: enrichedAppointments,
    });

  } catch (error) {
    console.error("Admin appointments error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch appointments",
    });
  }
});


// -----------------------------------------------------
// GET DOCTORS FOR ASSIGNMENT
// -----------------------------------------------------

app.get("/admin/appointments/doctors", async (req, res) => {
  try {
    const doctors = await Doctor.find({
      status: { $ne: "Inactive" },
    })
      .select("doctorId name specialization hospital status")
      .sort({ name: 1 })
      .lean();

    return res.status(200).json({
      success: true,
      doctors,
    });

  } catch (error) {
    console.error("Fetch doctors error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch doctors",
    });
  }
});


// -----------------------------------------------------
// UPDATE APPOINTMENT STATUS / DOCTOR
// -----------------------------------------------------

app.patch("/admin/appointments/:id", async (req, res) => {
  try {
    const { status, doctorId } = req.body;

    const allowedStatuses = [
      "Pending",
      "Confirmed",
      "Completed",
      "Cancelled",
    ];

    const updateData = {};

    if (status !== undefined) {
      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid appointment status",
        });
      }

      updateData.status = status;
    }

    if (doctorId !== undefined) {
      const doctor = await Doctor.findOne({ doctorId });

      if (!doctor) {
        return res.status(404).json({
          success: false,
          message: "Doctor not found",
        });
      }

      updateData.doctor = {
        doctorId: doctor.doctorId,
        name: doctor.name,
        specialization: doctor.specialization || "",
      };

      // Keep hospital field compatible with its existing schema
      const existingAppointment = await Appointment.findById(
        req.params.id
      );

      if (!existingAppointment) {
        return res.status(404).json({
          success: false,
          message: "Appointment not found",
        });
      }

      if (doctor.hospital) {
        if (
          typeof existingAppointment.hospital === "object" &&
          existingAppointment.hospital !== null
        ) {
          updateData.hospital = {
            ...existingAppointment.hospital,
            name: doctor.hospital,
          };
        } else {
          updateData.hospital = doctor.hospital;
        }
      }
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No update information provided",
      });
    }

    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { $set: updateData },
      {
        new: true,
        runValidators: true,
      }
    ).lean();

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Appointment updated successfully",
      appointment,
    });

  } catch (error) {
    console.error("Update appointment error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update appointment",
      error: error.message,
    });
  }
});
// =============================================
// PATIENT CONSULTATION HISTORY
// =============================================
// =============================================
// CREATE CONSULTATION
// =============================================

app.post("/consultations", async (req, res) => {
  try {

    const {
      appointmentId,
      diagnosis,
      symptoms,
      consultationNotes,
      prescription,
      followUpDate,
      doctorInstructions
    } = req.body;

    if (!appointmentId) {
      return res.status(400).json({
        success: false,
        message: "Appointment ID is required"
      });
    }

    const lastLogin = await LoginLog
      .findOne({ role: "doctor" })
      .sort({ createdAt: -1 });

    if (!lastLogin || !lastLogin.DoctorId) {
      return res.status(401).json({
        success: false,
        message: "Doctor login not found"
      });
    }

    const appointment = await Appointment.findOne({
      _id: appointmentId,
      "doctor.doctorId": lastLogin.DoctorId
    });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found for this doctor"
      });
    }

    if (
      ["Completed", "Cancelled"].includes(appointment.status)
    ) {
      return res.status(400).json({
        success: false,
        message: "This appointment cannot be consulted"
      });
    }

    const existingConsultation = await Consultation.findOne({
      appointmentId
    });

    if (existingConsultation) {
      return res.status(409).json({
        success: false,
        message: "Consultation already exists"
      });
    }

    const consultation = new Consultation({

      appointmentId,

      patientId: appointment.patientId,
      patientName: appointment.patientName,

      doctorId: lastLogin.DoctorId,
      doctorName: lastLogin.name,

      specialization:
        appointment.doctor.specialization,

      diagnosis: diagnosis || "",
      symptoms: symptoms || "",
      consultationNotes: consultationNotes || "",

      prescription: prescription || [],

      followUpDate: followUpDate || null,

      doctorInstructions: doctorInstructions || "",

      status: "Completed"

    });

    const savedConsultation =
      await consultation.save();

    appointment.status = "Completed";

    await appointment.save();

    return res.status(201).json({
      success: true,
      message: "Consultation completed successfully",
      consultation: savedConsultation
    });

  } catch (error) {

    console.error("Consultation Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create consultation",
      error: error.message
    });

  }
});


// =====================================================
// DOCTOR - GET PATIENT DETAILS
// =====================================================

app.get("/doctor/patient/:patientId", async (req, res) => {
  try {
    const { patientId } = req.params;
    const { appointmentId } = req.query;

    if (!patientId || !appointmentId) {
      return res.status(400).json({
        success: false,
        message: "Patient ID and Appointment ID are required"
      });
    }

    if (!mongoose.isValidObjectId(appointmentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment ID"
      });
    }

    // Get latest doctor login
    const lastLogin = await LoginLog.findOne({
      role: "doctor"
    }).sort({ createdAt: -1 });

    if (!lastLogin || !lastLogin.DoctorId) {
      return res.status(401).json({
        success: false,
        message: "Doctor login not found"
      });
    }

    // Verify appointment belongs to this doctor and patient
    const appointment = await Appointment.findOne({
      _id: appointmentId,
      patientId: patientId,
      "doctor.doctorId": lastLogin.DoctorId
    }).lean();

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found for this doctor and patient"
      });
    }

    // Retrieve actual patient information
    const patient = await Patient.findOne({
      patientId: patientId
    }).select("-password").lean();

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found"
      });
    }

    return res.status(200).json({
      success: true,

      patient: {
        patientId: patient.patientId,
        name: patient.name,
        email: patient.email,
        phone: patient.phone,
        age: patient.age,
        gender: patient.gender,
        bloodGroup: patient.bloodGroup,
        medicalHistory: patient.medicalHistory
      },

     appointment: {
  appointmentId: appointment._id,
  appointmentDate: appointment.appointmentDate,
  appointmentTime: appointment.appointmentTime,
  hospital: appointment.hospital,
  doctor: appointment.doctor,
  disease: appointment.disease,
  specialist: appointment.specialist,
  status: appointment.status
}
    });

  } catch (error) {
    console.error("Doctor Patient Details Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve patient information",
      error: error.message
    });
  }
});


app.get("/consultations/patient", async (req, res) => {
  try {

    const lastLogin = await LoginLog
      .findOne({ role: "patient" })
      .sort({ createdAt: -1 });

    if (!lastLogin || !lastLogin.PatientId) {
      return res.status(401).json({
        success: false,
        message: "Patient login not found"
      });
    }

    const consultations = await Consultation
      .find({
        patientId: lastLogin.PatientId
      })
      .sort({ consultationDate: -1 });

    return res.status(200).json({
      success: true,
      totalConsultations: consultations.length,
      consultations
    });

  } catch (error) {

    return res.status(500).json({
      success: false,
      message: error.message
    });

  }
});
// =============================================
// DOCTOR CONSULTATION LIST
// =============================================

app.get("/consultations/doctor", async (req, res) => {
  try {

    const lastLogin = await LoginLog
      .findOne({ role: "doctor" })
      .sort({ createdAt: -1 });

    if (!lastLogin || !lastLogin.DoctorId) {
      return res.status(401).json({
        success: false,
        message: "Doctor login not found"
      });
    }

    const consultations = await Consultation
      .find({
        doctorId: lastLogin.DoctorId
      })
      .sort({ consultationDate: -1 });

    return res.status(200).json({
      success: true,
      totalConsultations: consultations.length,
      consultations
    });

  } catch (error) {

    return res.status(500).json({
      success: false,
      message: error.message
    });

  }
});
// =============================================
// CONSULTATION DETAILS
// =============================================

app.get("/consultations/:id", async (req, res) => {
  try {

    const consultation = await Consultation.findById(
      req.params.id
    );

    if (!consultation) {
      return res.status(404).json({
        success: false,
        message: "Consultation not found"
      });
    }

    return res.status(200).json({
      success: true,
      consultation
    });

  } catch (error) {

    return res.status(500).json({
      success: false,
      message: error.message
    });

  }
});

// -----------------------------------------------------
// GET SINGLE APPOINTMENT
// -----------------------------------------------------

app.get("/admin/appointments/:id", async (req, res) => {
  try {
    const appointment = await Appointment.findById(
      req.params.id
    ).lean();

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    return res.status(200).json({
      success: true,
      appointment,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to fetch appointment",
    });
  }
});
// =====================================================
// HOME
// =====================================================

app.get("/", (req, res) => {
  res.send("🚀 CareBridge Backend Running...");
});

// =====================================================
// UPLOAD MEDICAL REPORT API
// =====================================================
app.post(
  "/medical-reports/upload",
  upload.single("report"),
  async (req, res) => {
    try {
      // Retrieve latest patient login
      const lastLogin = await LoginLog.findOne({
        role: "patient"
      }).sort({ createdAt: -1 });

      if (!lastLogin) {
        if (req.file) fs.unlinkSync(req.file.path);

        return res.status(401).json({
          success: false,
          message: "Patient login not found. Please login again."
        });
      }

      // Retrieve patient details from LoginLog
      const patientId = lastLogin.PatientId || lastLogin.userId;
      const patientName = lastLogin.name;

      const { reportName, reportType } = req.body;

      if (
        !patientId ||
        !patientName ||
        !reportName ||
        !reportType ||
        !req.file
      ) {
        if (req.file) fs.unlinkSync(req.file.path);

        return res.status(400).json({
          success: false,
          message: "All report details are required."
        });
      }

      // Save medical report
      const newReport = new MedicalReport({
        reportId: "REP" + Date.now(),
        patientId,
        patientName,
        reportName,
        reportType,
        fileName: req.file.originalname,
        filePath: req.file.path,
        fileSize: req.file.size
      });

      await newReport.save();

      res.status(201).json({
        success: true,
        message: "Medical report uploaded successfully",
        report: newReport
      });

    } catch (error) {
      console.error("Medical Report Upload Error:", error);

      res.status(500).json({
        success: false,
        message: "Failed to upload medical report",
        error: error.message
      });
    }
  }
);

// =====================================================
// GET PATIENT MEDICAL REPORTS API
// =====================================================

app.get("/medical-reports/patient/:patientId", async (req, res) => {

  try {

    const { patientId } = req.params;

    if (!patientId) {

      return res.status(400).json({
        success: false,
        message: "Patient ID is required."
      });

    }

    // Fetch patient reports

    const reports = await MedicalReport.find({
      patientId: patientId
    }).sort({
      uploadDate: -1
    });

    return res.status(200).json({

      success: true,

      message: "Medical reports fetched successfully.",

      totalReports: reports.length,

      reports

    });

  } catch (error) {

    console.error("Fetch Medical Reports Error:", error);

    return res.status(500).json({

      success: false,

      message: "Unable to fetch medical reports.",

      error: error.message

    });

  }

});
// =====================================================
// VIEW / DOWNLOAD MEDICAL REPORT API
// =====================================================

app.get("/medical-reports/view/:reportId", async (req, res) => {

  try {

    const { reportId } = req.params;

    const report = await MedicalReport.findOne({
      reportId
    });

    if (!report) {

      return res.status(404).json({
        success: false,
        message: "Medical report not found."
      });

    }

    const filePath = path.resolve(report.filePath);

    if (!fs.existsSync(filePath)) {

      return res.status(404).json({
        success: false,
        message: "Report file not found on server."
      });

    }

    const extension = path.extname(report.fileName).toLowerCase();

    const contentTypes = {
      ".pdf": "application/pdf",
      ".jpg": "image/jpeg",
      ".jpeg": "image/jpeg",
      ".png": "image/png"
    };

    res.setHeader(
      "Content-Type",
      contentTypes[extension] || "application/octet-stream"
    );

    res.setHeader(
      "Content-Disposition",
      `inline; filename="${path.basename(report.fileName)}"`
    );

    return res.sendFile(filePath);

  } catch (error) {

    console.error("View Medical Report Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to view medical report."
    });

  }

});
// =====================================================
// DOWNLOAD MEDICAL REPORT API
// =====================================================

app.get("/medical-reports/download/:reportId", async (req, res) => {

  try {

    const report = await MedicalReport.findOne({
      reportId: req.params.reportId
    });

    if (!report) {

      return res.status(404).json({
        success: false,
        message: "Medical report not found."
      });

    }

    const filePath = path.resolve(report.filePath);

    if (!fs.existsSync(filePath)) {

      return res.status(404).json({
        success: false,
        message: "Report file not found."
      });

    }

    return res.download(
      filePath,
      path.basename(report.fileName)
    );

  } catch (error) {

    console.error("Download Report Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to download medical report."
    });

  }

});

// =====================================================
// DELETE MEDICAL REPORT API
// =====================================================

app.delete("/medical-reports/delete/:reportId", async (req, res) => {

  try {

    const { reportId } = req.params;

    // Find report

    const report = await MedicalReport.findOne({
      reportId
    });

    if (!report) {

      return res.status(404).json({
        success: false,
        message: "Medical report not found."
      });

    }

    // Delete physical file

    const filePath = path.resolve(report.filePath);

    if (fs.existsSync(filePath)) {

      fs.unlinkSync(filePath);

    }

    // Delete MongoDB record

    await MedicalReport.deleteOne({
      reportId
    });

    return res.status(200).json({

      success: true,

      message: "Medical report deleted successfully."

    });

  } catch (error) {

    console.error("Delete Medical Report Error:", error);

    return res.status(500).json({

      success: false,

      message: "Unable to delete medical report."

    });

  }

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
      userId: patient.patientId,
      PatientId: patient.patientId,
      name: patient.name,
      role: "patient",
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

app.post("/login", async (req, res) => {
  try {

    const { email, password } = req.body;

  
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
// =====================================================
// EMERGENCY ESCALATION SCHEMA
// =====================================================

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

    // Admin case management
    status: {
      type: String,
      enum: ["Open", "Acknowledged", "Resolved"],
      default: "Open",
    },

    adminNote: {
      type: String,
      default: "",
    },

    resolvedAt: {
      type: Date,
      default: null,
    },

    createdAt: {
      type: Date,
      default: Date.now,
    },

    updatedAt: {
      type: Date,
      default: Date.now,
    },
  }
);

const EmergencyEscalation = mongoose.model( "EmergencyEscalation",emergencyEscalationSchema);

// =====================================================
// ADMIN EMERGENCY MANAGEMENT APIs
// =====================================================


// -----------------------------------------------------
// GET ALL EMERGENCY CASES + STATISTICS
// -----------------------------------------------------

app.get("/admin/emergencies", async (req, res) => {
  try {
    const {
      search,
      status,
      riskLevel,
    } = req.query;

    let filter = {};

    if (status && status !== "All") {
      if (status === "Open") {
        filter.$or = [
          { status: "Open" },
          { status: { $exists: false } },
          { status: null },
        ];
      } else {
        filter.status = status;
      }
    }

    if (riskLevel && riskLevel !== "All") {
      filter.riskLevel = riskLevel;
    }

    const emergencies = await EmergencyEscalation.find(filter)
      .sort({ createdAt: -1 })
      .lean();

    // Fetch associated patients
    const patientIds = [
      ...new Set(
        emergencies
          .map((item) => item.patientId)
          .filter(Boolean)
      ),
    ];

    const patients = await Patient.find({
      patientId: { $in: patientIds },
    })
      .select("-password")
      .lean();

    // Attach patient information
    let enrichedEmergencies = emergencies.map((item) => {
      const patient = patients.find(
        (p) => p.patientId === item.patientId
      );

      return {
        ...item,

        status: item.status || "Open",

        patient: patient
          ? {
              patientId: patient.patientId,
              name: patient.name,
              email: patient.email,
              phone: patient.phone,
              age: patient.age,
              gender: patient.gender,
              bloodGroup: patient.bloodGroup,
            }
          : null,

        patientName: patient?.name || "Unknown Patient",
        patientEmail: patient?.email || "",
        patientPhone: patient?.phone || "",
      };
    });

    // Search
    if (search) {
      const keyword = search.toLowerCase();

      enrichedEmergencies = enrichedEmergencies.filter((item) => {
        return (
          item.patientId?.toLowerCase().includes(keyword) ||
          item.patientName?.toLowerCase().includes(keyword) ||
          item.patientEmail?.toLowerCase().includes(keyword) ||
          item.riskLevel?.toLowerCase().includes(keyword)
        );
      });
    }

    // Statistics across all emergency records
    const allCases = await EmergencyEscalation.find().lean();

    const statistics = {
      totalCases: allCases.length,

      criticalCases: allCases.filter(
        (item) => item.riskLevel === "Critical"
      ).length,

      highRiskCases: allCases.filter(
        (item) => item.riskLevel === "High"
      ).length,

      openCases: allCases.filter(
        (item) => !item.status || item.status === "Open"
      ).length,

      acknowledgedCases: allCases.filter(
        (item) => item.status === "Acknowledged"
      ).length,

      resolvedCases: allCases.filter(
        (item) => item.status === "Resolved"
      ).length,
    };

    return res.status(200).json({
      success: true,
      statistics,
      totalRecords: enrichedEmergencies.length,
      emergencies: enrichedEmergencies,
    });

  } catch (error) {
    console.error("Admin Emergency API Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve emergency cases",
      error: error.message,
    });
  }
});


// -----------------------------------------------------
// GET SINGLE EMERGENCY CASE
// -----------------------------------------------------

app.get("/admin/emergencies/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid emergency ID",
      });
    }

    const emergency = await EmergencyEscalation.findById(id).lean();

    if (!emergency) {
      return res.status(404).json({
        success: false,
        message: "Emergency case not found",
      });
    }

    const patient = await Patient.findOne({
      patientId: emergency.patientId,
    })
      .select("-password")
      .lean();

    return res.status(200).json({
      success: true,

      emergency: {
        ...emergency,

        status: emergency.status || "Open",

        patient: patient
          ? {
              patientId: patient.patientId,
              name: patient.name,
              email: patient.email,
              phone: patient.phone,
              age: patient.age,
              gender: patient.gender,
              bloodGroup: patient.bloodGroup,
              medicalHistory: patient.medicalHistory,
            }
          : null,
      },
    });

  } catch (error) {
    console.error("Emergency Details Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve emergency details",
    });
  }
});


// -----------------------------------------------------
// UPDATE EMERGENCY CASE STATUS
// -----------------------------------------------------

app.patch("/admin/emergencies/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { status, adminNote } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid emergency ID",
      });
    }

    const allowedStatuses = [
      "Open",
      "Acknowledged",
      "Resolved",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid emergency status",
      });
    }

    const updateData = {
      status,
      updatedAt: new Date(),
    };

    if (adminNote !== undefined) {
      updateData.adminNote = String(adminNote).trim();
    }

    if (status === "Resolved") {
      updateData.resolvedAt = new Date();
    } else {
      updateData.resolvedAt = null;
    }

    const emergency = await EmergencyEscalation.findByIdAndUpdate(
      id,
      { $set: updateData },
      {
        new: true,
        runValidators: true,
      }
    ).lean();

    if (!emergency) {
      return res.status(404).json({
        success: false,
        message: "Emergency case not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Emergency case updated successfully",
      emergency,
    });

  } catch (error) {
    console.error("Update Emergency Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update emergency case",
      error: error.message,
    });
  }
});
// =====================================================
// ADMIN - REPORTS & ANALYTICS
// =====================================================

app.get("/admin/reports/analytics", async (req, res) => {
  try {
    const { period = "6months" } = req.query;

    const now = new Date();
    const startDate = new Date();

    if (period === "7days") {
      startDate.setDate(now.getDate() - 6);
    } else if (period === "30days") {
      startDate.setDate(now.getDate() - 29);
    } else if (period === "12months") {
      startDate.setMonth(now.getMonth() - 11);
      startDate.setDate(1);
    } else {
      startDate.setMonth(now.getMonth() - 5);
      startDate.setDate(1);
    }

    startDate.setHours(0, 0, 0, 0);

    const [
      totalPatients,
      totalDoctors,
      totalAppointments,
      totalEmergencies,
      pendingAppointments,
      confirmedAppointments,
      completedAppointments,
      cancelledAppointments,
      criticalCases,
      highRiskCases
    ] = await Promise.all([

      Patient.countDocuments(),

      Doctor.countDocuments(),

      Appointment.countDocuments(),

      EmergencyEscalation.countDocuments(),

      Appointment.countDocuments({ status: "Pending" }),

      Appointment.countDocuments({ status: "Confirmed" }),

      Appointment.countDocuments({ status: "Completed" }),

      Appointment.countDocuments({ status: "Cancelled" }),

      EmergencyEscalation.countDocuments({
        riskLevel: "Critical"
      }),

      EmergencyEscalation.countDocuments({
        riskLevel: "High"
      })

    ]);

    // -------------------------------------
    // MONTHLY APPOINTMENTS
    // -------------------------------------

    const monthlyAppointments = await Appointment.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m",
              date: "$createdAt"
            }
          },
          total: { $sum: 1 }
        }
      },
      {
        $sort: { _id: 1 }
      }
    ]);

    // -------------------------------------
    // MONTHLY PATIENT REGISTRATIONS
    // -------------------------------------

    const monthlyPatients = await Patient.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m",
              date: "$createdAt"
            }
          },
          total: { $sum: 1 }
        }
      },
      {
        $sort: { _id: 1 }
      }
    ]);

    // -------------------------------------
    // APPOINTMENT STATUS
    // -------------------------------------

    const appointmentStatus = await Appointment.aggregate([
      {
        $group: {
          _id: "$status",
          total: { $sum: 1 }
        }
      }
    ]);

    // -------------------------------------
    // EMERGENCY RISK DISTRIBUTION
    // -------------------------------------

    const emergencyDistribution =
      await EmergencyEscalation.aggregate([
        {
          $group: {
            _id: "$riskLevel",
            total: { $sum: 1 }
          }
        }
      ]);

    // -------------------------------------
    // DOCTOR PERFORMANCE
    // -------------------------------------

    const doctorPerformance = await Appointment.aggregate([
      {
        $group: {
          _id: "$doctor.doctorId",
          doctorName: { $first: "$doctor.name" },
          specialization: {
            $first: "$doctor.specialization"
          },
          totalAppointments: { $sum: 1 },
          completedAppointments: {
            $sum: {
              $cond: [
                { $eq: ["$status", "Completed"] },
                1,
                0
              ]
            }
          }
        }
      },
      {
        $sort: {
          totalAppointments: -1
        }
      },
      {
        $limit: 10
      }
    ]);

    // -------------------------------------
    // RECENT APPOINTMENTS
    // -------------------------------------

    const recentAppointments = await Appointment.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    // -------------------------------------
    // RECENT EMERGENCIES
    // -------------------------------------

    const recentEmergencies =
      await EmergencyEscalation.find()
        .sort({ createdAt: -1 })
        .limit(10)
        .lean();

    // -------------------------------------
    // RESPONSE
    // -------------------------------------

    return res.status(200).json({
      success: true,

      period,

      generatedAt: new Date(),

      statistics: {
        totalPatients,
        totalDoctors,
        totalAppointments,
        totalEmergencies,

        pendingAppointments,
        confirmedAppointments,
        completedAppointments,
        cancelledAppointments,

        criticalCases,
        highRiskCases
      },

      charts: {
        monthlyAppointments,
        monthlyPatients,
        appointmentStatus,
        emergencyDistribution,
        doctorPerformance
      },

      recentActivity: {
        recentAppointments,
        recentEmergencies
      }
    });

  } catch (error) {

    console.error("Reports Analytics Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to generate reports",
      error: error.message
    });

  }
});
// =====================================================
// NOTIFICATION SCHEMA
// =====================================================

const notificationSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: [
        "Patient Registration",
        "New Appointment",
        "Emergency Alert"
      ],
      required: true
    },

    title: {
      type: String,
      required: true
    },

    message: {
      type: String,
      required: true
    },

    referenceId: {
      type: String,
      required: true
    },

    isRead: {
      type: Boolean,
      default: false
    },

    createdAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

// Prevent duplicate notifications for the same event.
notificationSchema.index(
  { type: 1, referenceId: 1 },
  { unique: true }
);

const Notification = mongoose.model(
  "Notification",
  notificationSchema
);
// =====================================================
// ADMIN - NOTIFICATIONS
// =====================================================

// GET ALL NOTIFICATIONS
app.get("/admin/notifications", async (req, res) => {

  try {

    // ----------------------------------
    // 1. FIND RECENT PATIENT REGISTRATIONS
    // ----------------------------------

    const patients = await Patient.find()
      .sort({ createdAt: -1 })
      .limit(50)
      .select("patientId name createdAt")
      .lean();

    // ----------------------------------
    // 2. FIND RECENT APPOINTMENTS
    // ----------------------------------

    const appointments = await Appointment.find()
      .sort({ createdAt: -1 })
      .limit(50)
      .select("patientId patientName appointmentDate status createdAt")
      .lean();

    // ----------------------------------
    // 3. FIND RECENT EMERGENCIES
    // ----------------------------------

    const emergencies = await EmergencyEscalation.find()
      .sort({ createdAt: -1 })
      .limit(50)
      .select("patientId riskLevel riskScore createdAt")
      .lean();

    const notificationOperations = [];

    // ----------------------------------
    // PATIENT REGISTRATION NOTIFICATIONS
    // ----------------------------------

    patients.forEach((patient) => {

      if (!patient.createdAt) return;

      notificationOperations.push({

        updateOne: {

          filter: {
            type: "Patient Registration",
            referenceId: String(patient._id)
          },

          update: {
            $setOnInsert: {

              type: "Patient Registration",

              title: "New Patient Registration",

              message: `${patient.name} (${patient.patientId}) registered on CareBridge.`,

              referenceId: String(patient._id),

              isRead: false,

              createdAt: patient.createdAt

            }
          },

          upsert: true

        }

      });

    });

    // ----------------------------------
    // APPOINTMENT NOTIFICATIONS
    // ----------------------------------

    appointments.forEach((appointment) => {

      if (!appointment.createdAt) return;

      notificationOperations.push({

        updateOne: {

          filter: {
            type: "New Appointment",
            referenceId: String(appointment._id)
          },

          update: {
            $setOnInsert: {

              type: "New Appointment",

              title: "New Appointment Booking",

              message: `${appointment.patientName} booked an appointment for ${appointment.appointmentDate}.`,

              referenceId: String(appointment._id),

              isRead: false,

              createdAt: appointment.createdAt

            }
          },

          upsert: true

        }

      });

    });

    // ----------------------------------
    // EMERGENCY NOTIFICATIONS
    // ----------------------------------

    emergencies.forEach((emergency) => {

      if (!emergency.createdAt) return;

      notificationOperations.push({

        updateOne: {

          filter: {
            type: "Emergency Alert",
            referenceId: String(emergency._id)
          },

          update: {
            $setOnInsert: {

              type: "Emergency Alert",

              title: "Patient Emergency Escalation",

              message: `Patient ${emergency.patientId} has a ${emergency.riskLevel} risk escalation. Risk score: ${emergency.riskScore}.`,

              referenceId: String(emergency._id),

              isRead: false,

              createdAt: emergency.createdAt

            }
          },

          upsert: true

        }

      });

    });

    // ----------------------------------
    // SAVE NOTIFICATIONS
    // ----------------------------------

    if (notificationOperations.length > 0) {

      await Notification.bulkWrite(
        notificationOperations,
        { ordered: false }
      );

    }

    // ----------------------------------
    // GET NOTIFICATIONS
    // ----------------------------------

    const notifications = await Notification.find()
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    const unreadCount = await Notification.countDocuments({
      isRead: false
    });

    return res.status(200).json({

      success: true,

      unreadCount,

      totalNotifications: notifications.length,

      notifications

    });

  } catch (error) {

    console.error("Notifications Error:", error);

    return res.status(500).json({

      success: false,

      message: "Unable to retrieve notifications",

      error: error.message

    });

  }

});


// =====================================================
// MARK SINGLE NOTIFICATION AS READ
// =====================================================

app.patch(
  "/admin/notifications/:id/read",
  async (req, res) => {

    try {

      const notification = await Notification.findByIdAndUpdate(

        req.params.id,

        {
          $set: {
            isRead: true
          }
        },

        {
          new: true
        }

      );

      if (!notification) {

        return res.status(404).json({

          success: false,

          message: "Notification not found"

        });

      }

      return res.status(200).json({

        success: true,

        message: "Notification marked as read",

        notification

      });

    } catch (error) {

      return res.status(500).json({

        success: false,

        message: error.message

      });

    }

  }
);


// =====================================================
// MARK ALL NOTIFICATIONS AS READ
// =====================================================

app.patch("/admin/notifications/read-all", async (req, res) => {

  try {

    await Notification.updateMany(

      { isRead: false },

      {
        $set: {
          isRead: true
        }
      }

    );

    return res.status(200).json({

      success: true,

      message: "All notifications marked as read"

    });

  } catch (error) {

    return res.status(500).json({

      success: false,

      message: error.message

    });

  }

});


// =====================================================
// DELETE NOTIFICATION
// =====================================================

app.delete("/admin/notifications/:id", async (req, res) => {

  try {

    const notification = await Notification.findByIdAndDelete(
      req.params.id
    );

    if (!notification) {

      return res.status(404).json({

        success: false,

        message: "Notification not found"

      });

    }

    return res.status(200).json({

      success: true,

      message: "Notification deleted successfully"

    });

  } catch (error) {

    return res.status(500).json({

      success: false,

      message: error.message

    });

  }

});


// =====================================================
// ADMIN DASHBOARD OVERVIEW API
// =====================================================

app.get("/admin/dashboard/stats", async (req, res) => {
  try {
    // ----------------------------------
    // 1. BASIC STATISTICS
    // ----------------------------------

    const [
      totalPatients,
      totalDoctors,
      totalAppointments,
      pendingAppointments,
      confirmedAppointments,
      completedAppointments,
      cancelledAppointments,
      totalEmergencyCases,
      criticalCases,
      highRiskCases
    ] = await Promise.all([

      Patient.countDocuments(),

      Doctor.countDocuments(),

      Appointment.countDocuments(),

      Appointment.countDocuments({
        status: "Pending"
      }),

      Appointment.countDocuments({
        status: "Confirmed"
      }),

      Appointment.countDocuments({
        status: "Completed"
      }),

      Appointment.countDocuments({
        status: "Cancelled"
      }),

      EmergencyEscalation.countDocuments(),

      EmergencyEscalation.countDocuments({
        riskLevel: "Critical"
      }),

      EmergencyEscalation.countDocuments({
        riskLevel: "High"
      })

    ]);


    // ----------------------------------
    // 2. MONTHLY APPOINTMENT STATISTICS
    // ----------------------------------

    const sixMonthsAgo = new Date();

    sixMonthsAgo.setMonth(
      sixMonthsAgo.getMonth() - 5
    );

    sixMonthsAgo.setDate(1);

    sixMonthsAgo.setHours(0, 0, 0, 0);

    const monthlyAppointments =
      await Appointment.aggregate([

        {
          $match: {
            createdAt: {
              $gte: sixMonthsAgo
            }
          }
        },

        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m",
                date: "$createdAt"
              }
            },

            total: {
              $sum: 1
            }
          }
        },

        {
          $sort: {
            _id: 1
          }
        }

      ]);


    // ----------------------------------
    // 3. MONTHLY PATIENT REGISTRATIONS
    // ----------------------------------

    const monthlyPatients =
      await Patient.aggregate([

        {
          $match: {
            createdAt: {
              $gte: sixMonthsAgo
            }
          }
        },

        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m",
                date: "$createdAt"
              }
            },

            total: {
              $sum: 1
            }
          }
        },

        {
          $sort: {
            _id: 1
          }
        }

      ]);


    // ----------------------------------
    // 4. APPOINTMENT STATUS DISTRIBUTION
    // ----------------------------------

    const appointmentStatus =
      await Appointment.aggregate([

        {
          $group: {
            _id: "$status",

            total: {
              $sum: 1
            }
          }
        }

      ]);


    // ----------------------------------
    // 5. DOCTOR SPECIALIZATION
    // ----------------------------------

    const doctorSpecializations =
      await Doctor.aggregate([

        {
          $group: {
            _id: "$specialization",

            total: {
              $sum: 1
            }
          }
        },

        {
          $sort: {
            total: -1
          }
        }

      ]);


    // ----------------------------------
    // 6. RECENT PATIENT REGISTRATIONS
    // ----------------------------------

    const recentPatients =
      await Patient.find()
        .select("-password")
        .sort({
          createdAt: -1,
          _id: -1
        })
        .limit(5);


    // ----------------------------------
    // 7. RECENT APPOINTMENTS
    // ----------------------------------

    const recentAppointments =
      await Appointment.find()
        .sort({
          createdAt: -1
        })
        .limit(5);


    // ----------------------------------
    // 8. RECENT EMERGENCY CASES
    // ----------------------------------

    const recentEmergencies =
      await EmergencyEscalation.find()
        .sort({
          createdAt: -1
        })
        .limit(5);


    // ----------------------------------
    // 9. SEND RESPONSE
    // ----------------------------------

    return res.status(200).json({

      success: true,

      statistics: {

        totalPatients,

        totalDoctors,

        totalAppointments,

        pendingAppointments,

        confirmedAppointments,

        completedAppointments,

        cancelledAppointments,

        totalEmergencyCases,

        criticalCases,

        highRiskCases

      },

      charts: {

        monthlyAppointments,

        monthlyPatients,

        appointmentStatus,

        doctorSpecializations

      },

      recentActivity: {

        recentPatients,

        recentAppointments,

        recentEmergencies

      }

    });

  } catch (error) {

    console.error(
      "Admin Dashboard API Error:",
      error
    );

    return res.status(500).json({

      success: false,

      message: "Unable to load admin dashboard statistics",

      error: error.message

    });

  }
});

// =====================================================
// ADMIN - GET ALL PATIENTS
// =====================================================

app.get("/admin/patients", async (req, res) => {
  try {
    const patients = await Patient.find()
      .select("-password")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      totalPatients: patients.length,
      patients,
    });

  } catch (error) {
    console.error("Get Patients Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve patients",
    });
  }
});


// =====================================================
// ADMIN - UPDATE PATIENT
// =====================================================

app.put("/admin/patients/:patientId", async (req, res) => {
  try {
    const { patientId } = req.params;

    const {
      name,
      email,
      phone,
      age,
      gender,
      bloodGroup,
      medicalHistory,
    } = req.body;

    const patient = await Patient.findOne({ patientId });

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found",
      });
    }

    // Check whether another patient uses this email
    if (email) {
      const existingPatient = await Patient.findOne({
        email: email.trim().toLowerCase(),
        patientId: { $ne: patientId },
      });

      if (existingPatient) {
        return res.status(400).json({
          success: false,
          message: "Email already registered to another patient",
        });
      }
    }

    patient.name = name ?? patient.name;
    patient.email = email
      ? email.trim().toLowerCase()
      : patient.email;
    patient.phone = phone ?? patient.phone;
    patient.age = age ?? patient.age;
    patient.gender = gender ?? patient.gender;
    patient.bloodGroup = bloodGroup ?? patient.bloodGroup;
    patient.medicalHistory =
      medicalHistory ?? patient.medicalHistory;

    await patient.save();

    const updatedPatient = patient.toObject();
    delete updatedPatient.password;

    return res.status(200).json({
      success: true,
      message: "Patient updated successfully",
      patient: updatedPatient,
    });

  } catch (error) {
    console.error("Update Patient Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update patient",
    });
  }
});


// =====================================================
// ADMIN - DELETE PATIENT
// =====================================================

app.delete("/admin/patients/:patientId", async (req, res) => {
  try {
    const { patientId } = req.params;

    const patient = await Patient.findOneAndDelete({
      patientId,
    });

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Patient deleted successfully",
    });

  } catch (error) {
    console.error("Delete Patient Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete patient",
    });
  }
});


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

// =============================================
// UPDATE PATIENT PROFILE
// =============================================

app.put("/patient/profile", async (req, res) => {
  try {

    // Get the latest patient login
    const lastLogin = await LoginLog
      .findOne({ role: "patient" })
      .sort({ createdAt: -1 });

    if (!lastLogin || !lastLogin.PatientId) {
      return res.status(404).json({
        success: false,
        message: "Patient login not found"
      });
    }

    const {
      name,
      phone,
      age,
      gender,
      bloodGroup,
      medicalHistory
    } = req.body;

    // Validate input
    if (
      phone !== undefined &&
      phone !== "" &&
      !Number.isFinite(Number(phone))
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid phone number"
      });
    }

    if (
      age !== undefined &&
      age !== "" &&
      (!Number.isFinite(Number(age)) || Number(age) < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid age"
      });
    }

    // Update only permitted fields
    const updatedPatient = await Patient.findOneAndUpdate(
      { patientId: lastLogin.PatientId },
      {
        $set: {
          ...(name !== undefined && { name: name.trim() }),
          ...(phone !== undefined && {
            phone: phone === "" ? null : Number(phone)
          }),
          ...(age !== undefined && {
            age: age === "" ? null : Number(age)
          }),
          ...(gender !== undefined && { gender }),
          ...(bloodGroup !== undefined && { bloodGroup }),
          ...(medicalHistory !== undefined && { medicalHistory })
        }
      },
      {
        new: true,
        runValidators: true
      }
    ).select("-password");

    if (!updatedPatient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      patient: updatedPatient
    });

  } catch (error) {

    console.error("Profile Update Error:", error);

    res.status(500).json({
      success: false,
      message: error.message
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
// =============================================
// BOOK PATIENT APPOINTMENT
// =============================================

app.post("/appointments", async (req, res) => {
  try {

    const {
      disease,
      specialist,
      hospital,
      doctor,
      appointmentDate,
      appointmentTime,
      patientLocation,
      notes
    } = req.body;

    // GET LATEST PATIENT LOGIN
    const lastLogin = await LoginLog
      .findOne({ role: "patient" })
      .sort({ createdAt: -1 });

    if (!lastLogin || !lastLogin.PatientId) {
      return res.status(401).json({
        success: false,
        message: "Patient login not found"
      });
    }

    // VALIDATION
    if (!hospital?.name) {
      return res.status(400).json({
        success: false,
        message: "Please select a hospital"
      });
    }

    if (!doctor?.name || !doctor?.doctorId) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid doctor"
      });
    }

    if (!appointmentDate || !appointmentTime) {
      return res.status(400).json({
        success: false,
        message: "Appointment date and time are required"
      });
    }

    // CHECK DOCTOR AVAILABILITY
    const existingAppointment = await Appointment.findOne({
      "doctor.doctorId": doctor.doctorId,
      appointmentDate,
      appointmentTime,
      status: {
        $in: ["Pending", "Confirmed"]
      }
    });

    if (existingAppointment) {
      return res.status(409).json({
        success: false,
        message: "Doctor is already booked for this time"
      });
    }

    // CREATE APPOINTMENT
    const appointment = new Appointment({

      patientId: lastLogin.PatientId,

      patientName: lastLogin.name,

      disease: disease || "General Consultation",

      specialist: specialist || "General Physician",

      hospital: {
        name: hospital.name,
        address: hospital.address || "Address unavailable",
        latitude: hospital.latitude || null,
        longitude: hospital.longitude || null
      },

      doctor: {
        doctorId: doctor.doctorId,
        name: doctor.name,
        specialization:
          doctor.specialization || specialist || "General Physician"
      },

      appointmentDate,
      appointmentTime,

      patientLocation: {
        latitude: patientLocation?.latitude || null,
        longitude: patientLocation?.longitude || null
      },

      status: "Confirmed",

      notes: notes || ""

    });

    const savedAppointment = await appointment.save();

    return res.status(201).json({
      success: true,
      message: "Appointment booked successfully",
      appointment: savedAppointment
    });

  } catch (error) {

    console.error("Appointment Booking Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to book appointment",
      error: error.message
    });

  }
});

// =============================================
// GET PATIENT APPOINTMENTS
// =============================================

app.get("/appointments/patient", async (req, res) => {
  try {

    const lastLogin = await LoginLog
      .findOne({ role: "patient" })
      .sort({ createdAt: -1 });

    if (!lastLogin || !lastLogin.PatientId) {
      return res.status(401).json({
        success: false,
        message: "Patient login not found"
      });
    }

    const appointments = await Appointment
      .find({
        patientId: lastLogin.PatientId
      })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      totalAppointments: appointments.length,
      appointments
    });

  } catch (error) {

    console.error("Fetch Appointments Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve appointments"
    });

  }
});

// =============================================
// CANCEL PATIENT APPOINTMENT
// =============================================

app.patch("/appointments/:id/cancel", async (req, res) => {
  try {

    const lastLogin = await LoginLog
      .findOne({ role: "patient" })
      .sort({ createdAt: -1 });

    if (!lastLogin || !lastLogin.PatientId) {
      return res.status(401).json({
        success: false,
        message: "Patient login not found"
      });
    }

    const appointment = await Appointment.findOne({
      _id: req.params.id,
      patientId: lastLogin.PatientId
    });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found"
      });
    }

    if (
      !["Pending", "Confirmed"].includes(appointment.status)
    ) {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel an appointment with ${appointment.status} status`
      });
    }

    appointment.status = "Cancelled";

    await appointment.save();

    return res.status(200).json({
      success: true,
      message: "Appointment cancelled successfully",
      appointment
    });

  } catch (error) {

    console.error("Cancel Appointment Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to cancel appointment"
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
// =====================================================
// CAREBRIDGE RISK ASSESSMENT API
// =====================================================

app.post("/riskAssessment", async (req, res) => {
  try {
    const {
      patientId,
      symptoms = [],
      severity,
      prediction: frontendPrediction,
      predictedDisease,
      disease: requestedDisease,
    } = req.body;

    // 1. Validate symptoms
    if (!Array.isArray(symptoms)) {
      return res.status(400).json({
        success: false,
        message: "Symptoms must be an array.",
      });
    }

    // 2. Find latest patient login
    const lastLogin = await LoginLog.findOne().sort({
      createdAt: -1,
      _id: -1,
    });

    if (!lastLogin || !lastLogin.PatientId) {
      return res.status(404).json({
        success: false,
        message: "No patient login found.",
      });
    }

    // 3. Find patient
    const patient = await Patient.findOne({
      patientId: patientId || lastLogin.PatientId,
    });

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found.",
      });
    }

    // 4. Extract prediction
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

    const savedPrediction = await Prediction.findOne({
      patientId: patient.patientId,
    }).sort({ createdAt: -1 });

    const predictionData =
      getPredictionObject(frontendPrediction) ||
      getPredictionObject(savedPrediction?.predictions);

    const disease =
      predictedDisease ||
      requestedDisease ||
      predictionData?.disease ||
      "Not available";

    // 5. Extract confidence
    const rawConfidence =
      predictionData?.confidence ??
      predictionData?.probability ??
      null;

    let confidence = null;

    if (
      rawConfidence !== null &&
      rawConfidence !== undefined &&
      rawConfidence !== ""
    ) {
      const value = Number(rawConfidence);

      if (Number.isFinite(value) && value >= 0 && value <= 100) {
        confidence = value;
      }
    }

    // 6. Normalize severity
    const severityMap = {
      low: 3,
      mild: 3,
      moderate: 5,
      medium: 5,
      high: 8,
      severe: 9,
    };

    const numericSeverity =
      Number.isFinite(Number(severity)) &&
      severity !== null &&
      severity !== ""
        ? Math.min(10, Math.max(1, Number(severity)))
        : severityMap[
            String(severity || "moderate").toLowerCase()
          ] || 5;

    // 7. Normalize symptom names
    const normalizedSymptoms = symptoms
      .filter((item) => typeof item === "string")
      .map((item) =>
        item
          .toLowerCase()
          .replace(/_/g, " ")
          .trim()
      );

    // 8. Emergency warning signs
    const emergencySigns = [
      "chest pain",
      "difficulty breathing",
      "shortness of breath",
      "one sided weakness",
      "sudden weakness",
      "facial drooping",
      "slurred speech",
      "difficulty speaking",
      "loss of consciousness",
      "unconsciousness",
      "severe bleeding",
      "seizure",
    ];

    const detectedEmergencySigns = normalizedSymptoms.filter(
      (symptom) =>
        emergencySigns.some(
          (sign) =>
            symptom === sign ||
            symptom.includes(sign)
        )
    );

    // 9. Demonstration risk classification
    // NOT a clinically validated scoring system.

    let risk = "Low";
    let riskScore = 30;

    let recommendation = [
      "Monitor your symptoms.",
      "Consult a healthcare professional if symptoms persist or worsen.",
    ];

    if (detectedEmergencySigns.length > 0) {
      risk = "High";
      riskScore = 90;

      recommendation = [
        "Emergency warning signs were reported.",
        "Seek immediate emergency medical evaluation.",
        "Do not rely on AI predictions to assess an emergency.",
      ];
    } else if (numericSeverity >= 8) {
      risk = "High";
      riskScore = 80;

      recommendation = [
        "Seek prompt medical evaluation.",
        "Monitor your symptoms closely.",
        "Consult a healthcare professional.",
      ];
    } else if (numericSeverity >= 5) {
      risk = "Medium";
      riskScore = 60;

      recommendation = [
        "Consider consulting a healthcare professional.",
        "Monitor your symptoms.",
        "Seek medical advice if symptoms worsen.",
      ];
    }

    // 10. Save assessment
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

    // 11. Return response
    return res.status(200).json({
      success: true,
      message: "Risk assessment completed successfully.",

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
        emergencySigns: detectedEmergencySigns,
        createdAt: assessment.createdAt,
      },

      disclaimer:
        "This is a demonstration screening result, not a clinically validated risk assessment.",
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
// =====================================
// ADMIN - UPDATE DOCTOR
// =====================================

app.put("/admin/doctors/:doctorId", async (req, res) => {
  try {
    const { doctorId } = req.params;

    const {
      name,
      email,
      phone,
      specialization,
      qualification,
      experience,
      hospital,
      status,
      password
    } = req.body;

    // Find existing doctor
    const doctor = await Doctor.findOne({ doctorId });

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found"
      });
    }

    // Check duplicate email
    if (email && email.toLowerCase() !== doctor.email.toLowerCase()) {
      const existingDoctor = await Doctor.findOne({
        email: email.toLowerCase()
      });

      if (existingDoctor) {
        return res.status(400).json({
          success: false,
          message: "Email already registered with another doctor"
        });
      }
    }

    // Update doctor details
    doctor.name = name ?? doctor.name;
    doctor.email = email
      ? email.toLowerCase().trim()
      : doctor.email;

    doctor.phone = phone ?? doctor.phone;
    doctor.specialization = specialization ?? doctor.specialization;
    doctor.qualification = qualification ?? doctor.qualification;
    doctor.experience = experience ?? doctor.experience;
    doctor.hospital = hospital ?? doctor.hospital;
    doctor.status = status ?? doctor.status;

    // Update password only when a new password is provided
    if (password && password.trim()) {
      doctor.password = password.trim();
    }

    await doctor.save();

    const updatedDoctor = doctor.toObject();
    delete updatedDoctor.password;

    return res.status(200).json({
      success: true,
      message: "Doctor updated successfully",
      doctor: updatedDoctor
    });

  } catch (error) {
    console.error("Update Doctor Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update doctor",
      error: error.message
    });
  }
});


app.get("/doctor/appointments", async (req, res) => {
  try {
    // Fetch every appointment from MongoDB
    const appointments = await Appointment.find()
      .sort({ createdAt: -1 })
      .lean();

    // Calculate appointment statistics
    const statistics = {
      totalAppointments: appointments.length,

      pendingAppointments: appointments.filter(
        (a) => a.status === "Pending"
      ).length,

      confirmedAppointments: appointments.filter(
        (a) => a.status === "Confirmed"
      ).length,

      completedAppointments: appointments.filter(
        (a) => a.status === "Completed"
      ).length,

      cancelledAppointments: appointments.filter(
        (a) => a.status === "Cancelled"
      ).length,
    };

    return res.status(200).json({
      success: true,
      message: "All appointments fetched successfully",
      statistics,
      appointments,
    });

  } catch (error) {
    console.error("Doctor Appointments Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch appointments",
      error: error.message,
    });
  }
});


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
// NEARBY HOSPITALS API - MONGODB ONLY
// CAREBRIDGE
// =====================================================

app.get("/nearbyHospitals", async (req, res) => {

  const startTime = Date.now();

  try {

    const latitude = Number(req.query.latitude);
    const longitude = Number(req.query.longitude);

    const radius = 10000; // 10 KM

    console.log("\n========== NEARBY HOSPITAL SEARCH ==========");
    console.log("Latitude:", latitude);
    console.log("Longitude:", longitude);

    // =============================================
    // 1. VALIDATE GPS
    // =============================================

    if (
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {

      return res.status(400).json({
        success: false,
        hospitals: [],
        message: "Invalid GPS coordinates"
      });

    }

    // =============================================
    // 2. FIND NEAREST HOSPITALS FROM MONGODB
    // =============================================

    const hospitals = await Hospital.find({

      location: {

        $near: {

          $geometry: {

            type: "Point",

            coordinates: [
              longitude,
              latitude
            ]

          },

          $maxDistance: radius

        }

      }

    })
    .limit(10)
    .lean();

    console.log(
      "Hospitals found:",
      hospitals.length
    );

    // =============================================
    // 3. FORMAT RESPONSE
    // =============================================

    const formattedHospitals = hospitals.map((hospital) => {

      const distance = calculateDistance(
        latitude,
        longitude,
        hospital.latitude,
        hospital.longitude
      );

      return {

        id: hospital.osmId,

        name: hospital.name,

        type: hospital.type,

        address: hospital.address,

        phone: hospital.phone,

        website: hospital.website,

        latitude: hospital.latitude,

        longitude: hospital.longitude,

        distance: Number(distance.toFixed(2)),

        operator: hospital.operator || "",

        pincode: hospital.pincode || "",

        openingHours: hospital.openingHours || ""

      };

    });

    // =============================================
    // 4. SUCCESS RESPONSE
    // =============================================

    console.log(
      "Response time:",
      Date.now() - startTime,
      "ms"
    );

    return res.status(200).json({

      success: true,

      source: "MongoDB Coimbatore Dataset",

      hospitals: formattedHospitals,

      total: formattedHospitals.length,

      searchedRadius: 10,

      message: formattedHospitals.length > 0
        ? "Nearby healthcare facilities loaded successfully."
        : "No healthcare facilities found within 10 KM.",

      responseTime: Date.now() - startTime

    });

  } catch (error) {

    console.error(
      "Nearby Hospitals Error:",
      error
    );

    return res.status(500).json({

      success: false,

      hospitals: [],

      message: "Unable to retrieve nearby healthcare facilities.",

      error: error.message

    });

  }

});

// =====================================================
// CREATE APPOINTMENT
// =====================================================

app.post("/appointments",
  async (req, res) => {
    try {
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
      console.log(req.body);
      if (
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
