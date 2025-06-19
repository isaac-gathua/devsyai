import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import "./Sidebar.css";
import { assets } from "../../assets/assets";
import { useNavigate, Link, useLocation } from "react-router-dom";
import SettingsModal from "../modals/SettingsModal";
import ChatListModal from "../modals/ChatListModal";
import { toast, ToastContainer } from "react-toastify";
import { FaBars, FaTimes } from "react-icons/fa";
import Ripple from "react-waves-effect";
import { BsThreeDotsVertical } from "react-icons/bs";
import { motion, AnimatePresence } from "framer-motion";
import { FaChevronRight } from "react-icons/fa";
import { IoSearch } from "react-icons/io5";
import {
  MdOutlineDownloadForOffline,
  MdOutlineSettings,
} from "react-icons/md";
import { BsStars } from "react-icons/bs";
import {
  Snackbar,
  Alert,
  TextField,
  Button,
  Tooltip as TooltipMui,
} from "@mui/material";
import { IoChatbubbleEllipsesOutline } from "react-icons/io5";
import useNetworkStatus from "./useNetworkStatus";

const Sidebar = ({ user, isLoggedIn }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [recentConversations, setRecentConversations] = useState([]);
  const [displayedConversations, setDisplayedConversations] = useState([]);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [isConversationsModalOpen, setIsConversationsModalOpen] =
    useState(false);
  const [loadingConversations, setLoadingConversations] = useState(false);
  const [errorFetchingConversations, setErrorFetchingConversations] =
    useState(false);
  const [menuOpen, setMenuOpen] = useState(null);
  const [popupState, setPopupState] = useState({
    type: null,
    chatId: null,
    currentName: "",
  });
  const [newConversationName, setNewConversationName] = useState("");
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [extended, setExtended] = useState(!isMobile);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState("success");
  const menuRefs = useRef({});
  const renameInputRef = useRef(null);

  const showSnackbar = (message, severity) => {
    setSnackbarMessage(message);
    setSnackbarSeverity(severity);
    setSnackbarOpen(true);
  };

  const handleSnackbarClose = (event, reason) => {
    if (reason === "clickaway") return;
    setSnackbarOpen(false);
  };

  const isOnline = useNetworkStatus(showSnackbar);



  
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuOpen !== null && menuRefs.current[menuOpen]) {
        if (!menuRefs.current[menuOpen].contains(event.target)) {
          setMenuOpen(null);
        }
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuOpen]);

  const openSettingsModal = () => {
    setIsSettingsModalOpen(true);
    navigate({ hash: "settings" });
  };

  const closeSettingsModal = () => {
    setIsSettingsModalOpen(false);
    navigate({ hash: "" }, { replace: true });
  };

  const openConversationsModal = () => {
    setIsConversationsModalOpen(true);
    navigate({ hash: "conversations" });
  };

  const closeConversationsModal = () => {
    setIsConversationsModalOpen(false);
    navigate({ hash: "" }, { replace: true });
  };

  useEffect(() => {
    const handleResize = () => {
      const newIsMobile = window.innerWidth <= 768;
      setIsMobile(newIsMobile);
      if (!newIsMobile) {
        setExtended(true);
      } else if (extended) {
        setExtended(false);
        document.body.style.overflow = "auto";
        document.getElementById("sidebar-overlay").style.display = "none";
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [extended]);


  useEffect(() => {
    const hash = location.hash;
    if (hash.startsWith("#settings")) {
      setIsSettingsModalOpen(true);
    } else if (hash.startsWith("#conversations")) {
      setIsConversationsModalOpen(true);
     
    } else {
      setIsSettingsModalOpen(false);
      setIsConversationsModalOpen(false);
    }
  }, [location.hash]);

  

  const fetchRecentConversations = async () => {
    if (!isLoggedIn) {
      setRecentConversations([]);
      setDisplayedConversations([]);
      setErrorFetchingConversations(false);
      return;
    }

    setLoadingConversations(true);
    setErrorFetchingConversations(false);
    try {
      const response = await fetch(
        "https://auth.devsytech.com/get_conversations",
        {
          method: "GET",
          credentials: "include",
        }
      );
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setRecentConversations(data.data);
          setDisplayedConversations(data.data.slice(0, 10));
        } else {
          throw new Error("Failed to fetch conversations");
        }
      } else {
        throw new Error("Network response was not ok");
      }
    } catch (error) {
      console.error("Error fetching conversations: ", error);
      setErrorFetchingConversations(true);
      showSnackbar(
        "Error fetching conversations! Check your internet connection.",
        "error"
      );
    } finally {
      setLoadingConversations(false);
    }
  };

  useEffect(() => {
    fetchRecentConversations();
  }, [isLoggedIn]);

  const fetchMessages = async (chatId) => {
    try {
      const response = await fetch(
        `https://auth.devsytech.com/get_messages?chat_id=${chatId}`,
        {
          method: "GET",
          credentials: "include",
        }
      );
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          return data.data; // Assuming this returns the messages
        } else {
          throw new Error("Failed to fetch messages");
        }
      } else {
        throw new Error("Network response was not ok");
      }
    } catch (error) {
      console.error("Error fetching messages:", error);
      showSnackbar("Failed to load messages.", "error");
      return [];
    }
  };

  const handleLoadMore = () => {
    setDisplayedConversations(recentConversations);
  };

  const handleChatSelect = (chatId) => {
    navigate(`/chat/${chatId}`);
    if (isMobile) {
      setExtended(false);
      document.body.style.overflow = "auto";
      document.getElementById("sidebar-overlay").style.display = "none";
    }
    // Notify parent component or context about chat selection if needed
  };

  const handleNewChatClick = () => {
    navigate("/");
    if (!isLoggedIn) {
      showSnackbar("Please log in to start a new conversation.", "error");
      return;
    }
    // Assuming handleNewChat creates a new conversation
    // handleNewChat();
    if (isMobile) {
      setExtended(false);
      document.body.style.overflow = "auto";
      document.getElementById("sidebar-overlay").style.display = "none";
    }
  };

  const handleSettingsClick = () => {
    if (!isLoggedIn) {
      showSnackbar("Please log in to access Settings.", "error");
      return;
    }
    openSettingsModal();
    if (isMobile) {
      setExtended(false);
      document.body.style.overflow = "auto";
      document.getElementById("sidebar-overlay").style.display = "none";
    }
  };

  const toggleSidebar = () => {
    setExtended((prev) => {
      if (!prev && isMobile) {
        document.body.style.overflow = "hidden";
        document.getElementById("sidebar-overlay").style.display = "block";
      } else if (isMobile) {
        document.body.style.overflow = "auto";
        document.getElementById("sidebar-overlay").style.display = "none";
      }
      return !prev;
    });
  };

  useEffect(() => {
    window.toggleSidebarGlobally = toggleSidebar;
    return () => {
      delete window.toggleSidebarGlobally;
    };
  }, []);

  const handleMenuToggle = (chatId, event) => {
    event.stopPropagation();
    setMenuOpen(menuOpen === chatId ? null : chatId);
  };

  const handleShare = (chatId) => {
    const shareUrl = `${window.location.origin}/chat/${chatId}`;
    navigator.clipboard
      .writeText(shareUrl)
      .then(() => {
        showSnackbar("Chat link copied to clipboard!", "success");
      })
      .catch(() => {
        showSnackbar("Failed to copy link.", "error");
      });
    setMenuOpen(null);
  };

  const openRenamePopup = (chatId, currentName) => {
    if (!isOnline) {
      showSnackbar("Cannot rename conversation while offline.", "error");
      return;
    }
    setPopupState({ type: "rename", chatId, currentName });
    setNewConversationName(currentName);
    setMenuOpen(null);
  };

  const openDeletePopup = (chatId) => {
    if (!isOnline) {
      showSnackbar("Cannot delete conversation while offline.", "error");
      return;
    }
    setPopupState({ type: "delete", chatId, currentName: "" });
    setMenuOpen(null);
  };

  const closePopup = () => {
    setPopupState({ type: null, chatId: null, currentName: "" });
    setNewConversationName("");
  };

  const handleRenameSubmit = async () => {
    if (newConversationName && newConversationName !== popupState.currentName) {
      try {
        const response = await fetch(
          "https://auth.devsytech.com/rename_conversation",
          {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              chat_id: popupState.chatId,
              new_name: newConversationName,
            }),
          }
        );
        if (response.ok) {
          const data = await response.json();
          if (data.success) {
            setRecentConversations((prev) =>
              prev.map((conv) =>
                conv.chat_id === popupState.chatId
                  ? { ...conv, conversation_name: newConversationName }
                  : conv
              )
            );
            setDisplayedConversations((prev) =>
              prev.map((conv) =>
                conv.chat_id === popupState.chatId
                  ? { ...conv, conversation_name: newConversationName }
                  : conv
              )
            );
            showSnackbar("Conversation renamed successfully!", "success");
          } else {
            throw new Error("Failed to rename conversation");
          }
        } else {
          throw new Error("Network response was not ok");
        }
      } catch (error) {
        console.error("Error renaming conversation:", error);
        showSnackbar("Failed to rename conversation.", "error");
      }
    }
    closePopup();
  };

  const handleDeleteConfirm = async () => {
    try {
      const response = await fetch(
        "https://auth.devsytech.com/delete_conversation",
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ chat_id: popupState.chatId }),
        }
      );
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setRecentConversations((prev) =>
            prev.filter((conv) => conv.chat_id !== popupState.chatId)
          );
          setDisplayedConversations((prev) =>
            prev.filter((conv) => conv.chat_id !== popupState.chatId)
          );
          showSnackbar("Conversation deleted successfully!", "success");
        } else {
          throw new Error("Failed to delete conversation");
        }
      } else {
        throw new Error("Network response was not ok");
      }
    } catch (error) {
      console.error("Error deleting conversation:", error);
      showSnackbar("Failed to delete conversation.", "error");
    }
    closePopup();
  };

  useEffect(() => {
    window.fetchRecentConversations = fetchRecentConversations;
    return () => {
      delete window.fetchRecentConversations;
    };
  }, []);

  useEffect(() => {
    if (popupState.type === "rename" && renameInputRef.current) {
      renameInputRef.current.focus();
    }
  }, [popupState.type]);

  const conversationVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 },
  };

  const loadingVariants = {
    animate: {
      rotate: 360,
      transition: { duration: 1, repeat: Infinity, ease: "linear" },
    },
  };

  const menuVariants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: { opacity: 1, scale: 1 },
  };

  const popupVariants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: { opacity: 1, scale: 1 },
  };

  const backdropVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
  };

  const modalRoot = document.getElementById("modal-root");

  const renderPopups = () => (
    <AnimatePresence>
      {popupState.type && (
        <>
          <motion.div
            variants={backdropVariants}
            initial="hidden"
            animate="visible"
            exit="hidden"
            className="popup-backdrop"
            onClick={closePopup}
          />
          <motion.div
            variants={popupVariants}
            initial="hidden"
            animate="visible"
            exit="hidden"
            transition={{ duration: 0.3 }}
            className="popup-modal"
          >
            {popupState.type === "rename" ? (
              <>
                <h3>Rename Conversation</h3>
                <TextField
                  fullWidth
                  label="Conversation Name"
                  value={newConversationName}
                  onChange={(e) => setNewConversationName(e.target.value)}
                  inputRef={renameInputRef}
                  onKeyPress={(e) => e.key === "Enter" && handleRenameSubmit()}
                  variant="outlined"
                  InputLabelProps={{
                    style: { color: "var(--text-secondary)" },
                  }}
                  InputProps={{
                    style: {
                      color: "var(--text-primary)",
                      backgroundColor: "var(--card-bg-color)",
                    },
                  }}
                />
                <div className="popup-buttons">
                  <Button
                    onClick={closePopup}
                    variant="outlined"
                    className="popup-button"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleRenameSubmit}
                    variant="contained"
                    disabled={
                      !newConversationName ||
                      newConversationName === popupState.currentName
                    }
                    className="popup-button"
                  >
                    Save
                  </Button>
                </div>
              </>
            ) : (
              <>
                <h3>Delete Conversation</h3>
                <p>
                  Are you sure you want to delete this conversation? This action
                  cannot be undone.
                </p>
                <div className="popup-buttons">
                  <Button
                    onClick={closePopup}
                    variant="outlined"
                    className="popup-button"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleDeleteConfirm}
                    variant="contained"
                    color="error"
                    className="popup-button"
                  >
                    Delete
                  </Button>
                </div>
              </>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );

  return (
    <div>
      <TooltipMui title="Menu">
        <div
          className="menu"
          style={{ position: "fixed" }}
          onClick={toggleSidebar}
        >
          <FaBars />
        </div>
      </TooltipMui>
      <div
        id="sidebar-overlay"
        className={`sidebar-overlay ${isMobile && extended ? "active" : ""}`}
        onClick={() => {
          if (isMobile) {
            setExtended(false);
            document.body.style.overflow = "auto";
            document.getElementById("sidebar-overlay").style.display = "none";
          }
        }}
      ></div>

      <aside
        className={`sidebar ${
          extended ? "extended" : "collapsed"
        } mobile-sidebar`}
      >
        <div className={`top ${extended ? "" : "centered"}`}>
          {isMobile && extended && (
            <div
              className="close-icon"
              onClick={toggleSidebar}
              style={{
                position: "absolute",
                top: "20px",
                left: "20px",
                cursor: "pointer",
                padding: "5px",
                borderRadius: "50%",
                transition: "background-color 0.2s",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.backgroundColor =
                  "var(--icon-hover-bg-color)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.backgroundColor = "transparent")
              }
            >
              <FaTimes
                style={{ fontSize: "20px", color: "var(--text-primary)" }}
              />
            </div>
          )}
          <TooltipMui title="Serach Conversations">
            <div
              className="search-icon"
              onClick={openConversationsModal}
              style={{
                position: "absolute",
                top: "20px",
                left: "250px",
                cursor: "pointer",
                padding: "5px",
                borderRadius: "50%",
                transition: "background-color 0.2s",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.backgroundColor =
                  "var(--icon-hover-bg-color)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.backgroundColor = "transparent")
              }
            >
              <IoSearch
                style={{ fontSize: "20px", color: "var(--text-primary)" }}
              />
            </div>
          </TooltipMui>

          <TooltipMui title="New Chat">
            <Button
              variant="contained"
              color="primary"
              sx={{ borderRadius: "50px", textTransform: "none" }}
              onClick={handleNewChatClick}
              className="new-chat"
              id="new-chat"
              style={{ textDecoration: "none" }}
            >
              <img
                src={
                  document.body.classList.contains("dark-theme")
                    ? assets.new_message_dark
                    : assets.new_message_light
                }
                alt="Plus Icon"
              />
              <p className={`${extended ? "block" : "none"}`}>New Chat</p>
            </Button>
          </TooltipMui>
          <p className={`${extended ? "block" : "none"}`}>Models</p>
          <Button
            variant="contained"
            color="primary"
            sx={{ borderRadius: "50px", textTransform: "none" }}
            className="bottom-item recent-entry image-gen"
            onClick={() => navigate("/image-gen")}
            style={{ textDecoration: "none" }}
          >
            <BsStars style={{ fontSize: "20px", color: "white" }} />
            <p
              className={`fade ${extended ? "block" : "none"}`}
              style={{ color: "white" }}
            >
              Image Generation <span className="new-banner">NEW</span>
            </p>
          </Button>
          {extended && (
            <div className="recent">
              <p className="recent-title">Recent</p>
              {loadingConversations ? (
                <motion.div
                  variants={loadingVariants}
                  animate="animate"
                  style={{ display: "flex", justifyContent: "center" }}
                >
                  <img src={assets.loading_icon} alt="Loading" />
                </motion.div>
              ) : !isLoggedIn ? (
                <center>
                  <p>Log in to access chat history and all features.</p>
                  <Link to="/auth/login">
                    <button
                      style={{
                        backgroundColor: "#007bff",
                        color: "var(--text-primary)",
                        padding: "8px 16px",
                        border: "none",
                        borderRadius: "20px",
                        cursor: "pointer",
                        fontSize: "16px",
                        transition: "background-color 0.3s ease",
                        marginTop: "10px",
                      }}
                      onMouseOver={(e) =>
                        (e.target.style.backgroundColor = "#0056b3")
                      }
                      onMouseOut={(e) =>
                        (e.target.style.backgroundColor = "#007bff")
                      }
                    >
                      Login
                    </button>
                  </Link>
                </center>
              ) : errorFetchingConversations ? (
                <center>
                  <p>An error occurred while fetching conversations.</p>
                  <motion.button
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.3 }}
                    onClick={fetchRecentConversations}
                    style={{
                      width: "100%",
                      padding: "8px",
                      marginTop: "10px",
                      backgroundColor: "var(--card-bg-color)",
                      border: "none",
                      borderRadius: "5px",
                      cursor: "pointer",
                      color: "var(--text-primary)",
                    }}
                    disabled={!isOnline}
                  >
                    Retry
                  </motion.button>
                </center>
              ) : (
                <>
                  <AnimatePresence>
                    {displayedConversations.map((conv, index) => {
                      const isActive =
                        location.pathname === `/chat/${conv.chat_id}`;
                      return (
                        <motion.div
                          key={conv.chat_id}
                          variants={conversationVariants}
                          initial="hidden"
                          animate="visible"
                          exit="exit"
                          transition={{ duration: 0.3, delay: index * 0.1 }}
                          className={`recent-entry ${isActive ? "active" : ""}`}
                          style={{
                            position: "relative",
                            display: "flex",
                            alignItems: "center",
                          }}
                        >
                          <IoChatbubbleEllipsesOutline
                            style={{
                              fontSize: "21px",
                              color: "var(--text-primary)",
                            }}
                          />
                          
                            <Link
                              to={`/chat/${conv.chat_id}`}
                              onClick={() => handleChatSelect(conv.chat_id)}
                              style={{
                                textDecoration: "none",
                                color: "var(--text-primary)",
                                flex: 1,
                              }}
                              className="text-dark text-decoration-none conversation-name"
                            >
                              {conv.conversation_name}
                            </Link>
                          <TooltipMui title="Actions Menu">
                            <div
                              className="menu-icon"
                              onClick={(e) => handleMenuToggle(conv.chat_id, e)}
                              style={{
                                cursor: "pointer",
                                padding: "5px",
                                borderRadius: "50%",
                                transition: "background-color 0.2s",
                              }}
                              onMouseEnter={(e) =>
                                (e.currentTarget.style.backgroundColor =
                                  "var(--icon-hover-bg-color)")
                              }
                              onMouseLeave={(e) =>
                                (e.currentTarget.style.backgroundColor =
                                  "transparent")
                              }
                            >
                              <BsThreeDotsVertical
                                style={{
                                  fontSize: "18px",
                                  color: "var(--text-primary)",
                                }}
                              />
                            </div>
                          </TooltipMui>
                          <AnimatePresence>
                            {menuOpen === conv.chat_id && (
                              <motion.div
                                ref={(el) =>
                                  (menuRefs.current[conv.chat_id] = el)
                                }
                                variants={menuVariants}
                                initial="hidden"
                                animate="visible"
                                exit="hidden"
                                transition={{ duration: 0.2 }}
                                className="context-menu"
                                style={{
                                  position: "absolute",
                                  top: "100%",
                                  right: "10px",
                                  backgroundColor: "var(--popup-bg-color)",
                                  boxShadow:
                                    "var(--popup-shadow-color) 0 2px 8px",
                                  borderRadius: "5px",
                                  border: "1px solid var(--popup-border-color)",
                                  zIndex: 1000,
                                  minWidth: "120px",
                                }}
                              >
                                <div
                                  className="menu-item"
                                  onClick={() =>
                                    openRenamePopup(
                                      conv.chat_id,
                                      conv.conversation_name
                                    )
                                  }
                                  style={{
                                    padding: "8px 16px",
                                    cursor: "pointer",
                                    transition: "background-color 0.2s",
                                    color: "var(--popup-item-color)",
                                    borderBottom:
                                      "1px solid var(--popup-item-border-color)",
                                  }}
                                  onMouseEnter={(e) =>
                                    (e.currentTarget.style.backgroundColor =
                                      "var(--card-hover-bg-color)")
                                  }
                                  onMouseLeave={(e) =>
                                    (e.currentTarget.style.backgroundColor =
                                      "var(--popup-bg-color)")
                                  }
                                >
                                  Rename
                                </div>
                                <div
                                  className="menu-item"
                                  onClick={() => openDeletePopup(conv.chat_id)}
                                  style={{
                                    padding: "8px 16px",
                                    cursor: "pointer",
                                    color: "#d32f2f",
                                    transition: "background-color 0.2s",
                                  }}
                                  onMouseEnter={(e) =>
                                    (e.currentTarget.style.backgroundColor =
                                      "#ffebee")
                                  }
                                  onMouseLeave={(e) =>
                                    (e.currentTarget.style.backgroundColor =
                                      "var(--popup-bg-color)")
                                  }
                                >
                                  Delete
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                  {recentConversations.length >
                    displayedConversations.length && (
                    <motion.button
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.3 }}
                      onClick={handleLoadMore}
                      style={{
                        width: "100%",
                        padding: "8px",
                        marginTop: "10px",
                        backgroundColor: "var(--card-bg-color)",
                        borderRadius: "20px",
                        border:
                          "2px solid var(--main-scrollbar-thumb-hover-bg)",
                        cursor: "pointer",
                        color: "var(--text-primary)",
                      }}
                      onMouseEnter={(e) =>
                        (e.currentTarget.style.backgroundColor =
                          "var(--icon-hover-bg-color)")
                      }
                      onMouseLeave={(e) =>
                        (e.currentTarget.style.backgroundColor = "transparent")
                      }
                    >
                      Load More
                    </motion.button>
                  )}
                </>
              )}
            </div>
          )}
        </div>
        <div className={`bottom ${extended ? "" : "centered"}`}>
          <a
            className="bottom-item recent-entry"
            href="https://devsytech.com/resources/devsy-ai-app"
            target="_blank"
            rel="noreferrer"
            style={{ textDecoration: "none", color: "var(--text-primary)" }}
          >
            <MdOutlineDownloadForOffline
              style={{ fontSize: "20px", color: "var(--text-primary)" }}
            />
            <p className={`fade ${extended ? "block" : "none"}`}>
              Download App
            </p>
          </a>
          <div
            className="bottom-item recent-entry"
            style={{ width: "100%" }}
            onClick={handleSettingsClick}
          >
            {isLoggedIn && user ? (
              <>
                <img
                  src={user ? user.dp : assets.default_profile}
                  alt=""
                  style={{ width: "26px", borderRadius: "50%" }}
                />
                <p className={`fade ${extended ? "block" : "none"}`}>
                  {user.name}
                </p>
              </>
            ) : (
              <>
                <MdOutlineSettings
                  style={{ fontSize: "24px", color: "var(--text-primary)" }}
                />
                <p className={`fade ${extended ? "block" : "none"}`}>
                  Settings
                </p>
              </>
            )}
            <div
              className="chevron-icon"
              style={{
                cursor: "pointer",
                padding: "5px",
                alignItems: "right",
                float: "right !important",
                right: "0px",
                position: "relative",
                marginLeft: "auto",
              }}
            >
              <FaChevronRight
                className={`fade ${extended ? "block" : "none"}`}
                style={{ fontSize: "15px", color: "var(--text-primary)" }}
              />
            </div>
          </div>
        </div>
        <SettingsModal
          isOpen={isSettingsModalOpen}
          onClose={closeSettingsModal}
          user={user}
          activeTab={location.hash.split("/")[1] || "general"}
        />
        <ChatListModal
          isOpen={isConversationsModalOpen}
          onClose={closeConversationsModal}
          conversations={recentConversations}
          onSelectChat={handleChatSelect}
          isLoggedIn={isLoggedIn}
        />
      </aside>
      <ToastContainer />
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={3000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
        style={{ zIndex: 1002 }}
      >
        <Alert
          onClose={handleSnackbarClose}
          severity={snackbarSeverity}
          sx={{
            width: "100%",
            backgroundColor: "var(--alert-box-bg-color)",
            color: "var(--alert-box-strong-color)",
            border: "1px solid var(--alert-box-border-color)",
          }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
      {modalRoot && createPortal(renderPopups(), modalRoot)}
    </div>
  );
};

export default Sidebar;
