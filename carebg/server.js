const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const axios = require("axios");
const app = express();
const diseaseInfo = require("./diseaseInfo");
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

const loginlogschema=new mongoose.Schema({
  PatientId:String,
  name:String,
  email:String});
const LoginLog=mongoose.model("LoginLog",loginlogschema);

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

const Symptom = mongoose.model("Symptom", symptomSchema);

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
    default: Date.now
  }});
const RiskAssessment = mongoose.model("RiskAssessment", riskAssessmentSchema);

const predictionSchema = new mongoose.Schema({

    patientId:String,

    patientName:String,

    symptoms:[String],

    predictions:[
        {
            disease:String,
            confidence:Number
        }
    ],

    createdAt:{
        type:Date,
        default:Date.now
    }

});

const Prediction=mongoose.model(
"Prediction",
predictionSchema
);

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
      bloodGroup,  medicalHistory   } = req.body;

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

     const loginlog=new LoginLog({
      PatientId:patient.patientId,
      name:patient.name,
      email:patient.email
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
     const loginlog=new LoginLog({
      PatientId:patient.patientId,
      name:patient.name,
      email:patient.email
    });
    await loginlog.save();
   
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

// Get Last Login User

app.get("/lastlogin", async (req, res) => {
  try {

    const lastLogin = await LoginLog.findOne().sort({ _id: -1 });

    if (!lastLogin) {
      return res.status(404).json({
        success: false,
        message: "No Login Found"
      });
    }

    res.status(200).json({
      success: true,
      patient: lastLogin
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message
    });

  }
});

app.get("/patient/profile", async (req, res) => {
  try {

    // Get the last logged-in patient
    const lastLogin = await LoginLog.findOne().sort({ _id: -1 });

    if (!lastLogin) {
      return res.status(404).json({
        success: false,
        message: "No login found",
      });
    }

    // Find full patient details
    const patient = await Patient.findOne({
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

app.post("/symptoms", async (req, res) => {
  try {

    const {
      symptoms,
      duration,
      severity,
      medication,
      notes,
    } = req.body;

    // Last Logged In Patient
    const lastLogin = await LoginLog.findOne().sort({ _id: -1 });

    if (!lastLogin) {
      return res.status(404).json({
        success: false,
        message: "No Patient Logged In",
      });
    }

    // Full Patient Details
    const patient = await Patient.findOne({
      patientId: lastLogin.PatientId,
    });

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient Not Found",
      });
    }

    // Save Symptoms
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

app.post("/predictDisease",async(req,res)=>{

try{

const {symptoms}=req.body;

const lastLogin = await LoginLog.findOne().sort({ _id: -1 });

if (!lastLogin) {
  return res.status(404).json({
    success: false,
    message: "No Login Found"
  });
}

// Get Patient Details
const patient = await Patient.findOne({
  patientId: lastLogin.PatientId
});

if (!patient) {
  return res.status(404).json({
    success: false,
    message: "Patient Not Found"
  });
}

// Call Python API
const response=await axios.post(
"http://127.0.0.1:8000/predict",
{
symptoms
}
);
const enhancedPredictions =
response.data.predictions.map(item => ({
    ...item,
    ...(diseaseInfo[item.disease] || {
        description:
        "Information unavailable.",
        specialist:
        "General Physician",
        severity:
        "Unknown",
        precautions: []
    })
}));

const prediction=new Prediction({
patientId:patient.patientId,
patientName:patient.name,
symptoms,
predictions: enhancedPredictions
});

await prediction.save();

res.json({

success:true,

predictions:enhancedPredictions

});

}
catch(err){

res.status(500).json({

success:false,

message:err.message

});

}

});
const highRiskDiseases = [

  "Malaria",
  "Dengue",
  "Typhoid",
  "Pneumonia",
  "Tuberculosis",
  "Heart attack",
  "AIDS"

];

const mediumRiskDiseases = [

  "Hypertension",
  "Diabetes",
  "Migraine",
  "GERD",
  "Bronchial Asthma"

];
app.post("/riskAssessment", async (req, res) => {

  try {

    const { severity } = req.body;

    const lastLogin = await LoginLog.findOne().sort({ _id: -1 });

    if (!lastLogin) {

      return res.status(404).json({
        success: false,
        message: "No Login Found"
      });

    }

    const patient = await Patient.findOne({

      patientId: lastLogin.PatientId

    });

    const prediction = await Prediction.findOne({

      patientId: patient.patientId

    }).sort({ createdAt: -1 });

    if (!prediction) {

      return res.status(404).json({

        success: false,

        message: "Prediction not found"

      });

    }

    const disease = prediction.predictions[0].disease;

    const confidence = prediction.predictions[0].confidence;

    let risk = "Low";

    let riskScore = 30;

    let recommendation = [];

    if (

      highRiskDiseases.includes(disease) ||

      confidence >= 80 ||

      severity >= 8

    ) {

      risk = "High";

      riskScore = 90;

      recommendation = [

        "Visit a doctor immediately",

        "Book an appointment today",

        "Stay hydrated",

        "Monitor your symptoms regularly"

      ];

    }

    else if (

      mediumRiskDiseases.includes(disease) ||

      confidence >= 50 ||

      severity >= 5

    ) {

      risk = "Medium";

      riskScore = 65;

      recommendation = [

        "Consult a doctor within 24 hours",

        "Take adequate rest",

        "Drink sufficient water",

        "Follow prescribed medication"

      ];

    }

    else {

      risk = "Low";

      riskScore = 30;

      recommendation = [

        "Take rest",

        "Drink plenty of fluids",

        "Monitor symptoms",

        "Consult a doctor if symptoms worsen"

      ];

    }

    const assessment = new RiskAssessment({

      patientId: patient.patientId,

      patientName: patient.name,

      disease,

      confidence,

      severity,

      risk,

      riskScore,

      recommendation

    });

    await assessment.save();

    res.json({

      success: true,

      assessment

    });

  }

  catch (err) {

    res.status(500).json({

      success: false,

      message: err.message

    });

  }
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const axios = require("axios");
const app = express();
const diseaseInfo = require("./diseaseInfo");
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

const loginlogschema=new mongoose.Schema({
  PatientId:String,
  name:String,
  email:String});
const LoginLog=mongoose.model("LoginLog",loginlogschema);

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

const Symptom = mongoose.model("Symptom", symptomSchema);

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
    default: Date.now
  }});
const RiskAssessment = mongoose.model("RiskAssessment", riskAssessmentSchema);

const predictionSchema = new mongoose.Schema({

    patientId:String,

    patientName:String,

    symptoms:[String],

    predictions:[
        {
            disease:String,
            confidence:Number
        }
    ],

    createdAt:{
        type:Date,
        default:Date.now
    }

});

const Prediction=mongoose.model(
"Prediction",
predictionSchema
);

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
      bloodGroup,  medicalHistory   } = req.body;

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

     const loginlog=new LoginLog({
      PatientId:patient.patientId,
      name:patient.name,
      email:patient.email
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
     const loginlog=new LoginLog({
      PatientId:patient.patientId,
      name:patient.name,
      email:patient.email
    });
    await loginlog.save();
   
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

// Get Last Login User

app.get("/lastlogin", async (req, res) => {
  try {

    const lastLogin = await LoginLog.findOne().sort({ _id: -1 });

    if (!lastLogin) {
      return res.status(404).json({
        success: false,
        message: "No Login Found"
      });
    }

    res.status(200).json({
      success: true,
      patient: lastLogin
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message
    });

  }
});

app.get("/patient/profile", async (req, res) => {
  try {

    // Get the last logged-in patient
    const lastLogin = await LoginLog.findOne().sort({ _id: -1 });

    if (!lastLogin) {
      return res.status(404).json({
        success: false,
        message: "No login found",
      });
    }

    // Find full patient details
    const patient = await Patient.findOne({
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

app.post("/symptoms", async (req, res) => {
  try {

    const {
      symptoms,
      duration,
      severity,
      medication,
      notes,
    } = req.body;

    // Last Logged In Patient
    const lastLogin = await LoginLog.findOne().sort({ _id: -1 });

    if (!lastLogin) {
      return res.status(404).json({
        success: false,
        message: "No Patient Logged In",
      });
    }

    // Full Patient Details
    const patient = await Patient.findOne({
      patientId: lastLogin.PatientId,
    });

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient Not Found",
      });
    }

    // Save Symptoms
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

app.post("/predictDisease",async(req,res)=>{

try{

const {symptoms}=req.body;

const lastLogin = await LoginLog.findOne().sort({ _id: -1 });

if (!lastLogin) {
  return res.status(404).json({
    success: false,
    message: "No Login Found"
  });
}

// Get Patient Details
const patient = await Patient.findOne({
  patientId: lastLogin.PatientId
});

if (!patient) {
  return res.status(404).json({
    success: false,
    message: "Patient Not Found"
  });
}

// Call Python API
const response=await axios.post(
"http://127.0.0.1:8000/predict",
{
symptoms
}
);
const enhancedPredictions =
response.data.predictions.map(item => ({
    ...item,
    ...(diseaseInfo[item.disease] || {
        description:
        "Information unavailable.",
        specialist:
        "General Physician",
        severity:
        "Unknown",
        precautions: []
    })
}));

const prediction=new Prediction({
patientId:patient.patientId,
patientName:patient.name,
symptoms,
predictions: enhancedPredictions
});

await prediction.save();

res.json({

success:true,

predictions:enhancedPredictions

});

}
catch(err){

res.status(500).json({

success:false,

message:err.message

});

}

});
const highRiskDiseases = [

  "Malaria",
  "Dengue",
  "Typhoid",
  "Pneumonia",
  "Tuberculosis",
  "Heart attack",
  "AIDS"

];

const mediumRiskDiseases = [

  "Hypertension",
  "Diabetes",
  "Migraine",
  "GERD",
  "Bronchial Asthma"

];
app.post("/riskAssessment", async (req, res) => {

  try {

    const { severity } = req.body;

    const lastLogin = await LoginLog.findOne().sort({ _id: -1 });

    if (!lastLogin) {

      return res.status(404).json({
        success: false,
        message: "No Login Found"
      });

    }

    const patient = await Patient.findOne({

      patientId: lastLogin.PatientId

    });

    const prediction = await Prediction.findOne({

      patientId: patient.patientId

    }).sort({ createdAt: -1 });

    if (!prediction) {

      return res.status(404).json({

        success: false,

        message: "Prediction not found"

      });

    }

    const disease = prediction.predictions[0].disease;

    const confidence = prediction.predictions[0].confidence;

    let risk = "Low";

    let riskScore = 30;

    let recommendation = [];

    if (

      highRiskDiseases.includes(disease) ||

      confidence >= 80 ||

      severity >= 8

    ) {

      risk = "High";

      riskScore = 90;

      recommendation = [

        "Visit a doctor immediately",

        "Book an appointment today",

        "Stay hydrated",

        "Monitor your symptoms regularly"

      ];

    }

    else if (

      mediumRiskDiseases.includes(disease) ||

      confidence >= 50 ||

      severity >= 5

    ) {

      risk = "Medium";

      riskScore = 65;

      recommendation = [

        "Consult a doctor within 24 hours",

        "Take adequate rest",

        "Drink sufficient water",

        "Follow prescribed medication"

      ];

    }

    else {

      risk = "Low";

      riskScore = 30;

      recommendation = [

        "Take rest",

        "Drink plenty of fluids",

        "Monitor symptoms",

        "Consult a doctor if symptoms worsen"

      ];

    }

    const assessment = new RiskAssessment({

      patientId: patient.patientId,

      patientName: patient.name,

      disease,

      confidence,

      severity,

      risk,

      riskScore,

      recommendation

    });

    await assessment.save();

    res.json({

      success: true,

      assessment

    });

  }

  catch (err) {

    res.status(500).json({

      success: false,

      message: err.message

    });

  }

});
const PORT = 5000;

app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});

});
const PORT = 5000;

app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});