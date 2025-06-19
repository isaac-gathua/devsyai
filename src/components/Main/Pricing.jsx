import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Divider,
  useMediaQuery,
  useTheme,
  Container,
  Tabs,
  Tab,
  Avatar,
} from "@mui/material";
import { motion, AnimatePresence } from "framer-motion";
import { assets } from "../../assets/assets";

const LOGO_URL = assets.logo;

const pricingPlans = {
  personal: [
    {
      title: "Free",
      price: "$0",
      period: "/month",
      description:
        "Get started with basic image and text generation for personal projects.",
      features: [
        "Limited prompts/month",
        "Access to Image generation model(limited features)",
        "Access to standard text generation model",
        "Basic output formatting",
        "Community support",
      ],
      buttonText: "Choose Plan",
      buttonVariant: "outlined",
      highlighted: false,
    },
    {
      title: "Basic",
      price: "$10",
      period: "/month",
      description:
        "Ideal for freelancers and small teams needing enhanced image and text generation.",
      features: [
        "Unlimited prompts/month",
        "Access to Image generation model(standard features)",
        "Access to advanced text generation model",
        "Custom output formatting",
        "Email support",
        "Export to PDF/Word",
      ],
      buttonText: "Choose Plan",
      buttonVariant: "contained",
      highlighted: false,
    },
    {
      title: "Pro",
      price: "$25",
      period: "/month",
      description:
        "Perfect for businesses requiring high-volume, high-quality image and text generation.",
      features: [
        "Unlimited prompts/month",
        "Access to Image generation model(unlimited features)",
        "Access to premium text generation model",
        "Custom output formatting",
        "Priority email support",
        "Export to PDF/Word",
        "Basic fine-tuning options",
        "Analytics dashboard",
      ],
      buttonText: "Choose Plan",
      buttonVariant: "contained",
      highlighted: true,
    },
  ],
  business: [
    {
      title: "Enterprise",
      price: "Contact Sales",
      period: "",
      description:
        "Custom solutions for large-scale image and text generation needs.",
      features: [
        "Unlimited prompts",
        "Dedicated resources",
        "Custom image generation models",
        "Access to a free chatbot widget using our ai to integrate into your website",
        "Access to all text generation models",
        "Advanced fine-tuning",
        "Dedicated support",
        "Export to multiple formats",
        "Custom integrations",
        "SLA guarantees",
      ],
      buttonText: "Contact Us",
      buttonVariant: "outlined",
      highlighted: false,
    },
  ],
};

const PricingPage = () => {
  const muiTheme = useTheme();
  const isMobile = useMediaQuery(muiTheme.breakpoints.down("sm"));
  const location = useLocation();
  const [currentPlan, setCurrentPlan] = useState(null);
  const [error, setError] = useState(null);
  const [tabValue, setTabValue] = useState("personal");
  const [theme, setTheme] = useState("System");

  // Extract 'from' query parameter
  const queryParams = new URLSearchParams(location.search);
  const from = queryParams.get("from");
  const backUrl = from === "image-gen" ? "/image-gen" : "/";

  // Theme management
  const getSystemTheme = () => {
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "Dark"
      : "Light";
  };

  const applyTheme = (selectedTheme) => {
    const bodyClassList = document.body.classList;
    const actualTheme = selectedTheme === "System" ? getSystemTheme() : selectedTheme;

    if (actualTheme === "Dark") {
      bodyClassList.add("dark-theme");
      localStorage.setItem("theme", selectedTheme);
      localStorage.setItem("system-theme", "Dark");
    } else {
      bodyClassList.remove("dark-theme");
      localStorage.setItem("theme", selectedTheme);
      localStorage.setItem("system-theme", "Light");
    }
  };

  useEffect(() => {
    // Initialize theme
    const storedTheme = localStorage.getItem("theme") || "System";
    const systemTheme = getSystemTheme();

    if (!localStorage.getItem("theme")) {
      localStorage.setItem("theme", "System");
      localStorage.setItem("system-theme", systemTheme);
    }

    setTheme(storedTheme);
    applyTheme(storedTheme);

    // Listen for system theme changes
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleSystemThemeChange = (e) => {
      const newSystemTheme = e.matches ? "Dark" : "Light";
      localStorage.setItem("system-theme", newSystemTheme);
      if (theme === "System") {
        applyTheme("System");
      }
    };

    mediaQuery.addEventListener("change", handleSystemThemeChange);
    return () => mediaQuery.removeEventListener("change", handleSystemThemeChange);
  }, [theme]);

  // Fetch current plan
  useEffect(() => {
    const fetchCurrentPlan = async () => {
      try {
        const response = await fetch("https://auth.devsytech.com/check-active-plan", {
          method: "GET",
          credentials: "include",
        });
        const data = await response.json();
        if (data.success) {
          setCurrentPlan(data.plan);
        } else {
          setError(data.message);
        }
      } catch (err) {
        setError("Failed to fetch current plan");
      }
    };
    fetchCurrentPlan();
  }, []);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const cardVariants = {
    hover: {
      scale: 1.03,
      boxShadow: "var(--card-shadow)",
      transition: { duration: 0.3 },
    },
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.5 } },
    exit: { opacity: 0, y: -20, transition: { duration: 0.3 } },
  };

  const tabVariants = {
    initial: { opacity: 0, scale: 0.95 },
    animate: { opacity: 1, scale: 1, transition: { duration: 0.3 } },
  };

  return (
    <>
      <Helmet>
        <title>
          Devsy AI Pricing Plans | Flexible AI Solutions for Individuals &
          Enterprises
        </title>
        <meta
          name="description"
          content="Explore Devsy AI's flexible pricing plans tailored for individuals, freelancers, and enterprises. Choose from Free, Basic, Pro, or Enterprise options to access advanced AI-powered image and text generation tools."
        />
        <meta
          name="keywords"
          content="Devsy AI pricing, AI subscription plans, image generation, text generation, AI tools, enterprise AI solutions"
        />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href="https://ai.devsytech.com/pricing" />
      </Helmet>

     <Box
        sx={{
          backgroundColor: "var(--main-bg-color)",
          width: "100%",
          height: "100vh",
          display: "flex",
          overflowY: "auto !important",
         
        }}
      >
        <Container maxWidth="lg" sx={{ my: 2, pb: 4 }}>
          <Box sx={{ display: "flex", justifyContent: "center", mb: 3 }}>
            <Avatar
              src={LOGO_URL}
              alt="Devsy AI Logo"
              sx={{
                width: { xs: 120, md: 150 },
                height: "auto",
                borderRadius: 0,
              }}
              variant="square"
            />
          </Box>
          <Typography
            variant="h3"
            align="center"
            sx={{
              fontWeight: 700,
              mb: 4,
              color: "var(--text-primary)",
              fontSize: { xs: "2rem", md: "3rem" },
            }}
          >
            Choose Your Plan
          </Typography>
          <Box sx={{ display: "flex", justifyContent: "center", mb: 4 }}>
            <motion.div variants={tabVariants} initial="initial" animate="animate">
              <Tabs
                value={tabValue}
                onChange={handleTabChange}
                centered
                sx={{
                  "& .MuiTabs-indicator": {
                    backgroundColor: "#1976d3",
                  },
                  "& .MuiTab-root": {
                    textTransform: "none",
                    fontWeight: 600,
                    fontSize: { xs: "1rem", md: "1.1rem" },
                    color: "var(--text-secondary)",
                    px: { xs: 2, md: 4 },
                    "&.Mui-selected": {
                      color: "#1976d3",
                    },
                  },
                }}
              >
                <Tab label="Personal" value="personal" />
                <Tab label="Business" value="business" />
              </Tabs>
            </motion.div>
          </Box>
          {error && (
            <Box sx={{ textAlign: "center", mb: 3 }}>
              <Typography
                variant="body1"
                sx={{
                  color: "var(--alert-box-strong-color)",
                  bgcolor: "var(--alert-box-bg-color)",
                  p: 2,
                  borderRadius: "8px",
                  border: `1px solid var(--alert-box-border-color)`,
                }}
              >
                {error}
              </Typography>
            </Box>
          )}
          <AnimatePresence mode="wait">
            <motion.div
              key={tabValue}
              initial="initial"
              animate="animate"
              exit="exit"
              variants={{
                initial: { opacity: 0 },
                animate: { opacity: 1, transition: { duration: 0.5 } },
                exit: { opacity: 0, transition: { duration: 0.3 } },
              }}
            >
              <Grid
                container
                spacing={2}
                rowSpacing={{ xs: 3, sm: 2, md: 2 }}
                justifyContent="center"
                sx={{
                  flexWrap: "wrap",
                }}
              >
                {pricingPlans[tabValue].map((plan, index) => (
                  <Grid
                    item
                    xs={12}
                    sm={tabValue === "business" ? 12 : 6}
                    md={tabValue === "business" ? 12 : 4}
                    key={index}
                  >
                    <motion.div
                      variants={cardVariants}
                      whileHover={plan.title === currentPlan ? {} : "hover"}
                      initial="initial"
                      animate="animate"
                      style={{ height: "100%" }}
                    >
                      <Card
                        className="glassmorphic"
                        sx={{
                          height: "100%",
                          display: "flex",
                          flexDirection: "column",
                          borderRadius: "16px",
                          border: plan.highlighted
                            ? `2px solid #1976d3`
                            : `1px solid var(--popup-border-color)`,
                          background: `var(--card-bg)`,
                          backdropFilter: "blur(12px)",
                          transition: "all 0.3s ease",
                          maxWidth: isMobile ? "100%" : "320px",
                          mx: "auto",
                          "&:hover": {
                            boxShadow: plan.title === currentPlan
                              ? "var(--card-shadow)"
                              : "var(--glow)",
                          },
                        }}
                      >
                        <CardContent
                          sx={{
                            flexGrow: 1,
                            textAlign: "center",
                            p: { xs: 1.5, sm: 2, md: 2.5 },
                          }}
                        >
                          {plan.title === currentPlan && (
                            <Typography
                              variant="caption"
                              sx={{
                                display: "inline-block",
                                bgcolor: "#1976d3",
                                color: "#ffffff",
                                px: 2,
                                py: 0.5,
                                borderRadius: "12px",
                                fontWeight: 600,
                                fontSize: { xs: "0.75rem", md: "0.85rem" },
                                mb: 2,
                              }}
                            >
                              Current Plan
                            </Typography>
                          )}
                          <Typography
                            variant="h5"
                            sx={{
                              fontWeight: 700,
                              color: "var(--text-primary)",
                              mb: 1,
                              fontSize: { xs: "1.15rem", md: "1.4rem" },
                            }}
                          >
                            {plan.title}
                          </Typography>
                          <Box
                            sx={{
                              display: "flex",
                              justifyContent: "center",
                              alignItems: "baseline",
                              mb: 2,
                            }}
                          >
                            <Typography
                              variant="h4"
                              sx={{
                                fontWeight: 700,
                                color: "#1976d3",
                                fontSize: { xs: "1.8rem", md: "2.2rem" },
                              }}
                            >
                              {plan.price}
                            </Typography>
                            {plan.period && (
                              <Typography
                                variant="body1"
                                sx={{
                                  color: "var(--text-secondary)",
                                  ml: 1,
                                  fontSize: { xs: "0.8rem", md: "0.9rem" },
                                }}
                              >
                                {plan.period}
                              </Typography>
                            )}
                          </Box>
                          <Typography
                            variant="body2"
                            sx={{
                              color: "var(--text-secondary)",
                              mb: 3,
                              minHeight: { xs: "50px", md: "70px" },
                              fontSize: { xs: "0.85rem", md: "0.95rem" },
                              px: 1,
                            }}
                          >
                            {plan.description}
                          </Typography>
                          <Divider
                            sx={{
                              mb: 3,
                              bgcolor: "var(--popup-border-color)",
                              opacity: 0.5,
                            }}
                          />
                          <Box sx={{ textAlign: "left", px: 1 }}>
                            {plan.features.map((feature, idx) => (
                              <Typography
                                key={idx}
                                variant="body2"
                                sx={{
                                  color: "var(--text-primary)",
                                  mb: 1,
                                  display: "flex",
                                  alignItems: "flex-start",
                                  fontSize: { xs: "0.8rem", md: "0.9rem" },
                                  "&::before": {
                                    content: '"✔"',
                                    color: "#1976d3",
                                    mr: 1,
                                    fontSize: { xs: "0.9rem", md: "1rem" },
                                    fontWeight: "bold",
                                  },
                                }}
                              >
                                {feature}
                              </Typography>
                            ))}
                          </Box>
                        </CardContent>
                        <Box sx={{ p: { xs: 1.5, sm: 2, md: 2.5 }, pt: 0, textAlign: "center" }}>
                          <Button
                            variant={plan.buttonVariant}
                            sx={{
                              backgroundColor:
                                plan.title === currentPlan
                                  ? "#1976d3"
                                  : plan.buttonVariant === "contained"
                                  ? "#1976d3"
                                  : "transparent",
                              color:
                                plan.title === currentPlan ||
                                plan.buttonVariant === "contained"
                                  ? "#ffffff"
                                  : "#1976d3",
                              borderColor:
                                plan.buttonVariant === "outlined" &&
                                plan.title !== currentPlan
                                  ? "#1976d3"
                                  : "transparent",
                              borderRadius: "8px",
                              textTransform: "none",
                              fontWeight: 600,
                              fontSize: { xs: "0.85rem", md: "0.95rem" },
                              boxShadow:
                                plan.highlighted && plan.title !== currentPlan
                                  ? "0 0 12px rgba(25, 118, 211, 0.5)"
                                  : "none",
                              "&:hover": {
                                backgroundColor:
                                  plan.title === currentPlan
                                    ? "#1976d3"
                                    : plan.buttonVariant === "contained"
                                    ? "#1565c0"
                                    : "var(--icon-hover-bg-color)",
                                boxShadow:
                                  plan.title !== currentPlan
                                    ? "0 0 12px rgba(25, 118, 211, 0.5)"
                                    : "none",
                              },
                              opacity: plan.title === currentPlan ? 0.7 : 1,
                              width: "100%",
                              py: 1.2,
                              cursor:
                                plan.title === currentPlan
                                  ? "not-allowed"
                                  : "pointer",
                            }}
                            component="a"
                            href={
                              plan.title === "Enterprise"
                                ? "https://devsytech.com/contact-us"
                                : `/pricing/pay?plan=${plan.title}`
                            }
                            target={
                              plan.title === "Enterprise" ? "_blank" : "_self"
                            }
                            rel={
                              plan.title === "Enterprise"
                                ? "noopener noreferrer"
                                : undefined
                            }
                            disabled={plan.title === currentPlan}
                          >
                            {plan.title === currentPlan
                              ? "Current Plan"
                              : plan.buttonText}
                          </Button>
                        </Box>
                      </Card>
                    </motion.div>
                  </Grid>
                ))}
              </Grid>
            </motion.div>
          </AnimatePresence>
          <Box sx={{ mt: 4, textAlign: "center" }}>
            <Button
              variant="outlined"
              sx={{
                borderRadius: "8px",
                textTransform: "none",
                fontWeight: 600,
                fontSize: { xs: "0.85rem", md: "0.95rem" },
                color: "#1976d3",
                borderColor: "#1976d3",
                maxWidth: "200px",
                width: "100%",
                py: 1.2,
                "&:hover": {
                  backgroundColor: "var(--icon-hover-bg-color)",
                  borderColor: "#1565c0",
                },
              }}
              component="a"
              href={backUrl}
            >
              Back
            </Button>
          </Box>
          <Box sx={{ mt: 4, textAlign: "center", pb: 4 }}>
            <Typography
              variant="body2"
              sx={{
                color: "var(--text-secondary)",
                fontSize: { xs: "0.85rem", md: "0.95rem" },
              }}
            >
              ©Devsy AI - Powered by{" "}
              <a
                href="https://devsytech.com"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: "#1976d3", textDecoration: "none" }}
              >
                Devsy Tech
              </a>
            </Typography>
          </Box>
        </Container>
      </Box>
    </>
  );
};

export default PricingPage;