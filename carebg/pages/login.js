import { useState } from "react";
import axios from "axios";
import { useRouter } from "next/router";

import {
  Box,
  Paper,
  TextField,
  Typography,
  Button,
  InputAdornment,
  IconButton,
  Checkbox,
  FormControlLabel,
  Link,
  Divider,
  CircularProgress,
  Avatar,
} from "@mui/material";

import {
  Email,
  Lock,
  Visibility,
  VisibilityOff,
  LocalHospital,
  Login,
} from "@mui/icons-material";

export default function PatientLogin() {
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setLoginData({
      ...loginData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const res = await axios.post(
        "http://localhost:5000/login",
        loginData
      );

      localStorage.setItem("token", res.data.token);
      localStorage.setItem(
        "patient",
        JSON.stringify(res.data.patient)
      );
       alert(res.data.role);
  if(res.data.role === "patient") { 
      router.push("/patientdash");}
  else if(res.data.role === "doctor") {
    router.push("/doctordash");
  }else{
    router.push("/admindash");
  }
    } catch (err) {
      alert(err.response?.data?.message || "Login Failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background:
          "linear-gradient(135deg,#0f2027,#203a43,#2c5364)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        p: 3,
      }}
    >
      <Paper
        elevation={20}
        sx={{
          width: 450,
          borderRadius: 5,
          backdropFilter: "blur(15px)",
          background: "rgba(255,255,255,0.93)",
          p: 5,
        }}
      >
        <Box textAlign="center">

          <Avatar
            sx={{
              bgcolor: "#1976d2",
              width: 80,
              height: 80,
              margin: "auto",
              mb: 2,
            }}
          >
            <LocalHospital sx={{ fontSize: 45 }} />
          </Avatar>

          <Typography
            variant="h4"
            fontWeight="bold"
          >
            Welcome Back
          </Typography>

          <Typography
            color="text.secondary"
            sx={{ mt: 1, mb: 4 }}
          >
            Patient Login Portal
          </Typography>

        </Box>

        <form onSubmit={handleSubmit}>

          <TextField
            fullWidth
            label="Email Address"
            name="email"
            type="email"
            margin="normal"
            required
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
            fullWidth
            label="Password"
            name="password"
            type={showPassword ? "text" : "password"}
            margin="normal"
            required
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

          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            mt={1}
          >
            <FormControlLabel
              control={<Checkbox />}
              label="Remember Me"
            />

            <Link
              underline="hover"
              sx={{ cursor: "pointer" }}
            >
              Forgot Password?
            </Link>

          </Box>

          <Button
            fullWidth
            type="submit"
            variant="contained"
            size="large"
            startIcon={
              loading ? null : <Login />
            }
            sx={{
              mt: 3,
              py: 1.6,
              borderRadius: 3,
              fontSize: 17,
              fontWeight: "bold",
              background:
                "linear-gradient(90deg,#1565c0,#42a5f5)",
              transition: ".3s",

              "&:hover": {
                transform: "translateY(-3px)",
                boxShadow: 8,
              },
            }}
          >
            {loading ? (
              <CircularProgress
                color="inherit"
                size={24}
              />
            ) : (
              "Login"
            )}
          </Button>

          <Divider sx={{ my: 4 }}>
            OR
          </Divider>

          <Typography align="center">
            Don't have an account?
          </Typography>

          <Button
            fullWidth
            variant="outlined"
            sx={{
              mt: 2,
              borderRadius: 3,
              py: 1.3,
            }}
            onClick={() =>
              router.push("/signup")
            }
          >
            Create New Account
          </Button>

          <Typography
            align="center"
            color="text.secondary"
            sx={{ mt: 4 }}
          >
            © 2026 Smart Health Care System
          </Typography>

        </form>
      </Paper>
    </Box>
  );
}