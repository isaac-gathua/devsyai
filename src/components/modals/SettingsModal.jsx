import React, { useState, useEffect, Component } from "react";
import Modal from "react-modal";
import { toast, ToastContainer } from "react-toastify";
import "./SettingsModal.css";
import CardPopup from "../modals/CardPopup.jsx";
import {
  Snackbar,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  TableSortLabel,
  Paper,
  IconButton,
  Tooltip,
  Link,
  Box,
  Button,
  styled,
} from "@mui/material";
import { FiCopy, FiTrash2 } from "react-icons/fi";
import { Link as RouterLink, useNavigate, useLocation } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faEye,
  faEyeSlash,
  faArrowLeft,
} from "@fortawesome/free-solid-svg-icons";
import { FaChevronRight, FaTimes } from "react-icons/fa";

Modal.setAppElement("#root");

// **Error Boundary Component**
class ErrorBoundary extends Component {
  state = { hasError: false, error: null };

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: "20px", color: "var(--text-primary)" }}>
          <p>Something went wrong displaying the shared links.</p>
          <p>Please try refreshing the page or contact support.</p>
        </div>
      );
    }
    return this.props.children;
  }
}

// **Styled Components for SharedLinksTable**
const StyledTableContainer = styled(TableContainer)(({ theme }) => ({
  margin: theme.spacing(2),
  borderRadius: theme.shape.borderRadius,
  boxShadow: theme.shadows[3],
  [theme.breakpoints.down("sm")]: {
    margin: theme.spacing(1),
  },
}));

const StyledTableCell = styled(TableCell)(({ theme }) => ({
  fontWeight: 500,
  color: "var(--text-primary)",
  [theme.breakpoints.down("sm")]: {
    padding: theme.spacing(1),
    fontSize: "0.8rem",
  },
}));

const StyledTableRow = styled(TableRow)(({ theme }) => ({
  "&:nth-of-type(odd)": {
    backgroundColor: theme.palette.action.hover,
  },
  "&:hover": {
    backgroundColor: theme.palette.action.selected,
  },
}));

// **SharedLinksTable Component**
const SharedLinksTable = ({
  sharedLinks,
  copyToClipboard,
  deleteShareLink,
  trimLink,
}) => {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [order, setOrder] = useState("asc");
  const [orderBy, setOrderBy] = useState("linkId");

  const handleSort = (property) => () => {
    const isAsc = orderBy === property && order === "asc";
    setOrder(isAsc ? "desc" : "asc");
    setOrderBy(property);
  };

  const sortedLinks = [...sharedLinks].sort((a, b) => {
    if (orderBy === "date") {
      return order === "asc"
        ? new Date(a.date) - new Date(b.date)
        : new Date(b.date) - new Date(a.date);
    }
    const aValue = String(a[orderBy] ?? "");
    const bValue = String(b[orderBy] ?? "");
    return order === "asc"
      ? aValue.localeCompare(bValue)
      : bValue.localeCompare(aValue);
  });

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  return (
    <StyledTableContainer sx={{ background: "transparent" }} component={Paper}>
      <Table
        sx={{
          minWidth: { xs: 300, sm: 650 },
          color: "var(--text-primary)",
          background: "transparent",
        }}
        aria-label="shared links table"
      >
        <TableHead style={{ color: "var(--text-primary)" }}>
          <TableRow style={{ color: "var(--text-primary)" }}>
            <StyledTableCell>
              <TableSortLabel
                active={orderBy === "linkId"}
                direction={orderBy === "linkId" ? order : "asc"}
                onClick={handleSort("linkId")}
                style={{ color: "var(--text-primary)" }}
              >
                Link ID
              </TableSortLabel>
            </StyledTableCell>
            <StyledTableCell>
              <TableSortLabel
                active={orderBy === "conversationId"}
                direction={orderBy === "conversationId" ? order : "asc"}
                onClick={handleSort("conversationId")}
              >
                Conversation ID
              </TableSortLabel>
            </StyledTableCell>
            <StyledTableCell>Share Link</StyledTableCell>
            <StyledTableCell>
              <TableSortLabel
                active={orderBy === "date"}
                direction={orderBy === "date" ? order : "asc"}
                onClick={handleSort("date")}
              >
                Date Created
              </TableSortLabel>
            </StyledTableCell>
            <StyledTableCell>Actions</StyledTableCell>
          </TableRow>
        </TableHead>
        <TableBody style={{ color: "var(--text-primary)" }}>
          {sortedLinks
            .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
            .map((link) => (
              <StyledTableRow key={link.linkId}>
                <StyledTableCell>{link.linkId}</StyledTableCell>
                <StyledTableCell>{link.conversationId}</StyledTableCell>
                <StyledTableCell>
                  <Link
                    href={link.shareLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={link.shareLink}
                    sx={{ textDecoration: "none", color: "primary.main" }}
                  >
                    {trimLink(link.shareLink)}
                  </Link>
                </StyledTableCell>
                <StyledTableCell>
                  {new Date(link.date).toLocaleString()}
                </StyledTableCell>
                <StyledTableCell>
                  <Box sx={{ display: "flex", gap: 1 }}>
                    <Tooltip title="Copy Link">
                      <IconButton
                        color="primary"
                        onClick={() => copyToClipboard(link.shareLink)}
                        sx={{ fontSize: "1.2rem" }}
                      >
                        <FiCopy />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete Link">
                      <IconButton
                        color="error"
                        onClick={() => deleteShareLink(link.conversationId)}
                        sx={{ fontSize: "1.2rem" }}
                      >
                        <FiTrash2 />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </StyledTableCell>
              </StyledTableRow>
            ))}
        </TableBody>
      </Table>
      <TablePagination
        style={{ color: "var(--text-primary)" }}
        rowsPerPageOptions={[5, 10, 25]}
        component="div"
        count={sharedLinks.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        sx={{
          ".MuiTablePagination-selectLabel, .MuiTablePagination-displayedRows":
            {
              fontSize: { xs: "0.8rem", sm: "1rem" },
            },
        }}
      />
    </StyledTableContainer>
  );
};

// **SettingsModal Component**
const SettingsModal = ({ isOpen, onClose, user }) => {
  const [activeTab, setActiveTab] = useState("profile");
  const [loadingUser, setLoadingUser] = useState(true);
  const [language, setLanguage] = useState("System");
  const [theme, setTheme] = useState("System");
  const [phone, setPhone] = useState("-");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmNewPassword, setShowConfirmNewPassword] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isInfoModalOpen, setIsInfoModalOpen] = useState(false);
  const [isAddInfoModalOpen, setIsAddInfoModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [sharedLinks, setSharedLinks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [savedInfo, setSavedInfo] = useState([]);
  const [newInfo, setNewInfo] = useState("");
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState("success");

  const navigate = useNavigate();
  const location = useLocation();

  // **Sync activeTab with URL hash**
  useEffect(() => {
    const hash = location.hash;
    if (isOpen && !hash.startsWith("#settings")) {
      // When modal opens without a settings hash, set it to #settings
      navigate({ hash: "settings" });
    }
    if (hash.startsWith("#settings/")) {
      const tab = hash.split("/")[1];
      const validTabs = [
        "general",
        "profile",
        "saved-info",
        "share-links",
        "security",
        "about",
        "subscription",
      ];
      if (validTabs.includes(tab)) {
        setActiveTab(tab);
      } else {
        setActiveTab("profile");
        navigate({ hash: "settings" });
      }
    } else if (hash === "#settings") {
      setActiveTab("profile");
    }
  }, [location.hash, isOpen, history]);

  // **Update hash when modal closes**
  const handleClose = () => {
    navigate({ hash: "" });
    onClose();
  };

  const showSnackbar = (message, severity) => {
    setSnackbarMessage(message);
    setSnackbarSeverity(severity);
    setSnackbarOpen(true);
  };

  const handleSnackbarClose = (event, reason) => {
    if (reason === "clickaway") return;
    setSnackbarOpen(false);
  };

  const maxChars = 300;
  const isChangePasswordButtonDisabled =
    !currentPassword || !newPassword || !confirmNewPassword;

  const handleDeleteAccount = () => {
    showSnackbar(
      "Your account must be at least 1 month old for deletion!",
      "error"
    );
  };

  const handleChangePassword = () => {
    if (!currentPassword || !newPassword || !confirmNewPassword) {
      showSnackbar("Please fill in all password fields.", "error");
      return;
    }

    if (newPassword !== confirmNewPassword) {
      showSnackbar("New passwords do not match.", "error");
      return;
    }

    const passwordValidationResult = validatePasswordStrength(newPassword);
    if (passwordValidationResult) {
      showSnackbar(passwordValidationResult, "error");
      return;
    }

    fetch("https://auth.devsytech.com/change-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword }),
      credentials: "include",
    })
      .then((response) => response.json())
      .then((data) => {
        if (data.success) {
          showSnackbar(data.message, "success");
          setCurrentPassword("");
          setNewPassword("");
          setConfirmNewPassword("");
        } else {
          showSnackbar(data.message, "error");
        }
      })
      .catch(() => {
        showSnackbar("Failed to change password. Please try again.", "error");
      });
  };

  const validatePasswordStrength = (password) => {
    if (password.length < 8)
      return "Password must be at least 8 characters long.";
    if (!/[a-z]/.test(password))
      return "Password must contain at least one lowercase letter.";
    if (!/[A-Z]/.test(password))
      return "Password must contain at least one uppercase letter.";
    if (!/[0-9]/.test(password))
      return "Password must contain at least one number.";
    if (!/[^a-zA-Z0-9]/.test(password))
      return "Password must contain at least one special character (e.g., !@#$%^&*).";
    return null;
  };

  const handleDeleteChats = () => {
    setIsDeleteModalOpen(true);
  };

  const handleShowModalinfo = () => {
    setIsInfoModalOpen(true);
  };

  const handleShowModalAddinfo = () => {
    setIsAddInfoModalOpen(true);
    if (savedInfo.length > 0) setNewInfo(savedInfo[0].info);
  };

  const fetchSavedInfo = async () => {
    if (!user?.id) return;
    try {
      const response = await fetch(`https://auth.devsytech.com/get_saved_info?userId=${user.id}`, {
        method: "GET",
        credentials: "include",
      });
      const data = await response.json();
      if (data.success) setSavedInfo(data.data || []);
    } catch (error) {
      console.error("Error fetching saved info:", error);
    }
  };

  const handleSaveInfo = async () => {
    if (!user?.id) {
      showSnackbar("User not logged in", "error");
      return;
    }

    if (newInfo.length > maxChars) {
      showSnackbar("Info cannot exceed 300 characters", "error");
      return;
    }

    try {
      const response = await fetch("https://auth.devsytech.com/save_info", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id, info: newInfo }),
        credentials: "include",
      });

      const data = await response.json();
      if (data.success) {
        showSnackbar(data.message, "success");
        setSavedInfo(data.data);
        setIsAddInfoModalOpen(false);
        await fetchSavedInfo();
      } else {
        showSnackbar(data.message, "error");
      }
    } catch (error) {
      console.error("Error saving info:", error);
      showSnackbar("Failed to save info", "error");
    }
  };

  const confirmDeleteChats = () => {
    setIsDeleting(true);
    fetch("https://auth.devsytech.com/delete-chats", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: user?.id }),
      credentials: "include",
    })
      .then((response) => response.json())
      .then((data) => {
        setIsDeleting(false);
        setIsDeleteModalOpen(false);
        if (data.success) {
          showSnackbar("All chats have been deleted successfully.", "success");
        } else {
          showSnackbar(data.message || "Failed to delete chats.", "error");
        }
      })
      .catch((error) => {
        console.error("Error deleting chats:", error);
        setIsDeleting(false);
        setIsDeleteModalOpen(false);
        showSnackbar("Failed to delete chats. Please try again.", "error");
      });
  };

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

  const handleThemeChange = (e) => {
    const newTheme = e.target.value;
    setTheme(newTheme);
    applyTheme(newTheme);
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
      if (theme === "System") applyTheme("System");
    };
    mediaQuery.addEventListener("change", handleSystemThemeChange);
    return () =>
      mediaQuery.removeEventListener("change", handleSystemThemeChange);
  }, []);

  useEffect(() => {
    if (user) {
      if (activeTab === "share-links") fetchSharedLinks(user.id);
      if (activeTab === "saved-info") fetchSavedInfo();
    }
  }, [user, activeTab]);

  const fetchSharedLinks = async (userId) => {
    setLoading(true);
    try {
      const response = await fetch(`https://auth.devsytech.com/shared-links?userId=${userId}`, {
        method: "GET",
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to fetch shared links");
      const data = await response.json();
      if (data.success) {
        setSharedLinks(data.data);
      } else {
        throw new Error(data.message || "Error fetching shared links");
      }
    } catch (error) {
      console.error("Error fetching shared links:", error);
      showSnackbar("Failed to load shared links.", "error");
      setSharedLinks([]);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (link) => {
    navigator.clipboard.writeText(link);
    showSnackbar("Link copied to clipboard!", "success");
  };

  const deleteShareLink = async (chatId) => {
    try {
      const response = await fetch("https://auth.devsytech.com/delete-share-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chatId }),
      });
      const result = await response.json();
      if (response.ok && result.success) {
        showSnackbar("Share link deleted successfully!", "success");
        await fetchSharedLinks(user.id);
      } else {
        throw new Error(result.message || "Failed to delete share link");
      }
    } catch (error) {
      console.error("Error deleting share link:", error);
      showSnackbar("Failed to delete share link.", "error");
    }
  };

  const trimLink = (link) => {
    const maxLength = 30;
    if (link.length <= maxLength) return link;
    return `${link.substring(0, maxLength - 3)}...`;
  };

  const name = user?.name ?? "";
  const email = user?.email ?? "";

  const handleBack = () => {
    navigate({ hash: "settings" });
  };

  return (
    <>
      <Modal
        isOpen={isOpen}
        onRequestClose={handleClose}
        className="settings-modal-content"
        overlayClassName="modal-overlay"
        ariaHideApp={false}
      >
        <div className="settings-header">
          <h2>Settings</h2>
          <button className="close-icon" onClick={handleClose}>
            <FaTimes />
          </button>
        </div>

        <div className="settings-container">
          {/* **Desktop Sidebar** */}
          <div className="settings-tabs desktop-only">
            <button
              className={`tab-button ${
                activeTab === "general" ? "active" : ""
              }`}
              onClick={() => navigate({ hash: "settings/general" })}
            >
              General
            </button>
            <button
              className={`tab-button ${
                activeTab === "profile" ? "active" : ""
              }`}
              onClick={() => navigate({ hash: "settings/profile" })}
            >
              Profile
            </button>

            <button
              className={`tab-button ${
                activeTab === "saved-info" ? "active" : ""
              }`}
              onClick={() => navigate({ hash: "settings/saved-info" })}
            >
              Saved Info
            </button>
            <button
              className={`tab-button ${
                activeTab === "share-links" ? "active" : ""
              }`}
              onClick={() => navigate({ hash: "settings/share-links" })}
            >
              Shared Links
            </button>
            <button
              className={`tab-button ${
                activeTab === "security" ? "active" : ""
              }`}
              onClick={() => navigate({ hash: "settings/security" })}
            >
              Security
            </button>
            <button
              className={`tab-button ${activeTab === "about" ? "active" : ""}`}
              onClick={() => navigate({ hash: "settings/about" })}
            >
              About
            </button>
            <button
              className={`tab-button ${
                activeTab === "subscription" ? "active" : ""
              }`}
              onClick={() => navigate({ hash: "settings/subscription" })}
            >
              Subscription
            </button>
          </div>

          <div className="settings-content">
            {/* **Mobile Combined General and Profile Tab (Default)** */}
            {activeTab === "profile" && (
              <div className="profile-tab mobile-tab">
                <div className="mobile-tab-header mobile-only">
                  <h3>Settings</h3>
                </div>
                {user.plan === "Free" ? (
                  <> </>
                ) : (
                  <>
                    <div className="thankyou-card">
                      <p style={{ fontSize: "1.2rem" }}>
                        ✨ Thank you for being a <b>Devsy AI {user.plan}</b>{" "}
                        user! Your support helps us create amazing experiences.
                        ✨
                      </p>
                    </div>
                  </>
                )}

                {/* General Content (Visible on Mobile) */}
                <div id="mobile-content-settings">
                  <div className="general-tab">
                    <div className="settings-group">
                      <div className="settings-item">
                        <div className="profile-row">
                          <div className="select-container">
                            <label htmlFor="theme">Theme</label>
                            <div className="custom-select">
                              <select
                                id="theme"
                                value={theme}
                                onChange={handleThemeChange}
                              >
                                <option value="System">System</option>
                                <option value="Light">Light</option>
                                <option value="Dark">Dark</option>
                              </select>
                              <span className="select-arrow">▼</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="settings-item">
                        <div className="profile-row">
                          <div className="select-container">
                            <label htmlFor="language">Language</label>
                            <div className="custom-select">
                              <select
                                id="language"
                                value={language}
                                onChange={(e) => setLanguage(e.target.value)}
                              >
                                <option value="System">Auto-detect</option>
                              </select>
                              <span className="select-arrow">▼</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    {user.plan === "Free" ? (
                      <div
                        className="promo-card"
                        style={{
                          marginRight: "20px",
                          padding: " 16px 20px",
                        }}
                      >
                        <h3 className="promo-card__title">
                          Unlock more with Basic
                        </h3>
                        <p className="promo-card__description">
                          Devsy AI Basic gives you higher limits, smarter
                          models, and image generation.
                        </p>

                        <button
                          className="promo-card__action-button"
                          onClick={() => navigate("/pricing")}
                        >
                          Get Basic
                        </button>
                      </div>
                    ) : (
                      <></>
                    )}
                  </div>
                </div>

                {/* Profile Content
               
                  <div className="settings-item">
                    <div className="profile-row action-row">
                      <label style={{ color: "var(--text-primary)", fontSize: "1.8rem" }}>
                       Profile
                      </label>
                      <div className="action-buttons">
                        <button
                          className="add-button"
                          onClick={handleDeleteChats}
                        >
                          Edit
                        </button>
                      </div>
                    </div>
                </div> */}

                <div className="settings-group">
                  <div className="settings-item">
                    <div className="profile-row">
                      <div className="profile-label">Name</div>
                      <div className="profile-value right-aligned">{name}</div>
                    </div>
                  </div>
                  <div className="settings-item">
                    <div className="profile-row">
                      <div className="profile-label">Email address</div>
                      <div className="profile-value right-aligned">{email}</div>
                    </div>
                  </div>
                  <div className="settings-item">
                    <div className="profile-row">
                      <div className="profile-label">Phone number</div>
                      <div className="profile-value right-aligned">{phone}</div>
                    </div>
                  </div>
                </div>

                {/* Navigation to Other Tabs (Mobile Only) */}
                <div className="settings-group mobile-only">
                  <div className="settings-item" style={{ cursor: "pointer" }}>
                    <div
                      className="profile-row"
                      onClick={() => navigate({ hash: "settings/saved-info" })}
                    >
                      <div className="profile-label">Saved Info </div>{" "}
                      <FaChevronRight />
                    </div>
                  </div>
                  <div className="settings-item" style={{ cursor: "pointer" }}>
                    <div
                      className="profile-row"
                      onClick={() => navigate({ hash: "settings/share-links" })}
                    >
                      <div className="profile-label">Shared Links</div>{" "}
                      <FaChevronRight />
                    </div>
                  </div>
                  <div className="settings-item" style={{ cursor: "pointer" }}>
                    <div
                      className="profile-row"
                      onClick={() => navigate({ hash: "settings/security" })}
                    >
                      <div className="profile-label">Security</div>{" "}
                      <FaChevronRight />
                    </div>
                  </div>
                  <div className="settings-item" style={{ cursor: "pointer" }}>
                    <div
                      className="profile-row"
                      onClick={() => navigate({ hash: "settings/about" })}
                    >
                      <div className="profile-label">About</div>{" "}
                      <FaChevronRight />
                    </div>
                  </div>
                  <div className="settings-item" style={{ cursor: "pointer" }}>
                    <div
                      className="profile-row"
                      onClick={() =>
                        navigate({ hash: "settings/subscription" })
                      }
                    >
                      <div className="profile-label">Subscription</div>{" "}
                      <FaChevronRight />
                    </div>
                  </div>
                </div>
                <div className="settings-group">
                  <div className="settings-item">
                    <div className="profile-row action-row">
                      <label style={{ color: "var(--text-primary)" }}>
                        Delete all chats
                      </label>
                      <div className="action-buttons">
                        <button
                          className="delete-button"
                          onClick={handleDeleteChats}
                        >
                          Delete all
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="settings-item">
                    <div className="profile-row action-row">
                      <label style={{ color: "var(--text-primary)" }}>
                        Log out on this device
                      </label>
                      <div className="action-buttons">
                        <RouterLink to="/logout">
                          <button className="secondary-button">Log out</button>
                        </RouterLink>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="settings-group">
                  <div className="settings-item">
                    <div className="profile-row">
                      <div className="profile-label">Delete account</div>
                      <div className="profile-value right-aligned">
                        <button
                          className="delete-btn right-aligned-btn"
                          onClick={handleDeleteAccount}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* **General Tab (Desktop Only)** */}
            {activeTab === "general" && (
              <div className="general-tab">
                <div className="settings-group">
                  <div className="settings-item">
                    <div className="profile-row">
                      <div className="select-container">
                        <label htmlFor="theme">Theme</label>
                        <div className="custom-select">
                          <select
                            id="theme"
                            value={theme}
                            onChange={handleThemeChange}
                          >
                            <option value="System">System</option>
                            <option value="Light">Light</option>
                            <option value="Dark">Dark</option>
                          </select>
                          <span className="select-arrow">▼</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="settings-item">
                    <div className="profile-row">
                      <div className="select-container">
                        <label htmlFor="language">Language</label>
                        <div className="custom-select">
                          <select
                            id="language"
                            value={language}
                            onChange={(e) => setLanguage(e.target.value)}
                          >
                            <option value="System">Auto-detect</option>
                          </select>
                          <span className="select-arrow">▼</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="settings-group">
                  <div className="settings-item">
                    <div className="profile-row action-row">
                      <label style={{ color: "var(--card-text-color)" }}>
                        Delete all chats
                      </label>
                      <div className="action-buttons">
                        <button
                          className="delete-button"
                          onClick={handleDeleteChats}
                        >
                          Delete all
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="settings-item">
                    <div className="profile-row action-row">
                      <label style={{ color: "var(--card-text-color)" }}>
                        Log out on this device
                      </label>
                      <div className="action-buttons">
                        <RouterLink to="/logout">
                          <button className="secondary-button">Log out</button>
                        </RouterLink>
                      </div>
                    </div>
                  </div>
                </div>
                {user.plan === "Free" ? (
                  <div
                    className="promo-card"
                    style={{
                      marginRight: "20px",
                      padding: " 16px 20px",
                    }}
                  >
                    <h3 className="promo-card__title">
                      Unlock more with Basic
                    </h3>
                    <p className="promo-card__description">
                      Devsy AI Basic gives you higher limits, smarter models,
                      and image generation.
                    </p>

                    <button
                      className="promo-card__action-button"
                      onClick={() => navigate("/pricing")}
                    >
                      Get Basic
                    </button>
                  </div>
                ) : (
                  <></>
                )}
              </div>
            )}

            {/* **Saved Info Tab** */}
            {activeTab === "saved-info" && (
              <div className="saved-info-tab mobile-tab">
                <div className="mobile-tab-header mobile-only">
                  <button className="back-icon" onClick={handleBack}>
                    <FontAwesomeIcon icon={faArrowLeft} />
                  </button>
                  <h3>Saved Info</h3>
                </div>
                <div
                  style={{
                    backgroundColor: "#d9edf7",
                    border: "1px solid #bce8f1",
                    color: "#31708f",
                    padding: "10px",
                    borderRadius: "5px",
                    margin: "10px 0",
                    marginLeft: "20px",
                    marginRight: "20px",
                  }}
                >
                  <strong style={{ fontWeight: "bold" }}>Info! </strong>
                  <span style={{ fontSize: "14px" }}>
                    This feature is coming soon to your account.
                  </span>
                </div>
                <div className="settings-group">
                  <div className="settings-item">
                    <div className="saved-info-container">
                      <div className="saved-info-header">
                        <div className="saved-info-title">
                          <br />
                          Info you asked Devsy AI to save (System Instructions)
                        </div>
                        <div className="saved-info-toggle">
                          <div className="toggle-switch off disabled"></div>
                        </div>
                      </div>
                      <div
                        className="saved-info-description"
                        style={{ color: "var(--card-text-color)" }}
                      >
                        Share info about your life and preferences to get more
                        helpful and personalized responses. Add new info here or
                        ask Devsy AI to remember something during a chat.
                      </div>
                      <div className="saved-info-actions">
                        <button
                          className="add-button"
                          onClick={handleShowModalAddinfo}
                        >
                          + Add/Edit
                        </button>
                        <button
                          className="show-examples-button"
                          onClick={handleShowModalinfo}
                        >
                          Show examples
                        </button>
                      </div>
                      {loadingUser ? (
                        <div className="skeleton-container">
                          <div className="skeleton-item"></div>
                          <div className="skeleton-item"></div>
                        </div>
                      ) : savedInfo.length > 0 ? (
                        <div
                          className="saved-info-list"
                          style={{ color: "var(--card-text-color)" }}
                        >
                          {savedInfo.map((item) => (
                            <div
                              key={item.info_id}
                              className="ayasaved-info-item"
                            >
                              <p>{item.info}</p>
                              <small>
                                {new Date(item.date).toLocaleString()}
                              </small>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="saved-info-empty-state">
                          You haven't asked Devsy AI to save anything about you
                          yet
                        </div>
                      )}
                    </div>
                    <br />
                  </div>
                </div>
              </div>
            )}

            {/* **Shared Links Tab** */}
            {activeTab === "share-links" && (
              <div className="share-links-tab mobile-tab">
                <div className="mobile-tab-header mobile-only">
                  <button className="back-icon" onClick={handleBack}>
                    <FontAwesomeIcon icon={faArrowLeft} />
                  </button>
                  <h3 style={{ color: "var(--text-primary)" }}>Shared Links</h3>
                </div>
                <div className="settings-item">
                  {loading ? (
                    <div
                      className="skeleton-table"
                      style={{ color: "var(--text-primary)", margin: "20px" }}
                    >
                      <div className="skeleton-row">
                        <div className="skeleton-cell"></div>
                        <div className="skeleton-cell"></div>
                        <div className="skeleton-cell"></div>
                        <div className="skeleton-cell"></div>
                        <div className="skeleton-cell"></div>
                      </div>
                      <div className="skeleton-row">
                        <div className="skeleton-cell"></div>
                        <div className="skeleton-cell"></div>
                        <div className="skeleton-cell"></div>
                        <div className="skeleton-cell"></div>
                        <div className="skeleton-cell"></div>
                      </div>
                    </div>
                  ) : sharedLinks.length === 0 ? (
                    <center>
                      <p style={{ color: "var(--text-primary)" }}>
                        No shared links found.
                      </p>
                    </center>
                  ) : (
                    <ErrorBoundary>
                      <SharedLinksTable
                        sharedLinks={sharedLinks}
                        copyToClipboard={copyToClipboard}
                        deleteShareLink={deleteShareLink}
                        trimLink={trimLink}
                      />
                    </ErrorBoundary>
                  )}
                </div>
              </div>
            )}

            {/* **Security Tab** */}
            {activeTab === "security" && (
              <div className="security-tab mobile-tab">
                <div className="mobile-tab-header mobile-only">
                  <button className="back-icon" onClick={handleBack}>
                    <FontAwesomeIcon icon={faArrowLeft} />
                  </button>
                  <h3>Security</h3>
                </div>
                <div className="settings-item">
                  <div className="password-input-container">
                    <label
                      htmlFor="currentPassword"
                      style={{ color: "var(--text-primary)" }}
                    >
                      Current password
                    </label>
                    <div className="password-input-container">
                      <input
                        type={showCurrentPassword ? "text" : "password"}
                        id="currentPassword"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                      />
                      <button
                        type="button"
                        className="password-toggle-icon"
                        onClick={() =>
                          setShowCurrentPassword(!showCurrentPassword)
                        }
                      >
                        <FontAwesomeIcon
                          icon={showCurrentPassword ? faEyeSlash : faEye}
                        />
                      </button>
                    </div>
                  </div>
                  <div className="password-input-container">
                    <label
                      htmlFor="newPassword"
                      style={{ color: "var(--text-primary)" }}
                    >
                      New password
                    </label>
                    <div className="password-input-container">
                      <input
                        type={showNewPassword ? "text" : "password"}
                        id="newPassword"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                      />
                      <button
                        type="button"
                        className="password-toggle-icon"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                      >
                        <FontAwesomeIcon
                          icon={showNewPassword ? faEyeSlash : faEye}
                        />
                      </button>
                    </div>
                  </div>
                  <div className="password-input-container">
                    <label
                      htmlFor="confirmNewPassword"
                      style={{ color: "var(--text-primary)" }}
                    >
                      Confirm new password
                    </label>
                    <div className="password-input-container">
                      <input
                        type={showConfirmNewPassword ? "text" : "password"}
                        id="confirmNewPassword"
                        value={confirmNewPassword}
                        onChange={(e) => setConfirmNewPassword(e.target.value)}
                      />
                      <button
                        type="button"
                        className="password-toggle-icon"
                        onClick={() =>
                          setShowConfirmNewPassword(!showConfirmNewPassword)
                        }
                      >
                        <FontAwesomeIcon
                          icon={showConfirmNewPassword ? faEyeSlash : faEye}
                        />
                      </button>
                    </div>
                  </div>
                  <div className="settings-item">
                    <button
                      className={`save-btn ${
                        isChangePasswordButtonDisabled ? "disabled" : ""
                      }`}
                      onClick={handleChangePassword}
                      disabled={isChangePasswordButtonDisabled}
                    >
                      Change password
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* **About Tab** */}
            {activeTab === "about" && (
              <div className="about-tab mobile-tab">
                <div className="mobile-tab-header mobile-only">
                  <button className="back-icon" onClick={handleBack}>
                    <FontAwesomeIcon icon={faArrowLeft} />
                  </button>
                  <h3>About</h3>
                </div>
                <div className="settings-group">
                  <div className="settings-item">
                    <h4>About Devsy AI</h4>
                    <div className="about-content">
                      <p>
                        Devsy AI is an advanced artificial intelligence platform
                        designed to assist users in various tasks, from
                        answering questions to providing personalized
                        recommendations. Our mission is to make AI accessible
                        and helpful for everyone, enhancing productivity and
                        creativity.
                      </p>
                      <p>
                        Built with cutting-edge technology, Devsy AI leverages
                        natural language processing to deliver accurate and
                        context-aware responses. Whether you're looking for
                        coding assistance, planning a trip, or simply exploring
                        new ideas, Devsy AI is here to help.
                      </p>
                    </div>
                  </div>
                </div>
                <div className="settings-group">
                  <div className="settings-item">
                    <div className="profile-row">
                      <div className="profile-label">Email</div>
                      <div className="profile-value right-aligned">
                        <a
                          href="mailto:support@devsytech.com"
                          className="view-link"
                        >
                          support@devsytech.com
                        </a>
                      </div>
                    </div>
                  </div>
                  <div className="settings-item">
                    <div className="profile-row">
                      <div className="profile-label">Website</div>
                      <div className="profile-value right-aligned">
                        <a
                          href="https://devsytech.com"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="view-link"
                        >
                          devsytech.com
                        </a>
                      </div>
                    </div>
                  </div>
                  <div className="settings-item">
                    <div className="profile-row">
                      <div className="profile-label">Contact Us</div>
                      <div className="profile-value right-aligned">
                        <a
                          href="https://devsytech.com/contact-us"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="view-link"
                        >
                          devsytech.com
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="settings-group">
                  <div className="settings-item">
                    <div className="profile-row">
                      <div className="profile-label">Privacy Policy</div>
                      <div className="profile-value right-aligned">
                        <a
                          href="https://devsytech.com/legal/privacy-policy"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="view-link"
                        >
                          View
                        </a>
                      </div>
                    </div>
                  </div>
                  <div className="settings-item">
                    <div className="profile-row">
                      <div className="profile-label">Terms of Use</div>
                      <div className="profile-value right-aligned">
                        <a
                          href="https://devsytech.com/legal/terms-of-use"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="view-link"
                        >
                          View
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "subscription" && (
              <div className="about-tab mobile-tab">
                <div className="mobile-tab-header mobile-only">
                  <button className="back-icon" onClick={handleBack}>
                    <FontAwesomeIcon icon={faArrowLeft} />
                  </button>
                  <h3>Subscription</h3>
                </div>
                <div className="settings-group">
                  {user.plan === "Free" ? (
                    <>
                      <div className="settings-item">
                        <div className="profile-row">
                          <div className="profile-label">Upgrade to Basic</div>
                          <div className="profile-value right-aligned">
                            <Button
                              variant="contained"
                              color="primary"
                              sx={{
                                borderRadius: "20px",
                                textTransform: "none",
                              }}
                              onClick={() => navigate("/pricing")}
                            >
                              Upgrade
                            </Button>
                          </div>
                        </div>
                      </div>
                      <div className="about-content">
                        <p>Get everything in Free, and more.</p>
                        <p>
                          <ul>
                            <li>✔️ Unlimited prompts/month</li>
                            <li>✔️ Access to advanced text generation model</li>
                            <li>✔️ Custom output formatting</li>
                            <li>✔️ Priority support</li>
                            <li>✔️ Unlimitted Image generation</li>
                            <li>✔️ Higher limits</li>
                            <li>✔️ Smarter models</li>
                          </ul>
                        </p>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="settings-item">
                        <div className="profile-row">
                          <div className="profile-label">Current Plan</div>
                          <div className="profile-value right-aligned">
                            Devsy AI{" "}
                            {user.plan === "Pro" ? "Unlimited" : "Basic"}
                          </div>
                        </div>
                        <div className="about-content">
                          <div className="profile-row">
                            <div className="profile-label">
                              Manage Subscription
                            </div>
                            <div className="profile-value right-aligned">
                              <Button
                                variant="contained"
                                color="primary"
                                sx={{
                                  borderRadius: "20px",
                                  textTransform: "none",
                                }}
                                onClick={() =>
                                  (window.location.href =
                                    "/manage-subscription")
                                }
                              >
                                Manage
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="settings-item">
                        <div className="profile-row">
                          <div className="about-content">
                            <p><b>Your Current Benefits.</b></p>
                            <p>
                              <ul>
                                <li>✔️ Unlimited prompts/month</li>
                                <li>
                                  ✔️ Access to advanced text generation model
                                </li>
                                <li>✔️ Custom output formatting</li>
                                <li>✔️ Priority support</li>
                                <li>✔️ Unlimitted Image generation</li>
                                <li>✔️ Higher limits</li>
                                <li>✔️ Smarter models</li>

                                {user.plan === "Pro" && (
                                  <>
                                    <li>✔️ Exclusive premium models</li>
                                    <li>✔️ Advanced analytics dashboard</li>
                                  </>
                                )}
                              </ul>
                            </p>
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
        <ToastContainer />
      </Modal>

      {/* **Delete Chats Modal** */}
      <Modal
        isOpen={isDeleteModalOpen}
        onRequestClose={() => setIsDeleteModalOpen(false)}
        className="delete-chats-modal-content"
        overlayClassName="modal-overlay"
        ariaHideApp={false}
      >
        <div className="delete-chats-modal-header">
          <h2>Delete All Chats</h2>
          <button
            className="delete-chats-close-icon"
            onClick={() => setIsDeleteModalOpen(false)}
          >
            ×
          </button>
        </div>
        <div className="delete-chats-modal-body">
          <p>
            Are you sure you want to delete all your chats? This action is
            irreversible.
          </p>
        </div>
        <div className="delete-chats-modal-footer">
          <button
            className="delete-chats-cancel-btn"
            onClick={() => setIsDeleteModalOpen(false)}
          >
            Cancel
          </button>
          <button
            className="delete-chats-confirm-btn"
            onClick={confirmDeleteChats}
            disabled={isDeleting}
          >
            {isDeleting ? (
              <span className="delete-chats-loading-icon">⏳</span>
            ) : (
              "Delete"
            )}
          </button>
        </div>
      </Modal>

      {/* **Info Examples Modal** */}
      <Modal
        isOpen={isInfoModalOpen}
        onRequestClose={() => setIsInfoModalOpen(false)}
        className="delete-chats-modal-content"
        overlayClassName="modal-overlay"
        ariaHideApp={false}
      >
        <div className="delete-chats-modal-header">
          <h2>Examples</h2>
          <button
            className="delete-chats-close-icon"
            onClick={() => setIsInfoModalOpen(false)}
          >
            ×
          </button>
        </div>
        <div className="delete-chats-modal-body">
          <ul style={{ paddingLeft: "20px" }}>
            <li>Name: John Doe.</li>
            <li>Diet: Vegetarian – no meat in recipes, please.</li>
            <li>Coding: JavaScript only.</li>
            <li>
              Response Style: Simple language, concise answers, avoid technical
              terms.
            </li>
            <li>Trip Planning: Include daily costs</li>
          </ul>
        </div>
        <div className="delete-chats-modal-footer">
          <button
            className="delete-chats-cancel-btn"
            onClick={() => setIsInfoModalOpen(false)}
          >
            Cancel
          </button>
        </div>
      </Modal>

      {/* **Add/Edit Info Modal** */}
      <Modal
        isOpen={isAddInfoModalOpen}
        onRequestClose={() => setIsAddInfoModalOpen(false)}
        className="delete-chats-modal-content"
        overlayClassName="modal-overlay"
        ariaHideApp={false}
      >
        <div className="delete-chats-modal-header">
          <h2>{savedInfo.length > 0 ? "Edit Info" : "Add Info"}</h2>
          <button
            className="delete-chats-close-icon"
            onClick={() => setIsAddInfoModalOpen(false)}
          >
            ×
          </button>
        </div>
        <div className="delete-chats-modal-body">
          <textarea
            name="saved-info-add"
            rows="5"
            style={{ width: "100%", background: "transparent" }}
            id="saved-info-add"
            className="textarea-add-info"
            value={newInfo}
            onChange={(e) => setNewInfo(e.target.value)}
            maxLength={maxChars}
          ></textarea>
          <div className="character-counter">
            {maxChars - newInfo.length} characters remaining
          </div>
        </div>
        <div className="delete-chats-modal-footer">
          <button
            className="delete-chats-cancel-btn"
            onClick={() => setIsAddInfoModalOpen(false)}
          >
            Cancel
          </button>
          <button className="add-info-confirm-btn" onClick={handleSaveInfo}>
            {savedInfo.length > 0 ? "Update" : "Add"} Info
          </button>
        </div>
      </Modal>

      {/* **Snackbar for Notifications** */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={3000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
        style={{ zIndex: 1002 }}
      >
        <Alert
          onClose={handleSnackbarClose}
          severity={snackbarSeverity}
          sx={{ width: "100%" }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </>
  );
};

export default SettingsModal;
