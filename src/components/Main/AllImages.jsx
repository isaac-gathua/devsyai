import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Container,
  Grid,
  TextField,
  Typography,
  Box,
  Card,
  CardMedia,
  CardContent,
  Skeleton,
  Alert,
  Snackbar,
  CssBaseline,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemText,
  useMediaQuery,
  Modal,
  Button,
} from "@mui/material";
import {
  FaHome,
  FaImages,
  FaDollarSign,
  FaEnvelope,
  FaSignOutAlt,
  FaMoon,
  FaSun,
  FaSearch,
  FaRegCopy,
  FaRegThumbsUp,
  FaRegThumbsDown,
  FaArrowLeft,
  FaArrowRight,
  FaDownload,
} from "react-icons/fa";
import { AiFillHome } from "react-icons/ai";
import { motion, AnimatePresence } from "framer-motion";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import SettingsModal from "../modals/SettingsModal";
import { BsStars } from "react-icons/bs";
import { HiMiniBars3BottomLeft } from "react-icons/hi2";
import { IoIosCloseCircleOutline } from "react-icons/io";
import {
  MdOutlineChat,
  MdOutlineSettings,
} from "react-icons/md";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

// Custom Arrow Components
const PrevArrow = ({ className, style, onClick }) => (
  <IconButton
    className={className}
    sx={{
      position: "absolute",
      left: 16,
      top: "50%",
      transform: "translateY(-50%)",
      background: "var(--bg-secondary)",
      "&:hover": { background: "var(--accent-hover)" },
      zIndex: 1000,
    }}
    onClick={onClick}
  >
    <FaArrowLeft style={{ color: "var(--accent)", fontSize: "1.2rem" }} />
  </IconButton>
);

const NextArrow = ({ className, style, onClick }) => (
  <IconButton
    className={className}
    sx={{
      position: "absolute",
      right: 16,
      top: "50%",
      transform: "translateY(-50%)",
      background: "var(--bg-secondary)",
      "&:hover": { background: "var(--accent-hover)" },
      zIndex: 1000,
    }}
    onClick={onClick}
  >
    <FaArrowRight style={{ color: "var(--accent)", fontSize: "1.2rem" }} />
  </IconButton>
);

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

const AllImages = ({ user, isLoggedIn }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const isMobile = useMediaQuery("(max-width:600px)");
  const { theme, toggleTheme } = useThemeManager();
  const [images, setImages] = useState([]);
  const [filteredImages, setFilteredImages] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [fetchingImages, setFetchingImages] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState("success");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(null);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const openSettingsModal = () => setIsSettingsModalOpen(true);
  const closeSettingsModal = () => setIsSettingsModalOpen(false);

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

  // Fetch user images
  useEffect(() => {
    if (!isLoggedIn || !user) {
      showSnackbar("Please log in to view images!", "error");
      navigate("/auth/login");
      return;
    }
    const fetchImages = async () => {
      setFetchingImages(true);
      try {
        const response = await fetch(
          `https://auth.devsytech.com/get-user-images?userId=${user.id}`,
          {
            method: "GET",
            credentials: "include",
          }
        );
        if (response.ok) {
          const data = await response.json();
          if (data.success) {
            setImages(data.data);
            setFilteredImages(data.data);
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
  }, [isLoggedIn, user, navigate]);

  // Handle search
  useEffect(() => {
    const filtered = images.filter((image) =>
      image.prompt.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredImages(filtered);
  }, [searchQuery, images]);

  // Handle image download
  const handleDownload = async (imageData, prompt) => {
    try {
      const isBase64 = imageData.startsWith("data:image");
      let blob;

      if (isBase64) {
        const response = await fetch(imageData);
        blob = await response.blob();
      } else {
        const response = await fetch(imageData);
        blob = await response.blob();
      }

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${prompt.replace(/\s+/g, "_")}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      showSnackbar("Image downloaded successfully!", "success");
    } catch (error) {
      console.error("Error downloading image:", error);
      showSnackbar("Error downloading image!", "error");
    }
  };

  // Get image source
  const getImageSource = (image) => {
    return image.image_base64 || image.image_url || "";
  };

  // Animation variants for cards
  const cardVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
    exit: { opacity: 0, y: -30, transition: { duration: 0.2 } },
  };

  // Animation variants for modal
  const modalVariants = {
    hidden: { opacity: 0, scale: 0.8, rotateX: 20 },
    visible: { 
      opacity: 1, 
      scale: 1, 
      rotateX: 0,
      transition: { 
        duration: 0.5,
        ease: [0.6, -0.05, 0.01, 0.99]
      } 
    },
    exit: { 
      opacity: 0, 
      scale: 0.8, 
      rotateX: -20,
      transition: { duration: 0.3 } 
    },
  };

  // Slider settings
  const sliderSettings = {
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    initialSlide: selectedImageIndex || 0,
    afterChange: (index) => setSelectedImageIndex(index),
    adaptiveHeight: true,
    arrows: true,
    appendDots: (dots) => (
      <Box
        sx={{
          position: "absolute",
          bottom: 16,
          width: "100%",
          display: "flex",
          justifyContent: "center",
          "& .slick-dots li button:before": {
            color: "var(--accent)",
            fontSize: "12px",
          },
          "& .slick-dots li.slick-active button:before": {
            color: "var(--accent-hover)",
          },
        }}
      >
        <ul>{dots}</ul>
      </Box>
    ),
    prevArrow: <PrevArrow />,
    nextArrow: <NextArrow />,
  };

  return (
    <>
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
                <BsStars /> {" "} Devsy AI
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
                All Your Images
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
            {/* Search Bar */}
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
                label="Search images by prompt"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <FaSearch
                      style={{
                        color: "var(--text-area-color)",
                        marginRight: 6,
                        fontSize: "1rem",
                      }}
                    />
                  ),
                }}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "10px",
                    background: "var(--bg-secondary)",
                    color: "var(--text-area-color)",
                    fontSize: "0.9rem",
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
            </Box>

            {/* Image Grid Title */}
            <Typography
              variant="h6"
              sx={{
                fontWeight: 600,
                mb: 3,
                fontSize: { xs: "1rem", md: "1.1rem" },
                color: "var(--text-primary)",
              }}
            >
              All Images ({filteredImages.length})
            </Typography>

            {/* Scrollable Image Grid */}
            <Box
              sx={{
                maxHeight: {
                  xs: "calc(100vh - 350px)",
                  md: "calc(100vh - 350px)",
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
                    ? [...Array(12)].map((_, i) => (
                        <Grid item xs={6} sm={3} md={3} key={`skeleton-${i}`}>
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
                    : filteredImages.map((image, index) => (
                        <Grid item xs={6} sm={3} md={3} key={image.id}>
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
                              <CardMedia
                                component="img"
                                height="150"
                                image={getImageSource(image)}
                                alt={image.prompt}
                                sx={{
                                  objectFit: "cover",
                                  borderRadius: "12px 12px 0 0",
                                  cursor: "pointer",
                                }}
                                onClick={() => setSelectedImageIndex(index)}
                              />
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
                                        image.image_url || image.prompt
                                      );
                                      showSnackbar(
                                        image.image_url
                                          ? "Image URL copied!"
                                          : "Prompt copied!",
                                        "success"
                                      );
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
                                        getImageSource(image),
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
              Browse all your generated images.{" "}
              <a href="/pricing" style={{ color: "var(--accent)" }}>
                Upgrade to Premium
              </a>{" "}
              for more features.
            </Typography>
          </Container>

          {/* Full-Screen Image Slider Modal */}
          <Modal
            open={selectedImageIndex !== null}
            onClose={() => setSelectedImageIndex(null)}
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backdropFilter: "blur(5px)",
              backgroundColor: "rgba(0, 0, 0, 0.7)",
            }}
          >
            <motion.div
              variants={modalVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              style={{
                width: "100vw",
                height: "100vh",
                position: "relative",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: isMobile ? "16px" : "32px",
              }}
            >
              <IconButton
                onClick={() => setSelectedImageIndex(null)}
                sx={{
                  position: "absolute",
                  top: 16,
                  right: 16,
                  zIndex: 1000,
                  background: "var(--bg-secondary)",
                  "&:hover": { background: "var(--accent-hover)" },
                }}
              >
                <IoIosCloseCircleOutline
                  style={{ color: "var(--accent)", fontSize: "1.5rem" }}
                />
              </IconButton>
              <Box
                sx={{
                  width: "100%",
                  maxWidth: isMobile ? "90vw" : "80vw",
                  maxHeight: "90vh",
                  "& .slick-slide img": {
                    width: "100%",
                    height: "auto",
                    maxHeight: "80vh",
                    objectFit: "contain",
                    borderRadius: "12px",
                    boxShadow: "0 8px 24px rgba(0,0,0,0.3)",
                  },
                }}
              >
                <Slider {...sliderSettings}>
                  {filteredImages.map((image, index) => (
                    <motion.div
                      key={image.id}
                      initial={{ opacity: 0, scale: 0.95, rotateY: 10 }}
                      animate={{ opacity: 1, scale: 1, rotateY: 0 }}
                      exit={{ opacity: 0, scale: 0.95, rotateY: -10 }}
                      transition={{ duration: 0.4, ease: "easeInOut" }}
                    >
                      <img
                        src={getImageSource(image)}
                        alt={`Slide ${index}`}
                        style={{
                          width: "100%",
                          height: "auto",
                          maxHeight: "80vh",
                          objectFit: "contain",
                          borderRadius: "12px",
                        }}
                      />
                    </motion.div>
                  ))}
                </Slider>
              </Box>
            </motion.div>
          </Modal>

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
        isLoggedIn={isLoggedIn}
        onClose={closeSettingsModal}
      />
    </>
  );
};

export default AllImages;