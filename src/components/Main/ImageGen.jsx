import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import axios from "axios";
import {
  Container,
  Grid,
  TextField,
  Button,
  Typography,
  Box,
  Card,
  CardMedia,
  CardContent,
  Skeleton,
  Alert,
  Snackbar,
  CssBaseline,
  Modal,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemText,
  useMediaQuery,
} from "@mui/material";
import {
  FaRegCopy,
  FaRegThumbsUp,
  FaRegThumbsDown,
  FaPaperPlane,
  FaStopCircle,
  FaDownload,
  FaSun,
  FaMoon,
  FaBars,
  FaHome,
  FaImages,
  FaDollarSign,
  FaEnvelope,
  FaSignOutAlt,
} from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { BsStars } from "react-icons/bs";
import { saveAs } from "file-saver";
import SettingsModal from "../modals/SettingsModal";
import { HiMiniBars3BottomLeft } from "react-icons/hi2";
import {
  MdOutlineChat,
  MdOutlineDownloadForOffline,
  MdOutlineSettings,
} from "react-icons/md";
import { IoIosCloseCircleOutline } from "react-icons/io";
import { AiFillHome } from "react-icons/ai";

// Custom theme hook
const useThemeManager = () => {
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "System");

  const getSystemTheme = () => {
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "Dark"
      : "Light";
  };

  const applyTheme = (selectedTheme) => {
    const actualTheme =
      selectedTheme === "System" ? getSystemTheme() : selectedTheme;
    document.body.classList.toggle("dark-theme", actualTheme === "Dark");
    localStorage.setItem("theme", selectedTheme);
    localStorage.setItem("system-theme", actualTheme);
  };

  useEffect(() => {
    applyTheme(theme);
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = () => {
      if (theme === "System") {
        applyTheme("System");
      }
    };
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, [theme]);

  const toggleTheme = () => {
    const themes = ["Light", "Dark", "System"];
    const nextTheme = themes[(themes.indexOf(theme) + 1) % themes.length];
    setTheme(nextTheme);
  };

  return { theme, toggleTheme };
};

// Welcome Animation Component
const WelcomeAnimation = ({ onSkip }) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background:
          "linear-gradient(45deg,rgb(52, 100, 234),rgb(48, 218, 204),rgb(19, 230, 223),rgb(129, 35, 251))",
        backgroundSize: "400% 400%",
        animation: "gradient 15s ease infinite",
        zIndex: 10000,
      }}
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 100 }}
        style={{ marginBottom: "20px" }}
      >
        <BsStars size={64} color="#fff" />
      </motion.div>
      <motion.h1
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 100, delay: 0.5 }}
        style={{ color: "#fff", fontSize: "2.5rem", textAlign: "center" }}
      >
        Welcome to Devsy AI Image Generator
      </motion.h1>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        style={{ color: "#fff", fontSize: "1.2rem", marginTop: "10px" }}
      >
        Create stunning images with the power of AI
      </motion.p>
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={onSkip}
        style={{
          marginTop: "30px",
          padding: "10px 20px",
          background: "#fff",
          border: "none",
          borderRadius: "5px",
          cursor: "pointer",
          fontSize: "1rem",
        }}
      >
        Get Started
      </motion.button>
    </motion.div>
  );
};

const processImageWatermark = (base64, callback) => {
  const img = new Image();
  img.src = base64;
  img.onload = function () {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return callback(null, new Error("Canvas context not available"));

    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    ctx.drawImage(img, 0, 0);

    // Dynamic watermark area calculation
    const watermarkPadding = 20;
    const watermarkWidth = Math.min(400, canvas.width * 0.4);
    const watermarkHeight = Math.min(80, canvas.height * 0.1);

    const watermarkArea = {
      x: canvas.width - watermarkWidth - watermarkPadding,
      y: canvas.height - watermarkHeight - watermarkPadding,
      width: watermarkWidth,
      height: watermarkHeight,
    };

    // Enhanced background sampling
    const sampleSize = 5;
    let totalR = 0,
      totalG = 0,
      totalB = 0,
      totalA = 0;

    for (let i = 0; i < sampleSize; i++) {
      for (let j = 0; j < sampleSize; j++) {
        const pixel = ctx.getImageData(
          watermarkArea.x - i - 1,
          watermarkArea.y - j - 1,
          1,
          1
        ).data;
        totalR += pixel[0];
        totalG += pixel[1];
        totalB += pixel[2];
        totalA += pixel[3];
      }
    }

    const avgColor = {
      r: Math.round(totalR / (sampleSize * sampleSize)),
      g: Math.round(totalG / (sampleSize * sampleSize)),
      b: Math.round(totalB / (sampleSize * sampleSize)),
      a: Math.round(totalA / (sampleSize * sampleSize)) / 255,
    };

    // Remove original watermark with averaged color
    ctx.fillStyle = `rgba(${avgColor.r}, ${avgColor.g}, ${avgColor.b}, ${avgColor.a})`;
    ctx.fillRect(
      watermarkArea.x,
      watermarkArea.y,
      watermarkArea.width,
      watermarkArea.height
    );

    // Create Devsy AI watermark
    const watermarkText = "Devsy AI";
    const fontSize = Math.min(35, watermarkHeight * 0.5);
    const textPadding = 10;

    // Draw subtle background
    ctx.fillStyle = "rgba(255, 255, 255, 0.15)";
    ctx.beginPath();
    ctx.roundRect(
      watermarkArea.x,
      watermarkArea.y,
      watermarkArea.width,
      watermarkArea.height,
      [0, 0, 15, 0]
    );
    ctx.fill();

    // Draw AI icon
    ctx.beginPath();
    const iconSize = fontSize;
    const iconX = watermarkArea.x + textPadding;
    const iconY = watermarkArea.y + watermarkArea.height / 2;

    // Modern AI icon (neural network symbol)
    ctx.moveTo(iconX, iconY);
    ctx.arc(iconX + iconSize / 2, iconY, iconSize / 4, 0, Math.PI * 2);
    ctx.fillStyle = "#4CAF50";
    ctx.fill();

    ctx.beginPath();
    ctx.arc(
      iconX + iconSize / 2,
      iconY - iconSize / 3,
      iconSize / 6,
      0,
      Math.PI * 2
    );
    ctx.arc(
      iconX + iconSize / 2,
      iconY + iconSize / 3,
      iconSize / 6,
      0,
      Math.PI * 2
    );
    ctx.fillStyle = "#2196F3";
    ctx.fill();

    // Gradient text
    const gradient = ctx.createLinearGradient(
      watermarkArea.x + iconSize + textPadding,
      watermarkArea.y,
      watermarkArea.x + iconSize + textPadding + 100,
      watermarkArea.y + watermarkArea.height
    );
    gradient.addColorStop(0, "#2196F3"); // Blue
    gradient.addColorStop(1, "#4CAF50"); // Green

    ctx.font = `500 ${fontSize}px 'Segoe UI', Arial, sans-serif`;
    ctx.fillStyle = gradient;
    ctx.textBaseline = "middle";
    ctx.fillText(
      watermarkText,
      watermarkArea.x + iconSize + textPadding * 2,
      watermarkArea.y + watermarkArea.height / 2 + 2
    );

    // Convert to JPEG with quality
    const quality = 0.92;
    const newBase64 = canvas.toDataURL("image/jpeg", quality);
    callback(newBase64);
  };

  img.onerror = () => callback(null, new Error("Image loading failed"));
};

const ImageGen = ({ user, isLoggedIn }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const isMobile = useMediaQuery("(max-width:600px)");
  const { theme, toggleTheme } = useThemeManager();
  const [prompt, setPrompt] = useState("");
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchingImages, setFetchingImages] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState("success");
  const [userPlan, setUserPlan] = useState("Free");
  const [imageCount, setImageCount] = useState(0);
  const [selectedImage, setSelectedImage] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [showWelcome, setShowWelcome] = useState(false);

  const openSettingsModal = () => setIsSettingsModalOpen(true);
  const closeSettingsModal = () => setIsSettingsModalOpen(false);

  const MAX_IMAGES_PER_DAY_FREE = 5;
  const resultRef = useRef(null);

  // Check if the user has seen the welcome animation
  useEffect(() => {
    const hasSeenWelcome = localStorage.getItem("hasSeenWelcome");
    if (!hasSeenWelcome) {
      setShowWelcome(true);
    }
  }, []);

  const handleSkip = () => {
    setShowWelcome(false);
    localStorage.setItem("hasSeenWelcome", "true");
  };

  // Snackbar handling
  const showSnackbar = (message, severity) => {
    setSnackbarMessage(message);
    setSnackbarSeverity(severity);
    setSnackbarOpen(true);
  };

  const handleSnackbarClose = (event, reason) => {
    if (reason === "clickaway") return;
    setSnackbarOpen(false);
  };

  const handleSettingsClick = () => {
    if (!isLoggedIn) {
      showSnackbar("Please log in to access Settings.", "error");
      return;
    }
    openSettingsModal();
    if (isMobile) {
      setSidebarOpen(false);
      document.body.style.overflow = "auto";
      document.getElementById("sidebar-overlay").style.display = "none";
    }
  };

  // Convert blob to base64
  const getBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    });
  };

  // Fetch user plan and image count
  useEffect(() => {
    if (!isLoggedIn || !user) return;
    const fetchPlanAndImageCount = async () => {
      try {
        const response = await fetch(
          `https://auth.devsytech.com/check-images-plan?user_id=${user.id}`,
          {
            method: "GET",
            credentials: "include",
          }
        );
        if (response.ok) {
          const data = await response.json();
          if (data.success) {
            setUserPlan(data.plan);
            setImageCount(data.image_count);
          } else {
            showSnackbar("Error fetching plan details!", "error");
          }
        } else {
          showSnackbar("Error fetching plan details!", "error");
        }
      } catch (error) {
        showSnackbar("Error fetching plan details!", "error");
      }
    };
    fetchPlanAndImageCount();
  }, [isLoggedIn, user]);

  // Fetch user images
  useEffect(() => {
    if (!isLoggedIn || !user) return;
    const fetchImages = async () => {
      setFetchingImages(true);
      try {
        const response = await fetch(
          `https://auth.devsytech.com/getn-user-recent-images?userId=${user.id}`,
          {
            method: "GET",
            credentials: "include",
          }
        );
        if (response.ok) {
          const data = await response.json();
          if (data.success) {
            setImages(data.data);
          } else {
            showSnackbar("Error fetching images!", "error");
          }
        }
      } catch (error) {
        showSnackbar("Error fetching images!", "error");
      } finally {
        setFetchingImages(false);
      }
    };
    fetchImages();
  }, [isLoggedIn, user]);

  // Generate UUID for image ID
  const generateUUID = () => {
    const characters = "0123456789abcdef";
    return `67${Array.from(
      { length: 6 },
      () => characters[Math.floor(Math.random() * characters.length)]
    ).join("")}-${Array.from(
      { length: 4 },
      () => characters[Math.floor(Math.random() * characters.length)]
    ).join("")}-8${Array.from(
      { length: 3 },
      () => characters[Math.floor(Math.random() * characters.length)]
    ).join("")}-${Array.from(
      { length: 4 },
      () => characters[Math.floor(Math.random() * characters.length)]
    ).join("")}-${Array.from(
      { length: 12 },
      () => characters[Math.floor(Math.random() * characters.length)]
    ).join("")}`;
  };

  // Handle image generation
  const handleGenerateImage = async () => {
    if (!prompt || !prompt.trim()) {
      showSnackbar("Please enter a prompt!", "warning");
      return;
    }
    if (!isLoggedIn) {
      showSnackbar("Please log in to generate images!", "error");
      navigate("/auth/login");
      return;
    }
    if (userPlan === "Free" && imageCount >= MAX_IMAGES_PER_DAY_FREE) {
      showSnackbar("Daily image limit reached! Upgrade to premium.", "error");
      return;
    }

    setLoading(true);
    const tempImage = {
      id: generateUUID(),
      prompt,
      image_base64: "",
      created_at: new Date().toISOString(),
      isLoading: true,
    };
    setImages((prev) => [tempImage, ...prev]);

    try {
      const response = await axios.get(
        `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}`,
        {
          responseType: "blob",
        }
      );

      const imageBlob = response.data;
      const base64 = await getBase64(imageBlob);

      // Process the image to remove pollinations.ai watermark and add "Devsy AI"
      processImageWatermark(base64, async (newBase64, error) => {
        if (error) {
          console.error("Error processing image:", error);
          setImages((prev) => prev.filter((img) => img.id !== tempImage.id));
          showSnackbar("Error processing image!", "error");
          setLoading(false);
          setPrompt("");
          return;
        }

        const newImage = {
          id: tempImage.id,
          user_id: user.id,
          prompt,
          image_base64: newBase64,
          created_at: new Date().toISOString(),
        };

        await fetch("https://auth.devsytech.com/save-image", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(newImage),
        });

        if (userPlan === "Free") {
          setImageCount((prev) => prev + 1);
        }

        setImages((prev) => [
          newImage,
          ...prev.filter((img) => img.id !== tempImage.id),
        ]);

        showSnackbar("Image generated successfully!", "success");
        setLoading(false);
        setPrompt("");
      });
    } catch (error) {
      console.error("Error generating image:", error);
      setImages((prev) => prev.filter((img) => img.id !== tempImage.id));
      showSnackbar("Error generating image!", "error");
      setLoading(false);
      setPrompt("");
    }
  };

  // Handle image download
  const handleDownload = async (base64, prompt) => {
    try {
      // Process the image to ensure watermark is replaced
      processImageWatermark(base64, async (newBase64, error) => {
        if (error) {
          console.error("Error processing image for download:", error);
          showSnackbar("Error downloading image!", "error");
          return;
        }
        const response = await fetch(newBase64);
        const blob = await response.blob();
        saveAs(blob, `${prompt.replace(/\s+/g, "_")}.jpeg`);
        showSnackbar("Image downloaded successfully!", "success");
      });
    } catch (error) {
      console.error("Error downloading image:", error);
      showSnackbar("Error downloading image!", "error");
    }
  };

  // Animation variants
  const cardVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
    exit: { opacity: 0, y: -30, transition: { duration: 0.2 } },
  };

  const modalVariants = {
    hidden: { opacity: 0, scale: 0.9 },
    visible: { opacity: 1, scale: 1, transition: { duration: 0.3 } },
    exit: { opacity: 0, scale: 0.9, transition: { duration: 0.2 } },
  };

  return (
    <>
      <Helmet>
        <title>Devsy AI Image Generator - Create Stunning Images with AI</title>
        <meta
          name="description"
          content="Generate unique images with Devsy AI's advanced image generation tool. Enter a prompt and let our AI create stunning visuals for you. Try it now!"
        />
        <meta
          name="keywords"
          content="AI image generator, image creation tool, Devsy AI, generate images with AI, AI art generator"
        />
        <meta property="og:title" content="Devsy AI Image Generator" />
        <meta
          property="og:description"
          content="Create stunning images with AI. Enter a prompt and see the magic!"
        />
        <meta
          property="og:image"
          content="https://ai.devsytech.com/ai-logo.ico"
        />
        <meta property="og:url" content="https://ai.devsytech.com/image-gen" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Devsy AI Image Generator" />
        <meta
          name="twitter:description"
          content="Create stunning images with AI. Enter a prompt and see the magic!"
        />
        <meta
          name="twitter:image"
          content="https://ai.devsytech.com/ai-logo.ico"
        />
        <link rel="canonical" href="https://ai.devsytech.com/image-gen" />
        <meta name="robots" content="index, follow" />
      </Helmet>
      <CssBaseline />
      <Box
        sx={{
          display: "flex",
          minHeight: "100vh",
          width: "100vw",
          background: "var(--bg-primary)",
        }}
      >
        {/* Sidebar */}
        <Drawer
          variant={isMobile ? "temporary" : "permanent"}
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          PaperProps={{
            sx: {
              width: isMobile ? "250px" : "250px",
              background: "var(--bg-secondary)",
              borderRight: "none",
              boxShadow: "var(--card-shadow)",
              position: "relative",
              zIndex: 999,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            },
          }}
        >
          <Box>
            <Box sx={{ p: 2, textAlign: "left" }}>
              <Typography
                variant="h6"
                sx={{
                  color: "var(--text-primary)",
                  fontWeight: 600,
                  fontSize: "1.1rem",
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <BsStars /> Devsy AI
              </Typography>
            </Box>
            <List>
              {[
                {
                  path: "/image-gen",
                  label: "Image Dashboard",
                  icon: <AiFillHome />,
                },
                {
                  path: "/image-gen/images",
                  label: "All Images",
                  icon: <FaImages />,
                },
                {
                  path: "/pricing?from=image-gen",
                  label: "Pricing",
                  icon: <FaDollarSign />,
                },
                {
                  path: "https://devsytech.com/contact-us",
                  label: "Contact Us",
                  icon: <FaEnvelope />,
                  isExternal: true,
                },
                {
                  path: "#",
                  label: "Settings",
                  icon: <MdOutlineSettings />,
                  onClick: handleSettingsClick,
                },
                { path: "/logout", label: "Logout", icon: <FaSignOutAlt /> },
              ].map((item) => (
                <ListItem
                  key={item.path}
                  sx={{
                    padding: "8px 20px",
                    borderLeft:
                      location.pathname === item.path && !item.isExternal
                        ? "3px solid var(--accent)"
                        : "none",
                    background:
                      location.pathname === item.path && !item.isExternal
                        ? "var(--bg-tertiary)"
                        : "transparent",
                    "&:hover": {
                      background: "var(--card-hover-bg-color)",
                    },
                  }}
                >
                  {item.isExternal ? (
                    <a
                      href={item.path}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        textDecoration: "none",
                        width: "100%",
                        display: "flex",
                        alignItems: "center",
                        gap: "12px",
                      }}
                    >
                      <Box sx={{ color: "var(--accent)", fontSize: "1rem" }}>
                        {item.icon}
                      </Box>
                      <ListItemText
                        primary={item.label}
                        primaryTypographyProps={{
                          fontSize: "0.9rem",
                          color: "var(--text-primary)",
                        }}
                      />
                    </a>
                  ) : (
                    <Box
                      onClick={
                        item.onClick ? item.onClick : () => navigate(item.path)
                      }
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1.5,
                        cursor: "pointer",
                        width: "100%",
                      }}
                    >
                      <Box sx={{ color: "var(--accent)", fontSize: "1rem" }}>
                        {item.icon}
                      </Box>
                      <ListItemText
                        primary={item.label}
                        primaryTypographyProps={{
                          fontSize: "0.9rem",
                          color: "var(--text-primary)",
                        }}
                      />
                    </Box>
                  )}
                </ListItem>
              ))}
            </List>
          </Box>
          <Box sx={{ p: 2 }}>
            <Button
              fullWidth
              variant="contained"
              onClick={() => navigate("/")}
              sx={{
                background: "var(--gradient)",
                color: "var(--text-primary)",
                textTransform: "none",
                fontSize: "0.9rem",
                borderRadius: "8px",
                "&:hover": {
                  background: "var(--accent-hover)",
                },
              }}
            >
              Back to Devsy AI
            </Button>
          </Box>
        </Drawer>

        {/* Main Content */}
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            overflowX: "hidden",
            width: { xs: "100%", md: "calc(100% - 180px)" },
            ml: { xs: 0, md: "0" },
            p: isMobile ? 2 : 3,
          }}
        >
          {/* Header */}
          <Box
            sx={{
              position: "sticky",
              top: 0,
              zIndex: 1000,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              background: "var(--card-bg)",
              backdropFilter: "blur(8px)",
              borderRadius: "10px",
              p: 1.5,
              mb: 3,
              boxShadow: "var(--glow)",
            }}
            className="glassmorphic"
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              {isMobile && (
                <IconButton onClick={() => setSidebarOpen(true)}>
                  <HiMiniBars3BottomLeft
                    style={{ color: "var(--text-primary)", fontSize: "1.2rem" }}
                  />
                </IconButton>
              )}
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 700,
                  fontSize: { xs: "1.1rem", md: "1.3rem" },
                  color: "var(--text-primary)",
                  background: "var(--gradient)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                Devsy AI Image Generator
              </Typography>
            </Box>
            <IconButton onClick={toggleTheme}>
              {theme === "Light" ||
              (theme === "System" &&
                !window.matchMedia("(prefers-color-scheme: dark)").matches) ? (
                <FaMoon
                  style={{ color: "var(--accent)", fontSize: "1.2rem" }}
                />
              ) : (
                <FaSun style={{ color: "var(--accent)", fontSize: "1.2rem" }} />
              )}
            </IconButton>
          </Box>

          <Container sx={{ maxWidth: "100%", px: { xs: 0, md: 1 } }}>
            {/* Prompt Input */}
            <Box
              sx={{
                mb: 3,
                p: 2,
                borderRadius: "10px",
                boxShadow: "var(--glow)",
                background: "var(--card-bg)",
              }}
              className="glassmorphic"
            >
              <TextField
                fullWidth
                variant="outlined"
                label="Enter image prompt (e.g., A futuristic city)"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                disabled={loading}
                sx={{
                  mb: 2,
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "10px",
                    background: "var(--bg-secondary)",
                    fontSize: "0.9rem",
                    color: "var(--text-area-color)",
                    "& fieldset": {
                      borderColor: "var(--accent)",
                    },
                    "&:hover fieldset": {
                      borderColor: "var(--accent-hover)",
                    },
                  },
                  "& .MuiInputLabel-root": {
                    color: "var(--text-area-color)",
                    fontSize: "0.9rem",
                  },
                }}
              />
              <Button
                variant="contained"
                sx={{
                  width: "100%",
                  height: "48px",
                  borderRadius: "10px",
                  background: "var(--gradient)",
                  color: "#fff",
                  fontWeight: 600,
                  fontSize: "0.9rem",
                  boxShadow: "var(--glow)",
                  "&:hover": {
                    background: "var(--accent-hover)",
                    boxShadow: "0 0 15px var(--accent)",
                    transform: "scale(1.02)",
                  },
                  "&:disabled": {
                    background: "var(--text-secondary)",
                    color: "#999",
                  },
                }}
                onClick={handleGenerateImage}
                disabled={loading || !prompt?.trim()}
                startIcon={loading ? <FaStopCircle /> : <FaPaperPlane />}
              >
                {loading ? "Generating..." : "Generate Image"}
              </Button>
            </Box>

            {/* Image Collection Title */}
            <Typography
              variant="h6"
              sx={{
                fontWeight: 600,
                mb: 3,
                fontSize: { xs: "1rem", md: "1.1rem" },
                color: "var(--text-primary)",
              }}
            >
              Your Recent Creations ({images.length})
            </Typography>
            {/* Scrollable Image Gallery */}
            <Box
              ref={resultRef}
              sx={{
                maxHeight: {
                  xs: "calc(100vh - 400px)",
                  md: "calc(100vh - 400px)",
                },
                overflowY: "auto",
                pr: 1,
                "&::-webkit-scrollbar": {
                  width: "6px",
                },
                "&::-webkit-scrollbar-track": {
                  background: "var(--bg-secondary)",
                },
                "&::-webkit-scrollbar-thumb": {
                  background: "var(--accent)",
                  borderRadius: "3px",
                },
              }}
            >
              <Grid container spacing={2}>
                <AnimatePresence>
                  {fetchingImages
                    ? [...Array(6)].map((_, i) => (
                        <Grid item xs={12} sm={6} md={4} key={`skeleton-${i}`}>
                          <Card
                            sx={{
                              borderRadius: "12px",
                              background: "var(--card-bg)",
                              boxShadow: "var(--card-shadow)",
                            }}
                            className="glassmorphic"
                          >
                            <Skeleton
                              variant="rectangular"
                              height={150}
                              animation="wave"
                              sx={{
                                bgcolor: "var(--bg-secondary)",
                                borderRadius: "12px 12px 0 0",
                              }}
                            />
                            <CardContent sx={{ p: 1.5 }}>
                              <Skeleton
                                variant="text"
                                width="80%"
                                animation="wave"
                                sx={{ bgcolor: "var(--bg-secondary)" }}
                              />
                              <Skeleton
                                variant="text"
                                width="60%"
                                animation="wave"
                                sx={{ bgcolor: "var(--bg-secondary)" }}
                              />
                            </CardContent>
                          </Card>
                        </Grid>
                      ))
                    : images.map((image) => (
                        <Grid item xs={12} sm={6} md={4} key={image.id}>
                          <motion.div
                            variants={cardVariants}
                            initial="hidden"
                            animate="visible"
                            exit="exit"
                          >
                            <Card
                              sx={{
                                borderRadius: "12px",
                                background: "var(--card-bg)",
                                boxShadow: "var(--card-shadow)",
                                transition: "all 0.3s",
                                "&:hover": {
                                  transform: "scale(1.03)",
                                  boxShadow: "var(--glow)",
                                },
                              }}
                              className="glassmorphic"
                            >
                              {image.isLoading ? (
                                <Box
                                  sx={{
                                    height: 150,
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    background: "var(--bg-secondary)",
                                    borderRadius: "12px 12px 0 0",
                                  }}
                                >
                                  <motion.div
                                    animate={{ rotate: 360 }}
                                    transition={{
                                      duration: 1,
                                      repeat: Infinity,
                                      ease: "linear",
                                    }}
                                  >
                                    <BsStars
                                      size={32}
                                      style={{ color: "var(--accent)" }}
                                    />
                                  </motion.div>
                                </Box>
                              ) : (
                                <CardMedia
                                  component="img"
                                  height="150"
                                  image={image.image_base64}
                                  alt={image.prompt}
                                  sx={{
                                    objectFit: "cover",
                                    borderRadius: "12px 12px 0 0",
                                    cursor: "pointer",
                                  }}
                                  onClick={() => setSelectedImage(image)}
                                />
                              )}
                              <CardContent sx={{ p: 1.5 }}>
                                <Typography
                                  variant="body2"
                                  sx={{
                                    mb: 0.5,
                                    fontWeight: 500,
                                    fontSize: "0.85rem",
                                    color: "var(--text-secondary)",
                                  }}
                                >
                                  {image.prompt.length > 40
                                    ? `${image.prompt.substring(0, 40)}...`
                                    : image.prompt}
                                </Typography>
                                <Typography
                                  variant="caption"
                                  sx={{
                                    fontSize: "0.75rem",
                                    color: "var(--text-secondary)",
                                  }}
                                >
                                  {new Date(
                                    image.created_at
                                  ).toLocaleDateString()}
                                </Typography>
                                <Box
                                  sx={{
                                    display: "flex",
                                    gap: 0.5,
                                    mt: 1,
                                    justifyContent: "flex-end",
                                  }}
                                >
                                  <IconButton
                                    size="small"
                                    onClick={() => {
                                      navigator.clipboard.writeText(
                                        image.prompt
                                      );
                                      showSnackbar("Prompt copied!", "success");
                                    }}
                                  >
                                    <FaRegCopy
                                      style={{
                                        color: "var(--accent)",
                                        fontSize: "1rem",
                                      }}
                                    />
                                  </IconButton>
                                  <IconButton
                                    size="small"
                                    onClick={() =>
                                      showSnackbar(
                                        "Thanks for your feedback!",
                                        "success"
                                      )
                                    }
                                  >
                                    <FaRegThumbsUp
                                      style={{
                                        color: "var(--accent)",
                                        fontSize: "1rem",
                                      }}
                                    />
                                  </IconButton>
                                  <IconButton
                                    size="small"
                                    onClick={() =>
                                      showSnackbar("Feedback noted!", "success")
                                    }
                                  >
                                    <FaRegThumbsDown
                                      style={{
                                        color: "var(--accent)",
                                        fontSize: "1rem",
                                      }}
                                    />
                                  </IconButton>
                                  <IconButton
                                    size="small"
                                    onClick={() =>
                                      handleDownload(
                                        image.image_base64,
                                        image.prompt
                                      )
                                    }
                                  >
                                    <FaDownload
                                      style={{
                                        color: "var(--accent)",
                                        fontSize: "1rem",
                                      }}
                                    />
                                  </IconButton>
                                </Box>
                              </CardContent>
                            </Card>
                          </motion.div>
                        </Grid>
                      ))}
                </AnimatePresence>
              </Grid>
            </Box>

            {/* Footer Info */}
            <Typography
              variant="caption"
              sx={{
                mt: 4,
                display: "block",
                textAlign: "center",
                fontSize: "0.8rem",
                color: "var(--text-secondary)",
              }}
            >
              Devsy AI may generate varied results.{" "}
              {userPlan === "Free" ? (
                <>
                  Max {MAX_IMAGES_PER_DAY_FREE} images/day.{" "}
                  <a href="/pricing" style={{ color: "var(--accent)" }}>
                    Upgrade to Basic or Pro
                  </a>{" "}
                  for unlimited generation.
                </>
              ) : (
                "Unlimited generation."
              )}
            </Typography>
          </Container>

          {/* Image Detail Modal */}
          <Modal
            open={!!selectedImage}
            onClose={() => setSelectedImage(null)}
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <motion.div
              variants={modalVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              style={{
                background: "var(--card-bg)",
                borderRadius: "12px",
                boxShadow: "var(--glow)",
                maxWidth: "85vw",
                maxHeight: "85vh",
                overflowY: "auto",
                p: 3,
                position: "relative",
              }}
              className="glassmorphic"
            >
              {selectedImage && (
                <>
                  <IconButton
                    onClick={() => setSelectedImage(null)}
                    sx={{ position: "absolute", top: 8, right: 8 }}
                  >
                    <IoIosCloseCircleOutline
                      style={{ color: "var(--accent)", fontSize: "1.2rem" }}
                    />
                  </IconButton>
                  <img
                    src={selectedImage.image_base64}
                    alt={selectedImage.prompt}
                    style={{
                      width: "100%",
                      maxHeight: "50vh",
                      objectFit: "contain",
                      borderRadius: "10px",
                      marginBottom: "12px",
                    }}
                  />
                  <Typography
                    variant="h6"
                    sx={{
                      fontWeight: 600,
                      mb: 1.5,
                      fontSize: "1.1rem",
                      color: "var(--text-primary)",
                      margin: "20px",
                    }}
                  >
                    Image Details
                  </Typography>
                  <Typography
                    variant="body1"
                    sx={{
                      mb: 1,
                      fontSize: "0.9rem",
                      color: "var(--text-secondary)",
                      margin: "20px",
                    }}
                  >
                    <strong>Prompt:</strong> {selectedImage.prompt}
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      mb: 1,
                      fontSize: "0.85rem",
                      color: "var(--text-secondary)",
                      margin: "20px",
                    }}
                  >
                    <strong>Created:</strong>{" "}
                    {new Date(selectedImage.created_at).toLocaleString()}
                  </Typography>
                  <Box
                    sx={{
                      display: "flex",
                      gap: 1.5,
                      justifyContent: "center",
                      flexWrap: "wrap",
                      margin: "20px",
                    }}
                  >
                    <Button
                      variant="outlined"
                      startIcon={<FaRegCopy />}
                      sx={{
                        borderColor: "var(--accent)",
                        color: "var(--accent)",
                        fontSize: "0.85rem",
                        padding: "6px 12px",
                        "&:hover": {
                          borderColor: "var(--accent-hover)",
                          background: "var(--bg-secondary)",
                        },
                      }}
                      onClick={() => {
                        navigator.clipboard.writeText(selectedImage.prompt);
                        showSnackbar("Prompt copied!", "success");
                      }}
                    >
                      Copy Prompt
                    </Button>
                    <Button
                      variant="outlined"
                      startIcon={<FaRegThumbsUp />}
                      sx={{
                        borderColor: "var(--accent)",
                        color: "var(--accent)",
                        fontSize: "0.85rem",
                        padding: "6px 12px",
                        "&:hover": {
                          borderColor: "var(--accent-hover)",
                          background: "var(--bg-secondary)",
                        },
                      }}
                      onClick={() =>
                        showSnackbar("Thanks for your feedback!", "success")
                      }
                    >
                      Like
                    </Button>
                    <Button
                      variant="outlined"
                      startIcon={<FaRegThumbsDown />}
                      sx={{
                        borderColor: "var(--accent)",
                        color: "var(--accent)",
                        fontSize: "0.85rem",
                        padding: "6px 12px",
                        "&:hover": {
                          borderColor: "var(--accent-hover)",
                          background: "var(--bg-secondary)",
                        },
                      }}
                      onClick={() => showSnackbar("Feedback noted!", "success")}
                    >
                      Dislike
                    </Button>
                    <Button
                      variant="outlined"
                      startIcon={<FaDownload />}
                      sx={{
                        borderColor: "var(--accent)",
                        color: "var(--accent)",
                        fontSize: "0.85rem",
                        padding: "6px 12px",
                        "&:hover": {
                          borderColor: "var(--accent-hover)",
                          background: "var(--bg-secondary)",
                        },
                      }}
                      onClick={() =>
                        handleDownload(
                          selectedImage.image_base64,
                          selectedImage.prompt
                        )
                      }
                    >
                      Download
                    </Button>
                  </Box>
                </>
              )}
            </motion.div>
          </Modal>

          {/* Welcome Animation */}
          {showWelcome && <WelcomeAnimation onSkip={handleSkip} />}

          {/* Snackbar */}
          <Snackbar
            open={snackbarOpen}
            autoHideDuration={3000}
            onClose={handleSnackbarClose}
            anchorOrigin={{ vertical: "top", horizontal: "center" }}
          >
            <Alert
              onClose={handleSnackbarClose}
              severity={snackbarSeverity}
              sx={{ width: "100%" }}
            >
              {snackbarMessage}
            </Alert>
          </Snackbar>
          <ToastContainer />
        </Box>
      </Box>
      <SettingsModal
        isOpen={isSettingsModalOpen}
        user={user}
        onClose={closeSettingsModal}
      />
    </>
  );
};

export default ImageGen;
