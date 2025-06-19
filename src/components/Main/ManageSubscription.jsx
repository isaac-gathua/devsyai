import React, { useState, useEffect } from "react";
import {
  AppBar,
  Toolbar,
  Box,
  Grid,
  Typography,
  IconButton,
  Avatar,
  Card,
  CardContent,
  Button,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  CircularProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Drawer,
  List,
  ListItem,
  Divider,
} from "@mui/material";
import { FaSignOutAlt, FaBars, FaArrowLeft } from "react-icons/fa";
import {
  IoPersonCircle,
  IoSettingsOutline,
  IoSunnyOutline,
  IoMoonOutline,
} from "react-icons/io5";
import { MdEmail } from "react-icons/md";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { assets } from "../../assets/assets.js";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const ManageSubscription = ({ user }) => {
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "System");
  const [billingHistory, setBillingHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [openCancelModal, setOpenCancelModal] = useState(false);
  const [openPlanChangeModal, setOpenPlanChangeModal] = useState(false);
  const [planChangeMessage, setPlanChange] = useState("");
  const [cancelMessage, setCancel] = useState("");
  const [targetPlan, setTargetPlan] = useState("");
  const [anchorEl, setAnchorEl] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const navigate = useNavigate();

  const getSystemTheme = () => {
    return window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "Dark"
      : "Light";
  };

  const applyTheme = (selectedTheme) => {
    const bodyClassList = document.body.classList;
    const actualTheme =
      selectedTheme === "System" ? getSystemTheme() : selectedTheme;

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
    const storedTheme = localStorage.getItem("theme") || "System";
    const systemTheme = getSystemTheme();

    if (!localStorage.getItem("theme")) {
      localStorage.setItem("theme", "System");
      localStorage.setItem("system-theme", systemTheme);
    }

    setTheme(storedTheme);
    applyTheme(storedTheme);

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleSystemThemeChange = (e) => {
      const newSystemTheme = e.matches ? "Dark" : "Light";
      localStorage.setItem("system-theme", newSystemTheme);
      if (theme === "System") {
        applyTheme("System");
      }
    };

    mediaQuery.addEventListener("change", handleSystemThemeChange);
    return () =>
      mediaQuery.removeEventListener("change", handleSystemThemeChange);
  }, [theme]);

  useEffect(() => {
    const fetchBillingHistory = async () => {
      try {
        const billingResponse = await axios.get(
          "https://auth.devsytech.com/subscription?action=get_billing_history",
          { withCredentials: true }
        );
        setBillingHistory(billingResponse.data.billing_history);
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to load billing history."
        );
      } finally {
        setLoading(false);
      }
    };
    fetchBillingHistory();
  }, []);

  const handleOpenPlanChangeModal = async (newPlan) => {
    try {
      const response = await axios.get(
        "https://auth.devsytech.com/subscription?action=check_plan_change",
        { withCredentials: true }
      );
      setPlanChange(response.data.message);
      setTargetPlan(newPlan);
      setOpenPlanChangeModal(true);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to check plan change.");
    }
  };

  const handlePlanChange = async () => {
    try {
      const response = await axios.post(
        "https://auth.devsytech.com/subscription?action=change_plan",
        { plan: targetPlan },
        { withCredentials: true }
      );
      setSuccess(response.data.message);
      setOpenPlanChangeModal(false);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to change plan.");
    }
  };

  const handleOpenCancelModal = async () => {
    try {
      const response = await axios.get(
        "https://auth.devsytech.com/subscription?action=check_cancellation",
        { withCredentials: true }
      );
      setCancel(response.data.message);
      setOpenCancelModal(true);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to check cancellation.");
    }
  };

  const handleCancel = async () => {
    try {
      const response = await axios.post(
        "https://auth.devsytech.com/subscription?action=cancel_subscription",
        {},
        { withCredentials: true }
      );
      setSuccess(response.data.message);
      setOpenCancelModal(false);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to cancel subscription.");
    }
  };

  const handleDownloadInvoice = (invoiceId, plan, amount, currency, date) => {
    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();

      // --- Hardcode Light Theme Colors for PDF Generation ---
      const brandColor = "#007bff"; // Your brand's main color (e.g., blue)

      const accentColor = brandColor;
      const textPrimary = "#333333"; // Dark gray for primary text
      const pageBackground = "#ffffff"; // White page background
      const tableHeaderBg = "#f0f0f0"; // Light gray for table headers
      const alternateRowColor = "#f9f9f9"; // Very light gray for alternate rows
      // --- End Hardcoded Colors ---

      // 1. Page Background (always white for light theme)
      doc.setFillColor(pageBackground);
      doc.rect(0, 0, pageWidth, pageHeight, "F");

      const originalLogoWidth = 300; // pixels
      const originalLogoHeight = 100; // pixels

      const desiredWidth = 45; // PDF units (e.g., mm)
      const calculatedHeight =
        (originalLogoHeight / originalLogoWidth) * desiredWidth; // 15 units

      // 2. Header: Logo and Company Details
      try {
       doc.addImage(assets.logo_print, 'PNG', 20, 10, desiredWidth, calculatedHeight);
      } catch (imgError) {
        console.warn("Failed to load logo, using text fallback:", imgError);
        doc.setFontSize(20);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(textPrimary);
        doc.text("Devsy AI", 20, 30);
      }

      // Invoice Title - Made more prominent
      doc.setFontSize(24);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(accentColor);
      doc.text("Invoice", pageWidth - 20, 25, { align: "right" });

      // Company Details
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(textPrimary);
      doc.text("Devsy Tech", pageWidth - 20, 35, { align: "right" });
      doc.text("Email: support@devsytech.com", pageWidth - 20, 45, {
        align: "right",
      });
      doc.text("Website: https://devsytech.com", pageWidth - 20, 50, {
        align: "right",
      });

      // Header-Content Separator
      doc.setDrawColor(accentColor);
      doc.setLineWidth(0.5);
      doc.line(20, 60, pageWidth - 20, 60);

      // 3. User Details
      doc.setFontSize(12);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(textPrimary);
      doc.text("Billed To:", 20, 75);

      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.text(user.name, 20, 83);
      doc.text(user.email, 20, 89);

      // 4. Invoice Details Table
      autoTable(doc, {
        startY: 105, // Adjusted startY
        head: [["Invoice ID", "Plan", "Amount", "Date"]],
        body: [[invoiceId, plan, `${currency} ${amount}`, date]],
        theme: "striped",
        styles: {
          font: "helvetica",
          fontSize: 10,
          cellPadding: 4,
          textColor: textPrimary,
        },
        headStyles: {
          fillColor: tableHeaderBg,
          textColor: textPrimary, // Header text is dark
          fontStyle: "bold",
          halign: "center",
        },
        bodyStyles: {
          halign: "center",
        },
        alternateRowStyles: {
          fillColor: alternateRowColor,
        },
        margin: { left: 20, right: 20 },
        columnStyles: {
          0: { cellWidth: 50 },
          1: { cellWidth: 40 },
          2: { cellWidth: 40 },
          3: { cellWidth: 40 },
        },
      });

      // 5. Footer
      const finalY = doc.lastAutoTable.finalY + 30; // More space below table

      // Footer-Content Separator
      doc.setDrawColor(accentColor);
      doc.setLineWidth(0.3);
      doc.line(20, finalY - 10, pageWidth - 20, finalY - 10);

      doc.setFontSize(10);
      doc.setTextColor(textPrimary);

      doc.setFont("helvetica", "bold");
      doc.text("Thank you for your subscription!", pageWidth / 2, finalY, {
        align: "center",
      });

      doc.setFont("helvetica", "normal");
      doc.text("Devsy AI by Devsy Tech", pageWidth / 2, finalY + 10, {
        align: "center",
      });
      doc.text(
        "For support, contact: support@devsytech.com",
        pageWidth / 2,
        finalY + 15,
        { align: "center" }
      );

      // Save the PDF
      doc.save(`invoice_${invoiceId}.pdf`);
    } catch (err) {
      console.error("Error generating PDF:", err);
      // Assuming setError is a state setter for error messages in your component
      setError("PDF generation failed.");
    }
  };

  const toggleTheme = (newTheme) => {
    setTheme(newTheme);
    applyTheme(newTheme);
  };

  const handleAvatarClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleCloseMenu = () => {
    setAnchorEl(null);
  };

  const handleLogout = async () => {
    try {
     
      navigate("/logout");
    } catch (err) {
      setError("Failed to log out.");
    }
    handleCloseMenu();
  };

  const toggleDrawer = () => {
    setDrawerOpen(!drawerOpen);
  };

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
          width: "100vw",
          bgcolor: "var(--body-bg-color)",
        }}
      >
        <CircularProgress sx={{ color: "var(--loader-spinner-color)" }} />
      </Box>
    );
  }

  return (
    <Box
      sx={{
        height: "100vh",
        overflowY: "auto",
        width: "100vw",
        bgcolor: "var(--body-bg-color)",
        display: "flex",
        flexDirection: "column",
       
      }}
    >
      {/* Header */}
      <AppBar
        position="sticky"
        sx={{
          bgcolor: "var(--nav-bg-color)",
          boxShadow: "var(--card-shadow)",
          width: "100%",
          maxWidth: "100vw",
          m: 0,
        }}
      >
        <Toolbar
          sx={{
            maxWidth: "1200px",
            mx: "auto",
            width: "100%",
            px: { xs: 1, sm: 2 },
            boxSizing: "border-box",
          }}
        >
          {/* Logo */}
          <Box sx={{ display: "flex", alignItems: "center", flexShrink: 0 }}>
            <Link
              to="/dashboard"
              style={{
                display: "flex",
                alignItems: "center",
                textDecoration: "none",
              }}
            >
              <img
                src={assets.devsyai_icon}
                alt="Devsy AI Logo"
                style={{
                  width: "40px",
                  height: "40px",
                  borderRadius: "50%",
                  marginRight: "10px",
                }}
              />
              <Typography
                variant="h6"
                sx={{
                  color: "var(--app-name-claa-color)",
                 
                }}
              >
                Devsy AI
              </Typography>
            </Link>
          </Box>

          {/* Navigation Links */}
          <Box
            sx={{
              flexGrow: 1,
              color: "var(--text-primary)",
              display: { xs: "none", sm: "flex" },
              justifyContent: "center",
              gap: "16px",
            }}
          >
            <Button
              color="inherit"
              component={Link}
              to="/"
              sx={{ color: "var(--text-primary)" }}
            >
              Home
            </Button>
            <Button
              color="inherit"
              component={Link}
              to="/pricing"
              sx={{ color: "var(--text-primary)" }}
            >
              Pricing
            </Button>
            <Button
              color="inherit"
              component={Link}
              to="https://devsytech.com/legal/terms-of-use"
              target="_blank"
              rel="noopener noreferrer"
              sx={{ color: "var(--text-primary)" }}
            >
              Terms of Service
            </Button>
            <Button
              color="inherit"
              component={Link}
              to="https://devsytech.com/legal/privacy-policy"
              target="_blank"
              rel="noopener noreferrer"
              sx={{ color: "var(--text-primary)" }}
            >
              Privacy Policy
            </Button>
          </Box>

          {/* Avatar and Popup Menu */}
          <Box
            sx={{
              ml: "auto",
              display: { xs: "none", sm: "flex" },
              alignItems: "center",
            }}
          >
            <IconButton onClick={handleAvatarClick}>
              <Avatar
                src={user?.dp}
                alt={user?.name}
                sx={{ width: 32, height: 32, bgcolor: "var(--card-bg)" }}
              >
                {!user?.dp && (
                  <IoPersonCircle style={{ color: "var(--text-primary)" }} />
                )}
              </Avatar>
            </IconButton>
            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleCloseMenu}
              anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
              transformOrigin={{ vertical: "top", horizontal: "right" }}
              PaperProps={{
                sx: {
                  bgcolor: "var(--popup-bg-color)",
                  border: "1px solid var(--popup-border-color)",
                  boxShadow: "var(--popup-shadow-color)",
                },
              }}
            >
              <MenuItem component={Link} to="/#settings">
                <ListItemIcon>
                  <IoSettingsOutline
                    style={{ color: "var(--popup-item-color)" }}
                  />
                </ListItemIcon>
                <ListItemText
                  primary="Settings"
                  sx={{ color: "var(--popup-item-color)" }}
                />
              </MenuItem>
            
              <MenuItem onClick={handleLogout}>
                <ListItemIcon>
                  <FaSignOutAlt style={{ color: "var(--popup-item-color)" }} />
                </ListItemIcon>
                <ListItemText
                  primary="Logout"
                  sx={{ color: "var(--popup-item-color)" }}
                />
              </MenuItem>
            </Menu>
          </Box>

          {/* Hamburger Menu for Mobile */}
          <IconButton
            color="inherit"
            onClick={toggleDrawer}
            sx={{
              color: "var(--text-primary)",
              display: { xs: "flex", sm: "none" },
              ml: "auto",
            }}
          >
            <FaBars />
          </IconButton>
        </Toolbar>
      </AppBar>

      {/* Mobile Drawer */}
      <Drawer
        anchor="left"
        open={drawerOpen}
        onClose={toggleDrawer}
        sx={{
          "& .MuiDrawer-paper": { width: 240, bgcolor: "var(--nav-bg-color)" },
        }}
      >
        <Box
          sx={{
            bgcolor: "var(--bg-primary)",
            p: 2,
            color: "var(--text-primary)",
          }}
        >
          <Typography variant="h6">Devsy AI</Typography>
        </Box>
        <List>
          <ListItem button component={Link} to="/" onClick={toggleDrawer}>
            <ListItemText
              primary="Home"
              sx={{ color: "var(--text-primary)" }}
            />
          </ListItem>
          <ListItem
            button
            component={Link}
            to="/pricing"
            onClick={toggleDrawer}
          >
            <ListItemText
              primary="Pricing"
              sx={{ color: "var(--text-primary)" }}
            />
          </ListItem>
          <ListItem
            button
            component={Link}
            to="/#settings"
            onClick={toggleDrawer}
          >
            <ListItemText
              primary="Settings"
              sx={{ color: "var(--text-primary)" }}
            />
          </ListItem>
          
          <ListItem
            button
            component={Link}
            to="https://devsytech.com/legal/terms-of-use"
            onClick={toggleDrawer}
          >
            <ListItemText
              primary="Terms of Service"
              sx={{ color: "var(--text-primary)" }}
            />
          </ListItem>
          <ListItem
            button
            component={Link}
            to="https://devsytech.com/legal/privacy-policy"
            onClick={toggleDrawer}
          >
            <ListItemText
              primary="Privacy Policy"
              sx={{ color: "var(--text-primary)" }}
            />
          </ListItem>
          <ListItem
            button
            component={Link}
            to="/#settings/about"
            onClick={toggleDrawer}
          >
            <ListItemText
              primary="About"
              sx={{ color: "var(--text-primary)" }}
            />
          </ListItem>
          <Divider sx={{ bgcolor: "var(--popup-border-color)" }} />
          <ListItem
            button
            onClick={() => {
              toggleDrawer();
              handleLogout();
            }}
          >
            <ListItemIcon>
              <FaSignOutAlt style={{ color: "var(--text-primary)" }} />
            </ListItemIcon>
            <ListItemText
              primary="Logout"
              sx={{ color: "var(--text-primary)" }}
            />
          </ListItem>
        </List>
      </Drawer>

      {/* Main Content */}
      <Box
        sx={{
          flexGrow: 1,
          width: "100%",
          maxWidth: "100vw",
          p: { xs: 1, sm: 2, md: 3 },
          bgcolor: "var(--main-bg-color)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          m: 0,
          boxSizing: "border-box",
        }}
      >
        <Box
          sx={{
            width: "100%",
            maxWidth: { xs: "100%", sm: 700, md: 900 },
            mx: 0,
            px: { xs: 0, sm: "auto" },
            boxSizing: "border-box",
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              mb: 3,
              px: { xs: 1, sm: 0 },
            }}
          >
            <IconButton
              onClick={() => window.history.back()}
              sx={{ mr: 1, color: "var(--accent)" }}
            >
              <FaArrowLeft />
            </IconButton>
            <Typography
              variant="h4"
              sx={{
                flexGrow: 1,
                fontWeight: "bold",
                color: "var(--text-primary)",
              }}
            >
              Manage Subscription
            </Typography>
          </Box>

          {error && (
            <Alert
              severity="error"
              sx={{
                mb: 2,
                borderRadius: 2,
               
                mx: { xs: 1, sm: 0 },
              }}
            >
              {error}
            </Alert>
          )}
          {success && (
            <Alert
              severity="success"
              sx={{
                mb: 2,
                borderRadius: 2,
                
                mx: { xs: 1, sm: 0 },
              }}
            >
              {success}
            </Alert>
          )}

          {user && (
            <>
              <Card
                sx={{
                  mb: 3,
                  borderRadius: 3,
                  boxShadow: "var(--card-shadow)",
                  bgcolor: "var(--card-bg)",
                  width: "100%",
                  mx: { xs: 1, sm: 0 },
                }}
              >
                <CardContent>
                  <Typography
                    variant="h5"
                    sx={{
                      mb: 2,
                      fontWeight: "medium",
                      color: "var(--text-primary)",
                    }}
                  >
                    User Details
                  </Typography>
                  <Grid container spacing={2} alignItems="center">
                    <Grid
                      item
                      xs={12}
                      sm={3}
                      sx={{ display: "flex", justifyContent: "center" }}
                    >
                      <Avatar
                        alt={user.name}
                        src={user.dp}
                        sx={{
                          width: 100,
                          height: 100,
                          border: "3px solid var(--accent)",
                          bgcolor: "var(--card-bg)",
                        }}
                      >
                        {!user.dp && (
                          <IoPersonCircle
                            style={{ color: "var(--text-primary)" }}
                          />
                        )}
                      </Avatar>
                    </Grid>
                    <Grid item xs={12} sm={9}>
                      <Box
                        sx={{ display: "flex", alignItems: "center", mb: 1 }}
                      >
                        <IoPersonCircle
                          style={{
                            marginRight: 8,
                            color: "var(--text-secondary)",
                          }}
                        />
                        <Typography
                          variant="h6"
                          sx={{ color: "var(--text-secondary)" }}
                        >
                          {user.name}
                        </Typography>
                      </Box>
                      <Box sx={{ display: "flex", alignItems: "center" }}>
                        <MdEmail
                          style={{
                            marginRight: 8,
                            color: "var(--text-secondary)",
                          }}
                        />
                        <Typography
                          variant="body1"
                          sx={{ color: "var(--text-secondary)" }}
                        >
                          {user.email}
                        </Typography>
                      </Box>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>

              <Card
                sx={{
                  mb: 3,
                  borderRadius: 3,
                  boxShadow: "var(--card-shadow)",
                  bgcolor: "var(--card-bg)",
                  width: "100%",
                  mx: { xs: 1, sm: 0 },
                }}
              >
                <CardContent>
                  <Typography
                    variant="h5"
                    sx={{
                      mb: 2,
                      fontWeight: "medium",
                      color: "var(--text-primary)",
                    }}
                  >
                    Subscription Plan
                  </Typography>
                  <Typography
                    variant="h6"
                    sx={{ mb: 2, color: "var(--text-primary)" }}
                  >
                    Current Plan:{" "}
                    <Typography
                      component="span"
                      variant="h6"
                      sx={{ fontWeight: "bold", color: "var(--accent)" }}
                    >
                      {user.plan}
                    </Typography>
                  </Typography>
                  <Box
                    sx={{
                      mt: 2,
                      display: "flex",
                      flexDirection: { xs: "column", sm: "row" },
                      gap: 1,
                    }}
                  >
                    <Button
                      variant="contained"
                      sx={{
                        flexGrow: 1,
                        py: 1.5,
                        borderRadius: 2,
                        textTransform: "none",
                        boxShadow: "var(--card-shadow)",
                        bgcolor: "var(--accent)",
                        color: "var(--text-primary)",
                        "&:hover": { bgcolor: "var(--accent-hover)" },
                      }}
                      onClick={() =>
                        handleOpenPlanChangeModal(
                          user.plan === "Pro" ? "Basic" : "Pro"
                        )
                      }
                    >
                      {user.plan === "Pro"
                        ? "Downgrade to Basic"
                        : "Upgrade"}
                    </Button>
                    <Button
                      variant="outlined"
                      sx={{
                        flexGrow: 1,
                        py: 1.5,
                        borderRadius: 2,
                        textTransform: "none",
                        border: "2px solid var(--accent)",
                        color: "var(--accent)",
                        "&:hover": {
                          bgcolor: "var(--accent-hover)",
                          color: "var(--text-primary)",
                          borderColor: "var(--accent-hover)",
                        },
                      }}
                      onClick={handleOpenCancelModal}
                      disabled={user.plan === "Free"}
                    >
                      Cancel Subscription
                    </Button>
                  </Box>
                </CardContent>
              </Card>

              {billingHistory.length > 0 && (
                <Card
                  sx={{
                    borderRadius: 3,
                    boxShadow: "var(--card-shadow)",
                    bgcolor: "var(--card-bg)",
                    width: "100%",
                    mx: { xs: 1, sm: 0 },
                  }}
                >
                  <CardContent>
                    <Typography
                      variant="h5"
                      sx={{
                        mb: 2,
                        fontWeight: "medium",
                        color: "var(--text-primary)",
                      }}
                    >
                      Billing History
                    </Typography>
                    <Box sx={{ overflowX: "auto", width: "100%" }}>
                      <Table
                        sx={{
                          minWidth: 600,
                          border: "1px solid var(--table-border-color)",
                        }}
                      >
                        <TableHead>
                          <TableRow sx={{ bgcolor: "var(--thead-bg-color)" }}>
                            <TableCell
                              sx={{
                                fontWeight: "bold",
                                color: "var(--text-primary)",
                              }}
                            >
                              Invoice ID
                            </TableCell>
                            <TableCell
                              sx={{
                                fontWeight: "bold",
                                color: "var(--text-primary)",
                              }}
                            >
                              Plan
                            </TableCell>
                            <TableCell
                              sx={{
                                fontWeight: "bold",
                                color: "var(--text-primary)",
                              }}
                            >
                              Amount
                            </TableCell>
                            <TableCell
                              sx={{
                                fontWeight: "bold",
                                color: "var(--text-primary)",
                              }}
                            >
                              Date
                            </TableCell>
                            <TableCell
                              sx={{
                                fontWeight: "bold",
                                color: "var(--text-primary)",
                              }}
                            >
                              Action
                            </TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {billingHistory.map((bill) => (
                            <TableRow
                              key={bill.invoice_id}
                              sx={{
                                "&:hover": {
                                  bgcolor: "var(--tbody-hover-bg-color)",
                                },
                              }}
                            >
                              <TableCell sx={{ color: "var(--text-primary)" }}>
                                {bill.invoice_id}
                              </TableCell>
                              <TableCell sx={{ color: "var(--text-primary)" }}>
                                {bill.plan}
                              </TableCell>
                              <TableCell sx={{ color: "var(--text-primary)" }}>
                                {bill.currency} {bill.amount}
                              </TableCell>
                              <TableCell sx={{ color: "var(--text-primary)" }}>
                                {bill.transaction_date}
                              </TableCell>
                              <TableCell>
                                <Button
                                  variant="text"
                                  onClick={() =>
                                    handleDownloadInvoice(
                                      bill.invoice_id,
                                      bill.plan,
                                      bill.amount,
                                      bill.currency,
                                      bill.transaction_date
                                    )
                                  }
                                  sx={{
                                    textTransform: "none",
                                    color: "var(--accent)",
                                  }}
                                >
                                  Download PDF
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </Box>
                  </CardContent>
                </Card>
              )}
            </>
          )}
        </Box>
<br /><br />
        <Dialog
          open={openCancelModal}
          onClose={() => setOpenCancelModal(false)}
        >
          <DialogTitle
            sx={{
              bgcolor: "var(--alert-box-bg-color)",
              color: "var(--alert-box-strong-color)",
            }}
          >
            Cancel Subscription
          </DialogTitle>
          <DialogContent sx={{ p: 3, bgcolor: "var(--popup-bg-color)" }}>
            <Typography
              variant="body1"
              sx={{ mt: 2, color: "var(--text-primary)" }}
            >
              {cancelMessage}
            </Typography>
          </DialogContent>
          <DialogActions sx={{ p: 2, bgcolor: "var(--popup-bg-color)" }}>
            <Button
              onClick={() => setOpenCancelModal(false)}
              variant="outlined"
              sx={{ color: "var(--accent)", borderColor: "var(--accent)" }}
            >
              Close
            </Button>
            <Button
              onClick={handleCancel}
              variant="contained"
              sx={{
                bgcolor: "var(--accent)",
                color: "var(--text-primary)",
                "&:hover": { bgcolor: "var(--accent-hover)" },
              }}
            >
              Confirm Cancellation
            </Button>
          </DialogActions>
        </Dialog>

        <Dialog
          open={openPlanChangeModal}
          onClose={() => setOpenPlanChangeModal(false)}
        >
          <DialogTitle
            sx={{ bgcolor: "var(--bg-primary)", color: "var(--text-primary)" }}
          >
            Change Plan
          </DialogTitle>
          <DialogContent sx={{ p: 3, bgcolor: "var(--popup-bg-color)" }}>
            <Typography
              variant="body1"
              sx={{ mt: 2, color: "var(--text-primary)" }}
            >
              {planChangeMessage}
            </Typography>
          </DialogContent>
          <DialogActions sx={{ p: 2, bgcolor: "var(--popup-bg-color)" }}>
            <Button
              onClick={() => setOpenPlanChangeModal(false)}
              variant="outlined"
              sx={{ color: "var(--accent)", borderColor: "var(--accent)" }}
            >
              Close
            </Button>
            {planChangeMessage.includes("immediately") && (
              <Button
                onClick={() => navigate("/pricing")}
                variant="contained"
                sx={{
                  bgcolor: "var(--accent)",
                  color: "var(--text-primary)",
                  "&:hover": { bgcolor: "var(--accent-hover)" },
                }}
              >
                Go to Pricing
              </Button>
            )}
          </DialogActions>
        </Dialog>
      </Box>
    </Box>
  );
};

export default ManageSubscription;
