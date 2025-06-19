import React, { useState, useEffect, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import "./Main.css";
import { assets } from "../../assets/assets.js";
import { marked } from "marked";
import ShareModal from "../modals/ShareModal";
import CodeBlock from "./CodeBlock";
import ReactMarkdown from "react-markdown";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import AdvertModal from "../modals/AdvertModal";
import { Tooltip } from "react-tooltip";
import "react-tooltip/dist/react-tooltip.css";
import { FaRegCopy } from "react-icons/fa";
import { Snackbar, Alert } from "@mui/material";
import {
  FaFilePdf,
  FaFileWord,
  FaFileAlt,
  FaFileImage,
  FaBook,
} from "react-icons/fa";
import { Tooltip as TooltipMui, Box } from "@mui/material";
import { BsStars } from "react-icons/bs";
import { MdOutlineStarRate } from "react-icons/md";
import { MdOutlineMenu, MdOutlineSettings } from "react-icons/md";

const Share = ({ user, isLoggedIn }) => {
  const resultRef = useRef(null);
  const navigate = useNavigate();
  const [textareaHeight, setTextareaHeight] = useState("auto");
  const [chatId, setChatId] = useState(null);
  const [shareId, setShareId] = useState(null);
  const [userMessage, setUserMessage] = useState("");
  const chatboxRef = useRef(null);
  const [profilePopupVisible, setProfilePopupVisible] = useState(false);
  const profileIconRef = useRef(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [expandedIds, setExpandedIds] = useState({});
  const [zoomedImageUrl, setZoomedImageUrl] = useState(null);
  const [modalAdvertOpen, setModalAdvertOpen] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState("success");
  const [theme, setTheme] = useState("System");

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
    return () =>
      mediaQuery.removeEventListener("change", handleSystemThemeChange);
  }, [theme]);

  const showSnackbar = (message, severity) => {
    setSnackbarMessage(message);
    setSnackbarSeverity(severity);
    setSnackbarOpen(true);
  };

  const handleSnackbarClose = (event, reason) => {
    if (reason === "clickaway") {
      return;
    }
    setSnackbarOpen(false);
  };

  const toggleExpand = (id) => {
    setExpandedIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  useEffect(() => {
    const id = getShareIdFromUrl();
    if (!id) {
      showSnackbar("Invalid share link", "error");
      setLoadingMessages(false);
    } else {
      setShareId(id);
      checkSharedConversation(id);
    }
  }, []);

  useEffect(() => {
    if (resultRef.current) {
      resultRef.current.scrollTop = resultRef.current.scrollHeight;
    }
  }, [messages]);

  function getShareIdFromUrl() {
    const match = window.location.href.match(/\/share\/([a-fA-F0-9-]{32})/);
    return match ? match[1] : null;
  }

  const checkSharedConversation = async (shareId) => {
    setLoadingMessages(true);
    try {
      const response = await fetch(
        `https://auth.devsytech.com/check-shared?shareId=${shareId}`,
        {
          method: "GET",
        }
      );

      if (response.ok) {
        const data = await response.json();
        if (data.success && data.chatId) {
          setChatId(data.chatId);
          fetchMessages(data.chatId);
        } else {
          showSnackbar(
            "This conversation is not shared or has expired",
            "error"
          );
          setLoadingMessages(false);
        }
      } else {
        throw new Error("Failed to check shared conversation");
      }
    } catch (error) {
      console.error("Error checking shared conversation:", error);
      showSnackbar("Error verifying shared link", "error");
      setLoadingMessages(false);
    }
  };

  function scrollToBottom() {
    setTimeout(() => {
      if (resultRef.current) {
        resultRef.current.scrollIntoView({ behavior: "smooth", block: "end" });
      }
    }, 50);
  }

  const updateTextareaHeight = () => {
    const textarea = document.querySelector(".search-box textarea");
    if (textarea) {
      textarea.style.height = "auto";
      textarea.style.height = Math.min(textarea.scrollHeight, 200) + "px";
      setTextareaHeight(Math.min(textarea.scrollHeight, 200) + "px");
    }
  };

  const handleInputChange = (e) => {
    setUserMessage(e.target.value);
    updateTextareaHeight();
  };

  useEffect(() => {
    updateTextareaHeight();
  }, [userMessage]);

  const fetchMessages = async (chatId) => {
    if (!chatId) return;
    setLoadingMessages(true);

    try {
      const response = await fetch(
        `https://auth.devsytech.com/get-shared-messages?chatId=${chatId}`,
        {
          method: "GET",
        }
      );

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setMessages([
            {
              sender: "ai",
              message: "Hi! I am Devsy AI. How can I assist you today?",
            },
            ...data.data,
          ]);
        } else {
          console.error("Error fetching messages:", data.message);
          showSnackbar("Error loading messages", "error");
        }
      } else {
        console.error("Error fetching messages:", response.statusText);
        showSnackbar("Failed to load messages", "error");
      }
    } catch (error) {
      console.error("Error fetching messages:", error);
      showSnackbar("Error connecting to server", "error");
    } finally {
      setLoadingMessages(false);
    }
  };

  const handleNewChat = async () => {
    setMessages([]);
    navigate("/"); // Redirect to main chat page
  };

  useEffect(() => {
    window.fetchMessages = fetchMessages;
  }, [fetchMessages]);

  useEffect(() => {
    window.handleNewChat = handleNewChat;
  }, [handleNewChat]);

  const handleImageClick = (messageText) => {
    let imageUrl = null;
    if (messageText.includes("%%")) {
      const startMarker = "%%";
      const endMarker = "%%";
      const startIndex = messageText.indexOf(startMarker);
      const endIndex = messageText.indexOf(
        endMarker,
        startIndex + startMarker.length
      );

      if (startIndex !== -1 && endIndex !== -1 && startIndex < endIndex) {
        imageUrl = messageText.substring(
          startIndex + startMarker.length,
          endIndex
        );
      }
    }

    if (imageUrl) {
      setZoomedImageUrl(imageUrl);
    }
  };

  const closeZoom = () => {
    setZoomedImageUrl(null);
  };

  const handleProfileIconClick = () => {
    setProfilePopupVisible(!profilePopupVisible);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        profileIconRef.current &&
        !profileIconRef.current.contains(event.target)
      ) {
        setProfilePopupVisible(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [profileIconRef]);

  // Helper function to get the appropriate file icon
  const getFileTypeInfo = (fileName) => {
    const extension = fileName.split(".").pop().toLowerCase();
    const imageExtensions = ["jpg", "jpeg", "png", "gif", "bmp", "webp"];

    if (imageExtensions.includes(extension)) {
      return {
        type: "image",
        icon: FaFileImage,
        color: "#77b300",
        typeLabel: "Image",
      };
    }
    if (extension === "pdf") {
      return {
        type: "pdf",
        icon: FaFilePdf,
        color: "#ff6b6b",
        typeLabel: "PDF",
      };
    }
    if (extension === "doc" || extension === "docx") {
      return {
        type: "word",
        icon: FaFileWord,
        color: "#4a90e2",
        typeLabel: "Word",
      };
    }
    return {
      type: "generic",
      icon: FaFileAlt,
      color: "#6c757d",
      typeLabel: extension.toUpperCase(),
    };
  };
  const copyToClipboard = (text) => {
    navigator.clipboard
      .writeText(text)
      .then(() => {
        showSnackbar("Email copied to clipboard!", "success");
      })
      .catch((err) => {
        console.error("Failed to copy text: ", err);
      });
  };
  return (
    <main className={`main ${theme === "Dark" ? "dark-theme" : ""}`}>
      <nav className="nav">
        <div className="app-name-claa"> Devsy AI</div>
        <div
          ref={profileIconRef}
          style={{ position: "fixed", zIndex: "1000000" }}
        >
          {isLoggedIn && user ? (
            <div className="float-right-nav">
              <Link to="/">
                <button
                  style={{
                    position: "fixed",
                    float: "right",
                    right: "80px",
                    top: "19px",
                  }}
                  className="btn-trydevsyaipl"
                >
                  Start A New Chat
                </button>
              </Link>
              <Link
                to="/"
                className="mobi-new-chat1"
                style={{ background: "transparent" }}
              >
                <img
                  onClick={handleNewChat}
                  className="mobi-new-chat"
                  style={{
                    right: "80px",
                    width: "30px",
                    top: "15px",
                  }}
                  src={
                    document.body.classList.contains("dark-theme")
                      ? assets.new_chat_icon_light
                      : assets.new_chat_icon_dark
                  }
                  alt="Plus Icon"
                />
              </Link>
              <button
                aria-label="User Profile"
                onClick={handleProfileIconClick}
                className="profile-icon-button"
              >
                <img
                  src={user.dp}
                  alt="User profile"
                  className="profile-icon-image"
                />
              </button>
              {profilePopupVisible && (
                <div className="profile-popup" style={{ zIndex: "100000" }}>
                  {user && user.email && (
                    <div
                      className="popup-email-display"
                      onClick={() => copyToClipboard(user.email)}
                    >
                      <svg
                        viewBox="0 0 24 24"
                        width="16"
                        height="16"
                        fill="currentColor"
                      >
                        <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" />
                      </svg>
                      {user.email}
                    </div>
                  )}

                  <div
                    className="popup-item"
                    onClick={() => navigate("#settings")}
                  >
                    <MdOutlineSettings />
                    Settings
                  </div>

                  <div
                    className="popup-item"
                    onClick={() => navigate("#settings/about")}
                  >
                    <FaBook />
                    Terms & policies
                  </div>

                  <div
                    className="popup-item"
                    onClick={() => navigate("/logout")}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      width="16"
                      height="16"
                      fill="currentColor"
                    >
                      <path d="M10.09 15.59L11.5 17l5-5-5-5-1.41 1.41L12.67 11H3v2h9.67l-2.58 2.59zM19 3h-8v2h8v14h-8v2h8c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2z" />
                    </svg>
                    Log out
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="float-right-nav">
              <Link
                style={{ textDecoration: "none", marginRight: "80px" }}
                to="/"
                className="login-button-nav"
              >
                + New Chat
              </Link>
              <Link
                style={{ textDecoration: "none" }}
                to="/auth/login"
                className="login-button-nav"
              >
                Login
              </Link>
            </div>
          )}
        </div>
      </nav>
      <div className="main-container">
        {messages.length === 0 && !loadingMessages ? (
          <>
            <br />
            <br />
            <br />
            <div className="greet">
                 <center> <span>Hello, welcome to Devsy AI! </span></center>
              </div>
              <br /><br />
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                height: "80%",
                textAlign: "center",
              }}
            >
              
             
              <h1 style={{ color: "var(--text-primary)", fontSize: "2.5em" }}>
                Shared Conversation
              </h1>
              <p
                style={{
                  color: "var(--text-primary)",
                  fontSize: "1.2em",
                  maxWidth: "500px",
                }}
              >
                It looks like the shared conversation could not be loaded. The
                link may be invalid or the conversation may have expired.
              </p>
              <Link
                to="/"
                style={{
                  marginTop: "20px",
                  padding: "10px 20px",
                  backgroundColor: "#4a90e2",
                  color: "var(--text-primary)",
                  textDecoration: "none",
                  borderRadius: "25px",
                }}
              >
                Start a New Chat
              </Link>
            </div>
          </>
        ) : (
          <div className="result" ref={resultRef}>
            {loadingMessages ? (
              <div
                className="loading-messages"
                style={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  height: "100%",
                }}
              >
                <center>
                  <img
                    src={assets.loading_icon}
                    alt=""
                    style={{ width: "8%" }}
                  />
                </center>
              </div>
            ) : (
              messages.map((message, index) => (
                <div key={index} className={`message ${message.sender}`}>
                  {message.sender === "user" ? (
                    <div key={message.id || index} className="result-title">
                      {message.message.startsWith("-]") ? (
                        <p>No text found in the image.</p>
                      ) : (
                        (() => {
                          const uniqueId = `message-${message.id || index}`;
                          const startMarker = "%%";
                          const endMarker = "%%";
                          const startIndex =
                            message.message.indexOf(startMarker);
                          const endIndex = message.message.indexOf(
                            endMarker,
                            startIndex + startMarker.length
                          );

                          let fileInfo = "";
                          let textBeforeFile = message.message;

                          if (
                            startIndex !== -1 &&
                            endIndex !== -1 &&
                            startIndex < endIndex
                          ) {
                            textBeforeFile = message.message
                              .substring(0, startIndex)
                              .trim();
                            fileInfo = message.message.substring(
                              startIndex + startMarker.length,
                              endIndex
                            );
                          }

                          const [fileName, fileUrl] = fileInfo
                            ? fileInfo.split(", ")
                            : ["", ""];
                          const fileExtension = fileName
                            ? fileName.split(".").pop().toLowerCase()
                            : "";
                          const fileTypeInfo = getFileTypeInfo(fileName);

                          const maxLength = 100;
                          const needsTruncation =
                            textBeforeFile.length > maxLength;
                          const truncatedText = needsTruncation
                            ? textBeforeFile.substring(0, maxLength) + "..."
                            : textBeforeFile;

                          const isExpanded = expandedIds[uniqueId] || false;

                          const renderStyledFileContainer = (
                            fName,
                            fUrl,
                            fTypeInfo
                          ) => (
                            <div
                              style={{
                                backgroundColor: "transparent",
                                borderRadius: "8px",
                                display: "inline-flex",
                                alignItems: "center",
                                padding: "8px 12px",
                                border: "1px solid #ccc",
                                marginTop: textBeforeFile ? "10px" : "0",
                                cursor: fUrl ? "pointer" : "not-allowed",
                                opacity: fUrl ? 1 : 0.6, // Reduce opacity for disabled state
                              }}
                              onClick={() => {
                                if (fUrl) {
                                  // Only handle click if URL exists
                                  if (
                                    fTypeInfo.type === "image" ||
                                    fTypeInfo.type === "pdf"
                                  ) {
                                    setZoomedImageUrl(fUrl);
                                  } else {
                                    window.open(
                                      fUrl,
                                      "_blank",
                                      "noopener,noreferrer"
                                    );
                                  }
                                }
                              }}
                            >
                              <div
                                style={{
                                  backgroundColor: fTypeInfo.color,
                                  borderRadius: "6px",
                                  padding: "8px",
                                  marginRight: "10px",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  width: "36px",
                                  height: "36px",
                                }}
                              >
                                <fTypeInfo.icon
                                  style={{
                                    fontSize: "18px",
                                    color: "#fff",
                                  }}
                                />
                              </div>
                              <div
                                style={{
                                  display: "flex",
                                  flexDirection: "column",
                                  alignItems: "flex-start",
                                }}
                              >
                                <span
                                  style={{
                                    fontSize: "14px",
                                    fontWeight: "500",
                                    marginBottom: "2px",
                                  }}
                                >
                                  {fName || "Unknown File"}
                                </span>
                                <span
                                  style={{
                                    fontSize: "12px",
                                    color: "#ccc",
                                  }}
                                >
                                  {fTypeInfo.typeLabel}
                                </span>
                              </div>
                            </div>
                          );

                          return (
                            <>
                              {textBeforeFile && (
                                <p
                                  id={uniqueId}
                                  className={`expandable-text ${
                                    isExpanded ? "expanded" : ""
                                  }`}
                                  style={{
                                    marginBottom: fileInfo ? "0" : "1em",
                                  }}
                                >
                                  {isExpanded ? textBeforeFile : truncatedText}
                                  {needsTruncation && (
                                    <button
                                      className="expand-button"
                                      onClick={() => toggleExpand(uniqueId)}
                                      style={{
                                        marginLeft: "5px",
                                        background: "none",
                                        border: "none",
                                        color: "#4a90e2",
                                        cursor: "pointer",
                                        padding: 0,
                                      }}
                                    >
                                      {isExpanded ? "Show Less" : "Show More"}
                                    </button>
                                  )}
                                </p>
                              )}
                              {fileInfo &&
                                renderStyledFileContainer(
                                  fileName,
                                  fileUrl,
                                  fileTypeInfo
                                )}
                            </>
                          );
                        })()
                      )}
                    </div>
                  ) : (
                    <div className="result-data">
                      <img
                        className="result-data-icon"
                        src={assets.devsyai_icon}
                        alt=""
                      />
                      {loading && index === messages.length - 1 ? (
                        <div className="loader">
                          <hr />
                          <hr />
                          <hr />
                          <hr />
                        </div>
                      ) : (
                        <div>
                          <div className="markdown-body">
                            <ReactMarkdown
                              components={{
                                code(props) {
                                  return <CodeBlock {...props} />;
                                },
                              }}
                            >
                              {message.message}
                            </ReactMarkdown>
                          </div>
                          <div className="action-icons">
                            <TooltipMui title="Copy">
                              <button
                                onClick={() => {
                                  navigator.clipboard.writeText(
                                    message.message
                                  );
                                  showSnackbar(
                                    "Copied to clipboard",
                                    "success"
                                  );
                                }}
                              >
                                <FaRegCopy />
                              </button>
                            </TooltipMui>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        <div className="main-bottom" style={{ height: "auto" }}>
          <center>
            📢 You are viewing a shared chat with Devsy AI by an anonymous user.
          </center>
          <p className="bottom-info">
            Devsy AI may display inaccurate info, so double-check.
          </p>
        </div>
      </div>
      <ToastContainer />
      {zoomedImageUrl && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            backgroundColor: "rgba(0, 0, 0, 0.8)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 1000,
          }}
          onClick={closeZoom}
        >
          {zoomedImageUrl.endsWith(".pdf") ? (
            <>
              <img
                src={assets.loading_icon}
                style={{ width: "2%", position: "absolute" }}
                className="share-modal-loading-icon"
                alt="Loading"
              />
              <iframe
                src={zoomedImageUrl}
                style={{
                  width: "80%",
                  height: "80%",
                  border: "none",
                  backgroundColor: "#fff",
                  visibility: "hidden",
                }}
                title="PDF Preview"
                onLoad={(e) => {
                  e.target.style.visibility = "visible";
                  e.target.previousSibling.style.display = "none";
                }}
              />
            </>
          ) : (
            <img
              src={zoomedImageUrl}
              style={{
                maxWidth: "90%",
                maxHeight: "90%",
                objectFit: "contain",
              }}
              alt="Zoomed content"
            />
          )}
        </div>
      )}
      <AdvertModal
        isOpen={modalAdvertOpen}
        onClose={() => setModalAdvertOpen(false)}
      />
      <ShareModal isOpen={modalOpen} onClose={() => setModalOpen(false)} />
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
    </main>
  );
};

export default Share;
