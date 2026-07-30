import { useState } from "react";
import axios from "axios";
import { useRouter } from "next/router";

import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  MenuItem,
  InputAdornment,
  IconButton,
  CircularProgress,
} from "@mui/material";

import {
  Person,
  Email,
  Phone,
  Lock,
  Visibility,
  VisibilityOff,
  Cake,
  Bloodtype,
  MedicalServices,
  Wc,
} from "@mui/icons-material";

export default function Signup() {
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    age: "",
    gender: "",
    bloodGroup: "",
    medicalHistory: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const res = await axios.post(
        "http://localhost:5000/register",
        formData
      );

      alert(res.data.message);

      router.push("/patientdash");
    } catch (error) {
      alert(error.response?.data?.message || "Registration Failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background:
          "linear-gradient(135deg,#2193b0 0%, #6dd5ed 50%, #ffffff 100%)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        p: 3,
      }}
    >
      <Card
        sx={{
          width: 500,
          borderRadius: 5,
          boxShadow: "0px 10px 35px rgba(0,0,0,0.25)",
        }}
      >
        <CardContent sx={{ p: 5 }}>
          <Typography
            variant="h4"
            align="center"
            fontWeight="bold"
            color="primary"
            gutterBottom
          >
            Patient Registration
          </Typography>

          <Typography
            align="center"
            color="text.secondary"
            sx={{ mb: 4 }}
          >
            Create your account to access healthcare services.
          </Typography>

          <Box
            component="form"
            onSubmit={handleSubmit}
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 2.5,
            }}
          >
            <TextField
              label="Full Name"
              name="name"
              required
              fullWidth
              value={formData.name}
              onChange={handleChange}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Person color="primary" />
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              label="Email Address"
              type="email"
              name="email"
              required
              fullWidth
              value={formData.email}
              onChange={handleChange}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Email color="primary" />
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              label="Phone Number"
              name="phone"
              required
              fullWidth
              value={formData.phone}
              onChange={handleChange}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Phone color="primary" />
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              label="Password"
              type={showPassword ? "text" : "password"}
              name="password"
              required
              fullWidth
              value={formData.password}
              onChange={handleChange}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Lock color="primary" />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() =>
                        setShowPassword(!showPassword)
                      }
                    >
                      {showPassword ? (
                        <VisibilityOff />
                      ) : (
                        <Visibility />
                      )}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              label="Age"
              type="number"
              name="age"
              required
              fullWidth
              value={formData.age}
              onChange={handleChange}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Cake color="primary" />
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              select
              label="Gender"
              name="gender"
              required
              fullWidth
              value={formData.gender}
              onChange={handleChange}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Wc color="primary" />
                  </InputAdornment>
                ),
              }}
            >
              <MenuItem value="Male">Male</MenuItem>
              <MenuItem value="Female">Female</MenuItem>
              <MenuItem value="Other">Other</MenuItem>
            </TextField>

            <TextField
              label="Blood Group"
              name="bloodGroup"
              fullWidth
              value={formData.bloodGroup}
              onChange={handleChange}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Bloodtype color="error" />
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              label="Medical History"
              name="medicalHistory"
              multiline
              rows={4}
              fullWidth
              value={formData.medicalHistory}
              onChange={handleChange}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <MedicalServices color="primary" />
                  </InputAdornment>
                ),
              }}
            />

            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={loading}
              sx={{
                mt: 2,
                py: 1.5,
                borderRadius: 3,
                fontWeight: "bold",
                fontSize: 17,
                textTransform: "none",
                background:
                  "linear-gradient(45deg,#1976d2,#42a5f5)",
                boxShadow: "0px 8px 20px rgba(25,118,210,.35)",
                "&:hover": {
                  background:
                    "linear-gradient(45deg,#1565c0,#1e88e5)",
                },
              }}
            >
              {loading ? (
                <CircularProgress size={25} color="inherit" />
              ) : (
                "Register"
              )}
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}