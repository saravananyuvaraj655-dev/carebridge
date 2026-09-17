import Head from "next/head";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";

import {
  Box,
  Button,
  Typography,
  Container,
  Stack,
  Chip,
} from "@mui/material";

import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import MedicalServicesIcon from "@mui/icons-material/MedicalServices";
import SmartToyIcon from "@mui/icons-material/SmartToy";
import HealthAndSafetyIcon from "@mui/icons-material/HealthAndSafety";
import LocationOnIcon from "@mui/icons-material/LocationOn";

export default function Home() {

  const router = useRouter();

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <>
      <Head>
        <title>CareBridge | Intelligent Healthcare</title>

        <meta
          name="description"
          content="CareBridge - Intelligent Telemedicine and Healthcare Management Platform"
        />

        <meta
          name="viewport"
          content="width=device-width, initial-scale=1"
        />
      </Head>

      {/* =====================================================
          FULL SCREEN BACKGROUND
      ===================================================== */}

      <Box
        sx={{
          minHeight: "100vh",
          width: "100%",
          position: "relative",
          overflow: "hidden",
          backgroundColor: "#06111f",
        }}
      >

        {/* BACKGROUND VIDEO */}

        <Box
          component="video"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          sx={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            zIndex: 0,
          }}
        >
          <source src="/intro.mp4" type="video/mp4" />
          Your browser does not support the video tag.
        </Box>


        {/* =====================================================
            DARK OVERLAY
        ===================================================== */}

        <Box
          sx={{
            position: "absolute",
            inset: 0,
            zIndex: 1,

            background:
              "linear-gradient(90deg, rgba(2,15,32,0.92) 0%, rgba(3,25,50,0.72) 45%, rgba(3,25,50,0.35) 100%)",

            "&::after": {
              content: '""',
              position: "absolute",
              inset: 0,

              background:
                "linear-gradient(180deg, rgba(0,0,0,0.25) 0%, rgba(2,15,32,0.45) 100%)",
            },
          }}
        />


        {/* =====================================================
            NAVBAR
        ===================================================== */}

        <Box
          sx={{
            position: "relative",
            zIndex: 3,

            height: {
              xs: 75,
              md: 90,
            },

            display: "flex",
            alignItems: "center",

            borderBottom:
              "1px solid rgba(255,255,255,0.12)",

            background:
              "rgba(3,15,30,0.25)",

            backdropFilter: "blur(10px)",
          }}
        >

          <Container maxWidth="lg">

            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >

              {/* LOGO */}

              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.5,
                  cursor: "pointer",
                }}
                onClick={() => router.push("/")}
              >

                <Box
                  sx={{
                    width: 45,
                    height: 45,
                    borderRadius: "14px",

                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",

                    background:
                      "linear-gradient(135deg,#2196f3,#00c6ff)",

                    boxShadow:
                      "0 8px 30px rgba(33,150,243,0.4)",
                  }}
                >

                  <MedicalServicesIcon
                    sx={{
                      color: "white",
                      fontSize: 27,
                    }}
                  />

                </Box>


                <Box>

                  <Typography
                    sx={{
                      color: "white",
                      fontSize: 24,
                      fontWeight: 800,
                      letterSpacing: "-0.5px",
                      lineHeight: 1,
                    }}
                  >
                    CareBridge
                  </Typography>

                  <Typography
                    sx={{
                      color: "rgba(255,255,255,0.65)",
                      fontSize: 11,
                      mt: 0.5,
                    }}
                  >
                    Intelligent Healthcare
                  </Typography>

                </Box>

              </Box>


              {/* NAVIGATION */}

              <Stack
                direction="row"
                spacing={1}
                sx={{
                  display: {
                    xs: "none",
                    md: "flex",
                  },
                }}
              >

                <Button
                  sx={{
                    color: "white",
                    textTransform: "none",
                    px: 2,
                  }}
                >
                  Home
                </Button>

                <Button
                  sx={{
                    color: "rgba(255,255,255,0.8)",
                    textTransform: "none",
                    px: 2,
                  }}
                >
                  Features
                </Button>

                <Button
                  sx={{
                    color: "rgba(255,255,255,0.8)",
                    textTransform: "none",
                    px: 2,
                  }}
                >
                  About
                </Button>

              </Stack>


              {/* LOGIN */}

              <Button
                variant="outlined"
                onClick={() => router.push("/login")}
                sx={{
                  color: "white",
                  borderColor:
                    "rgba(255,255,255,0.5)",

                  borderRadius: 3,
                  px: 3,

                  textTransform: "none",
                  fontWeight: 600,

                  "&:hover": {
                    borderColor: "white",
                    background:
                      "rgba(255,255,255,0.08)",
                  },
                }}
              >
                Login
              </Button>

            </Box>

          </Container>

        </Box>


        {/* =====================================================
            HERO CONTENT
        ===================================================== */}

        <Container
          maxWidth="lg"
          sx={{
            position: "relative",
            zIndex: 3,

            minHeight: {
              xs: "calc(100vh - 75px)",
              md: "calc(100vh - 90px)",
            },

            display: "flex",
            alignItems: "center",

            py: 8,
          }}
        >

          <Box
            sx={{
              width: {
                xs: "100%",
                md: "65%",
                lg: "60%",
              },

              opacity: mounted ? 1 : 0,

              transform:
                mounted
                  ? "translateY(0)"
                  : "translateY(30px)",

              transition:
                "all 1s ease",
            }}
          >

            {/* BADGE */}

            <Chip
              icon={
                <SmartToyIcon
                  sx={{
                    color: "#64b5f6 !important",
                  }}
                />
              }

              label="AI-Powered Healthcare Platform"

              sx={{
                mb: 3,

                height: 38,

                color: "#e3f2fd",

                background:
                  "rgba(33,150,243,0.15)",

                border:
                  "1px solid rgba(100,181,246,0.35)",

                backdropFilter:
                  "blur(10px)",

                fontWeight: 600,

                "& .MuiChip-label": {
                  px: 2,
                },
              }}
            />


            {/* MAIN HEADING */}

            <Typography
              sx={{
                color: "white",

                fontWeight: 800,

                fontSize: {
                  xs: "42px",
                  sm: "55px",
                  md: "68px",
                },

                lineHeight: 1.05,

                letterSpacing: "-2px",

                maxWidth: 750,
              }}
            >

              Healthcare
              <Box
                component="span"
                sx={{
                  display: {
                    xs: "block",
                    md: "inline",
                  },

                  color: "#42a5f5",

                  ml: {
                    xs: 0,
                    md: 2,
                  },
                }}
              >
                Connected.
              </Box>

              <br />

              Care Made
              <Box
                component="span"
                sx={{
                  display: {
                    xs: "block",
                    md: "inline",
                  },

                  ml: {
                    xs: 0,
                    md: 2,
                  },

                  background:
                    "linear-gradient(90deg,#42a5f5,#80deea)",

                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                Intelligent.
              </Box>

            </Typography>


            {/* DESCRIPTION */}

            <Typography
              sx={{
                color:
                  "rgba(255,255,255,0.78)",

                fontSize: {
                  xs: 16,
                  md: 19,
                },

                lineHeight: 1.7,

                maxWidth: 650,

                mt: 3,
              }}
            >
              CareBridge brings patients, doctors and
              intelligent healthcare technology together
              in one connected platform.
            </Typography>


            {/* FEATURES */}

            <Stack
              direction={{
                xs: "column",
                sm: "row",
              }}
              spacing={2}
              sx={{
                mt: 4,
              }}
            >

              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                }}
              >

                <HealthAndSafetyIcon
                  sx={{
                    color: "#66bb6a",
                  }}
                />

                <Typography
                  sx={{
                    color: "white",
                    fontSize: 14,
                  }}
                >
                  AI Health Analysis
                </Typography>

              </Box>


              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                }}
              >

                <SmartToyIcon
                  sx={{
                    color: "#42a5f5",
                  }}
                />

                <Typography
                  sx={{
                    color: "white",
                    fontSize: 14,
                  }}
                >
                  Smart Risk Assessment
                </Typography>

              </Box>


              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                }}
              >

                <LocationOnIcon
                  sx={{
                    color: "#ffca28",
                  }}
                />

                <Typography
                  sx={{
                    color: "white",
                    fontSize: 14,
                  }}
                >
                  Nearby Hospitals
                </Typography>

              </Box>

            </Stack>


            {/* BUTTONS */}

            <Stack
              direction={{
                xs: "column",
                sm: "row",
              }}
              spacing={2}
              sx={{
                mt: 5,
              }}
            >

              <Button
                variant="contained"
                size="large"
                endIcon={
                  <ArrowForwardIcon />
                }

                onClick={() =>
                  router.push("/login")
                }

                sx={{
                  px: 4,
                  py: 1.7,

                  borderRadius: 3,

                  textTransform: "none",

                  fontSize: 17,

                  fontWeight: 700,

                  background:
                    "linear-gradient(90deg,#1976d2,#2196f3)",

                  boxShadow:
                    "0 10px 35px rgba(33,150,243,0.35)",

                  "&:hover": {
                    background:
                      "linear-gradient(90deg,#1565c0,#1976d2)",

                    transform:
                      "translateY(-2px)",
                  },

                  transition:
                    "all 0.3s ease",
                }}
              >
                Get Started
              </Button>


              <Button
                variant="outlined"
                size="large"

                onClick={() =>
                  router.push("/signup")
                }

                sx={{
                  px: 4,
                  py: 1.7,

                  borderRadius: 3,

                  textTransform: "none",

                  fontSize: 17,

                  fontWeight: 600,

                  color: "white",

                  borderColor:
                    "rgba(255,255,255,0.45)",

                  "&:hover": {
                    borderColor: "white",
                    background:
                      "rgba(255,255,255,0.08)",
                  },
                }}
              >
                Create Account
              </Button>

            </Stack>


            {/* TRUST TEXT */}

            <Typography
              sx={{
                mt: 4,

                color:
                  "rgba(255,255,255,0.55)",

                fontSize: 13,
              }}
            >
              AI-assisted healthcare • Secure patient
              management • Doctor connectivity
            </Typography>

          </Box>

        </Container>


        {/* =====================================================
            BOTTOM GRADIENT
        ===================================================== */}

        <Box
          sx={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,

            height: 150,

            zIndex: 2,

            background:
              "linear-gradient(transparent, rgba(2,15,32,0.9))",

            pointerEvents: "none",
          }}
        />


        {/* =====================================================
            SCROLL INDICATOR
        ===================================================== */}

        <Box
          sx={{
            position: "absolute",
            bottom: 25,
            left: "50%",
            transform: "translateX(-50%)",

            zIndex: 4,

            display: {
              xs: "none",
              md: "flex",
            },

            flexDirection: "column",
            alignItems: "center",
          }}
        >

          <Typography
            sx={{
              color:
                "rgba(255,255,255,0.55)",

              fontSize: 11,

              letterSpacing: 2,

              textTransform: "uppercase",
            }}
          >
            Explore CareBridge
          </Typography>

          <Box
            sx={{
              width: 1,
              height: 30,

              mt: 1,

              background:
                "rgba(255,255,255,0.35)",
            }}
          />

        </Box>

      </Box>
    </>
  );
}