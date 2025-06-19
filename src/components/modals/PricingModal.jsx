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
  Dialog,
  DialogContent,
} from "@mui/material";
import { motion, AnimatePresence } from "framer-motion";
import { assets } from "../../assets/assets";
import { IoClose } from "react-icons/io5";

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

const PricingModal = ({ isOpen, onClose }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const location = useLocation();
  const [currentPlan, setCurrentPlan] = useState(null);
  const [error, setError] = useState(null);
  const [tabValue, setTabValue] = useState("personal");

  // State to control the modal's open/close state internally
  const [modalOpen, setModalOpen] = useState(isOpen);

  // Extract 'from' query parameter
  const queryParams = new URLSearchParams(location.search);
  const from = queryParams.get("from");
  const backUrl = from === "image-gen" ? "/image-gen" : "/";

  // Effect to handle URL hash and prop changes
  useEffect(() => {
    // Check if the URL hash contains '#pricing'
    if (location.hash === "#pricing") {
      setModalOpen(true);
    } else {
      // If no #pricing hash, defer to the isOpen prop
      setModalOpen(isOpen);
    }
  }, [location.hash, isOpen]); // Re-run when hash or isOpen prop changes

  // Update modalOpen when isOpen prop changes (useful if parent controls it)
  useEffect(() => {
    setModalOpen(isOpen);
  }, [isOpen]);

  // Fetch current plan
  useEffect(() => {
    const fetchCurrentPlan = async () => {
      try {
        const response = await fetch(
          "https://auth.devsytech.com/check-active-plan",
          {
            method: "GET",
            credentials: "include",
          }
        );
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
    if (modalOpen) { // Fetch plan only when the modal is open
      fetchCurrentPlan();
    }
  }, [modalOpen]); // Depend on internal modalOpen state

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  // Internal onClose handler that calls the prop-provided onClose
  const handleClose = () => {
    setModalOpen(false);
    if (onClose) {
      onClose(); // Call parent's onClose handler
    }
    // Optionally, remove the hash from the URL when closing the modal
    if (window.location.hash === "#pricing") {
        window.history.pushState("", document.title, window.location.pathname + window.location.search);
    }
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
      <Dialog
        open={modalOpen} // Use the internal modalOpen state
        onClose={handleClose} // Use the internal handleClose
        fullScreen
        sx={{
          "& .MuiDialog-paper": {
            background: "var(--main-bg-color)",
            borderRadius: 0,
            height: "100vh",
            overflowY: "auto",
            "&::-webkit-scrollbar": {
              width: "8px",
            },
            "&::-webkit-scrollbar-track": {
              background: "var(--main-scrollbar-track-bg)",
            },
            "&::-webkit-scrollbar-thumb": {
              background: "var(--main-scrollbar-thumb-bg)",
              borderRadius: "4px",
            },
            "&::-webkit-scrollbar-thumb:hover": {
              background: "var(--main-scrollbar-thumb-hover-bg)",
            },
          },
        }}
      >
        <DialogContent sx={{ p: { xs: 1, md: 3 } }}>
          <Box sx={{ display: "flex", justifyContent: "flex-end", mb: 2 }}>
            <Button
              onClick={handleClose}
              sx={{
                color: "var(--text-primary)",
                minWidth: "auto",
                p: 1,
                "&:hover": {
                  backgroundColor: "var(--icon-hover-bg-color)",
                  color: "var(--icon-hover-bg-svg-color)",
                },
              }}
            >
              <IoClose size={28} />
            </Button>
          </Box>
          <Container maxWidth="lg" sx={{ my: 2 }}>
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
          </Container>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default PricingModal;