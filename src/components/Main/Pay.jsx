import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Box,
  Container,
  Typography,
  Alert,
  Button,
  CircularProgress,
  Avatar,
  TextField,
  InputAdornment,
  Divider,
  Tooltip,
  Modal, // Import Modal
} from "@mui/material";
import { PayPalScriptProvider, PayPalButtons } from "@paypal/react-paypal-js";
import { assets } from "../../assets/assets";

// PayPal sandbox client ID (replace with your own)
const PAYPAL_CLIENT_ID =
  "AWshuhQqKFxHbmpZ10aEDmVBi0AH7L81EQdkA9WoMjDX2_TuW98SSjdwJDuI_WUX_aBJKNOqVguTJmLl";

// Placeholder logo URL (replace with your actual logo)
const LOGO_URL = assets.logo;

// Plan details (mirroring PricingPage for consistency)
const pricingPlans = [
  {
    title: "Free",
    price: 0,
    period: "/month",
    description:
      "Get started with basic text generation for personal projects.",
    features: [
      "Limited prompts/month",
      "Access to Image generation model(limited features)",
      "Access to standard text generation model",
      "Basic output formatting",
      "Community support",
    ],
  },
  {
    title: "Basic",
    price: 10,
    period: "/month",
    description:
      "Ideal for freelancers and small teams needing enhanced text generation.",
    features: [
      "Unlimited prompts/month",
      "Access to Image generation model(standard features)",
      "Access to advanced text generation model",
      "Custom output formatting",
      "Email support",
      "Export to PDF/Word",
    ],
  },
  {
    title: "Pro",
    price: 25,
    period: "/month",
    description:
      "Perfect for businesses requiring high-volume, high-quality text generation.",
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
  },
];

const Pay = ({ user, isLoggedIn }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [paymentStatus, setPaymentStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false); // New state for modal
  const [countdown, setCountdown] = useState(10); // New state for countdown

  // Redirect to login if not logged in
  useEffect(() => {
    if (!isLoggedIn) {
      navigate("/auth/login", { state: { from: location } });
    }
  }, [isLoggedIn, navigate, location]);

  // Handle countdown for redirection
  useEffect(() => {
    let timer;
    if (showSuccessModal && countdown > 0) {
      timer = setTimeout(() => {
        setCountdown((prevCount) => prevCount - 1);
      }, 1000);
    } else if (showSuccessModal && countdown === 0) {
      navigate("/");
    }
    return () => clearTimeout(timer);
  }, [showSuccessModal, countdown, navigate]);

  // Extract plan from query parameter
  const queryParams = new URLSearchParams(location.search);
  const planTitle = queryParams.get("plan");
  const selectedPlan =
    pricingPlans.find((plan) => plan.title === planTitle) || null;

  // Calculate VAT based on selected plan's price
  const vatRate = 0.16; // 16% VAT
  const subtotal = selectedPlan ? selectedPlan.price : 0;
  const vatAmount = subtotal * vatRate;
  const totalDueToday = subtotal + vatAmount;

  // Determine if the user has an active paid plan
  // ASSUMPTION: user.activePlan holds the title of the active plan
  const userHasPaidPlan =
    user?.plan && user.plan !== "Free" && user.plan !== selectedPlan?.title;

  // Handle PayPal payment creation
  const createOrder = (data, actions) => {
    if (!selectedPlan || selectedPlan.price === 0) {
      setPaymentStatus({
        type: "info",
        message: "Free plan selected. No payment required.",
      });
      return Promise.reject("Free plan does not require payment");
    }
    if (userHasPaidPlan) {
      setPaymentStatus({
        type: "error",
        message: `You already have an active ${user.plan} plan. Please manage your subscription from your account settings.`,
      });
      return Promise.reject("User already has an active paid plan");
    }

    return actions.order.create({
      purchase_units: [
        {
          amount: {
            value: totalDueToday.toFixed(2), // Use total including VAT
            currency_code: "USD",
            breakdown: {
              item_total: {
                currency_code: "USD",
                value: subtotal.toFixed(2),
              },
              tax_total: {
                currency_code: "USD",
                value: vatAmount.toFixed(2),
              },
            },
          },
          description: `Devsy AI ${selectedPlan.title} Plan`,
          custom_id: user?.id || "unknown",
        },
      ],
    });
  };

  // Handle payment approval
  const onApprove = async (data, actions) => {
    setLoading(true);
    try {
      const order = await actions.order.capture();
      setPaymentStatus({
        type: "success",
        message: `Payment successful for ${selectedPlan.title} plan! Order ID: ${order.id}`,
      });
      // Send order details to backend with user_id
      await fetch("https://auth.devsytech.com/save_payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: order.id,
          plan: selectedPlan.title,
          userId: user?.id || "unknown",
          amount: totalDueToday.toFixed(2),
        }),
      });
      setShowSuccessModal(true); // Show the success modal
    } catch (error) {
      setPaymentStatus({
        type: "error",
        message: "Payment failed. Please try again.",
      });
      console.error("Payment Error:", error);
    } finally {
      setLoading(false);
    }
  };

  // Handle payment cancellation
  const onCancel = () => {
    setPaymentStatus({ type: "warning", message: "Payment cancelled." });
  };

  // Handle payment errors
  const onError = (err) => {
    setPaymentStatus({
      type: "error",
      message: "An error occurred during payment. Please try again.",
    });
    console.error("PayPal Error:", err);
  };

  // If not logged in, show login redirection
  if (!isLoggedIn) {
    return (
      <Box
        sx={{
          background: "linear-gradient(180deg, #f5f7fa 0%, #e4e9f0 100%)",
          minHeight: "100vh",
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          py: { xs: 4, md: 6 },
        }}
      >
        <Container maxWidth="sm">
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
          <Alert severity="warning" sx={{ mb: 2 }}>
            You must be logged in to access the payment page.
            <Button
              variant="contained"
              color="primary"
              fullWidth
              sx={{ mt: 2, borderRadius: "6px", textTransform: "none" }}
              onClick={() =>
                navigate("/auth/login", { state: { from: location } })
              }
            >
              Go to Login
            </Button>
          </Alert>
        </Container>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        background: "linear-gradient(180deg, #f5f7fa 0%, #e4e9f0 100%)",
        width: "100%",
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        py: { xs: 4, md: 6 },
        overflowY: "auto",
      }}
    >
      {/* Logo at the very top */}
      <Box sx={{ mb: { xs: 3, md: 5 }, mt: { xs: 2, md: 0 } }}>
        <Avatar
          src={LOGO_URL}
          alt="Devsy AI Logo"
          sx={{
            width: { xs: 150, md: 180 },
            height: "auto",
            borderRadius: 0,
          }}
          variant="square"
        />
      </Box>

      <Container
        maxWidth="md"
        sx={{
          flexGrow: 1,
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
          gap: { xs: 3, md: 5 },
          alignItems: "flex-start",
          mb: 4,
        }}
      >
        {/* Left Section: Subscription Details */}
        <Box
          sx={{
            flex: 1,
            minWidth: { xs: "100%", md: "45%" },
            background: "#fff",
            borderRadius: "10px",
            boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
            p: 3,
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              mb: 3,
              cursor: "pointer",
              "&:hover": {
                opacity: 0.8,
              },
            }}
            onClick={() => navigate(-1)}
          >
            <Typography
              variant="h6"
              sx={{
                fontWeight: 600,
                color: "#555",
                display: "flex",
                alignItems: "center",
              }}
            >
              <span style={{ marginRight: "8px", fontSize: "1.5rem" }}>
                ←
              </span>
              Devsy AI Subscription
            </Typography>
          </Box>

          <Typography
            variant="subtitle1"
            sx={{
              color: "#666",
              mb: 1,
            }}
          >
            Subscribe to {selectedPlan?.title} Plan
          </Typography>
          <Typography
            variant="h4"
            sx={{
              fontWeight: 700,
              mb: 3,
              display: "flex",
              alignItems: "baseline",
              color: "#1a1a1a",
            }}
          >
            US${" "}
            <span style={{ fontSize: "2.5rem", marginLeft: "5px" }}>
              {selectedPlan ? selectedPlan.price.toFixed(2) : "0.00"}
            </span>
            <Typography
              component="span"
              variant="body1"
              sx={{ ml: 1, color: "#666" }}
            >
              {selectedPlan?.period || ""}
            </Typography>
          </Typography>

          <Divider sx={{ mb: 3, borderColor: "#e0e0e0" }} />

          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              mb: 1.5,
            }}
          >
            <Typography variant="body1" sx={{ color: "#333" }}>
              {selectedPlan?.title} Plan
            </Typography>
            <Typography variant="body1" sx={{ fontWeight: 600, color: "#333" }}>
              US${subtotal.toFixed(2)}
            </Typography>
          </Box>

          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              mb: 1.5,
            }}
          >
            <Typography variant="body1" sx={{ color: "#333" }}>
              Billed monthly
            </Typography>
          </Box>

          <Divider sx={{ my: 2, borderColor: "#e0e0e0" }} />

          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              mb: 1.5,
            }}
          >
            <Typography variant="body1" sx={{ color: "#333" }}>
              Subtotal
            </Typography>
            <Typography variant="body1" sx={{ fontWeight: 600, color: "#333" }}>
              US${subtotal.toFixed(2)}
            </Typography>
          </Box>

          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              mb: 2,
            }}
          >
            <Typography variant="body1" sx={{ color: "#333" }}>
              VAT ({`${(vatRate * 100).toFixed(0)}%`})
              <span
                style={{
                  marginLeft: "4px",
                  fontSize: "0.8em",
                  color: "#999",
                }}
              >
                <Tooltip
                  title="VAT is included in the total price. VAT is calculated as per the billing information."
                  placement="top"
                >
                  ⓘ
                </Tooltip>
              </span>
            </Typography>
            <Typography variant="body1" sx={{ fontWeight: 600, color: "#333" }}>
              US${vatAmount.toFixed(2)}
            </Typography>
          </Box>

          <Divider sx={{ my: 2, borderColor: "#e0e0e0" }} />

          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              mb: 2,
            }}
          >
            <Typography
              variant="h6"
              sx={{ fontWeight: 700, color: "#1a1a1a" }}
            >
              Total due today
            </Typography>
            <Typography
              variant="h6"
              sx={{ fontWeight: 700, color: "#1a1a1a" }}
            >
              US${totalDueToday.toFixed(2)}
            </Typography>
          </Box>
        </Box>

        {/* Right Section: Contact Information & Payment Method */}
        <Box
          sx={{
            flex: 1,
            minWidth: { xs: "100%", md: "50%" },
            background: "#fff",
            borderRadius: "10px",
            boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
            p: 3,
          }}
        >
          {/* Handle cases where no plan is selected */}
          {!selectedPlan && (
            <Alert severity="error" sx={{ mb: 2 }}>
              No plan selected. Please choose a plan from the pricing page.
            </Alert>
          )}

          <Typography
            variant="h6"
            sx={{ fontWeight: 600, mb: 2, color: "#1a1a1a" }}
          >
            Payment information
          </Typography>
          <TextField
            fullWidth
            label="Email"
            variant="outlined"
            size="small"
            defaultValue={user?.email || "your.email@example.com"}
            InputProps={{
              readOnly: true,
              endAdornment: (
                <InputAdornment position="end">
                  {/* Icon can be added here if needed */}
                </InputAdornment>
              ),
            }}
            sx={{ mb: 3 }}
          />

          {/* Conditional rendering based on active plan */}
          {userHasPaidPlan ? (
            <Alert severity="info" sx={{ mb: 2 }}>
              You currently have an active{" "}
              <strong>{user.plan}</strong> plan.
              <br />
              Please manage your subscription from your{" "}
              <Button
                variant="text"
                size="small"
                onClick={() => navigate("/#settings/subscription")} // Adjust this path to your account management page
                sx={{ textTransform: "none", ml: 0.5 }}
              >
                account settings
              </Button>
              .
            </Alert>
          ) : selectedPlan && selectedPlan.price === 0 ? (
            <Button
              variant="contained"
              color="primary"
              fullWidth
              sx={{ borderRadius: "6px", textTransform: "none", mb: 2 }}
              onClick={() => {
                setPaymentStatus({
                  type: "success",
                  message: "Free plan activated!",
                });
                setShowSuccessModal(true); // Show modal even for free plan activation
              }}
            >
              Activate Free Plan
            </Button>
          ) : selectedPlan && selectedPlan.price > 0 ? (
            <PayPalScriptProvider
              options={{
                "client-id": PAYPAL_CLIENT_ID,
                currency: "USD",
              }}
            >
              <PayPalButtons
                createOrder={createOrder}
                onApprove={onApprove}
                onCancel={onCancel}
                onError={onError}
                disabled={loading}
              />
            </PayPalScriptProvider>
          ) : (
            <Typography
              variant="body2"
              color="textSecondary"
              sx={{ mb: 2, textAlign: "center" }}
            >
              Please select a paid plan to proceed with payment.
            </Typography>
          )}

          {paymentStatus && (
            <Alert severity={paymentStatus.type} sx={{ mt: 2, mb: 2 }}>
              {paymentStatus.message}
            </Alert>
          )}
          {loading && (
            <Box
              sx={{ display: "flex", justifyContent: "center", mt: 2, mb: 2 }}
            >
              <CircularProgress size={24} />
            </Box>
          )}

          <Button
            variant="outlined"
            color="primary"
            fullWidth
            sx={{
              borderRadius: "6px",
              textTransform: "none",
              fontWeight: 500,
              fontSize: "0.85rem",
              mt: 2,
            }}
            onClick={() => navigate("/pricing")}
          >
            Back to Pricing
          </Button>
        </Box>
      </Container>

      {/* Success Modal */}
      <Modal
        open={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
        aria-labelledby="success-modal-title"
        aria-describedby="success-modal-description"
      >
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: { xs: "90%", sm: 400 },
            bgcolor: "background.paper",
            borderRadius: "10px",
            boxShadow: 24,
            p: 4,
            textAlign: "center",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 2,
          }}
        >
          <img
            src={assets.logo} // Assuming assets.logo is a suitable image for success
            alt="Success"
            style={{ width: "80px", height: "80px", marginBottom: "16px" }}
          />
          <Typography id="success-modal-title" variant="h5" component="h2" gutterBottom>
            Thank You for Your Purchase!
          </Typography>
          <Typography id="success-modal-description" sx={{ mt: 2, mb: 3 }}>
            Your{" "}
            <strong>
              {selectedPlan?.title || user?.plan || "Free"}
            </strong>{" "}
            plan is now active.
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Redirecting to home page in {countdown} seconds...
          </Typography>
          <CircularProgress variant="determinate" value={(countdown / 10) * 100} size={50} sx={{ my: 2 }} />
          <Button
            variant="contained"
            color="primary"
            onClick={() => navigate("/")}
            sx={{ mt: 2, borderRadius: "6px", textTransform: "none" }}
          >
            Go to Home
          </Button>
        </Box>
      </Modal>

      {/* Footer */}
      <Box sx={{ mt: 4, textAlign: "center", pb: 4 }}>
        <Typography
          variant="body2"
          sx={{
            color: "var(--text-secondary)",
            fontSize: { xs: "0.85rem", md: "0.95rem" },
          }}
        >
          ©2025 Devsy AI - Powered by{" "}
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
    </Box>
  );
};

export default Pay;