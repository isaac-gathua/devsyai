import React, { useState, useEffect } from "react";
import Modal from "react-modal";
import { useLocation } from "react-router-dom";
import { assets } from "../../assets/assets.js";
import { Snackbar, Alert } from "@mui/material";
import { CiLinkedin } from "react-icons/ci";
import { CiFacebook } from "react-icons/ci";
import { FaReddit } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import { FaWhatsapp } from "react-icons/fa";

Modal.setAppElement("#root");

const ShareModal = ({ isOpen, onClose }) => {
  const location = useLocation();
  const [shareLink, setShareLink] = useState("");
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [user, setUser] = useState(null);
  const [loadingUser, setLoadingUser] = useState(true);
  const [isShared, setIsShared] = useState(false);
  const [chatId, setChatId] = useState(null);
  const [generatingLink, setGeneratingLink] = useState(false);
  const [checkingShareStatus, setCheckingShareStatus] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState("success");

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

  useEffect(() => {
    if (isOpen) {
      setLoading(true);
      setTimeout(() => {
        setLoading(false);
      }, 2000);
    }
  }, [isOpen]);

  useEffect(() => {
    const fetchUserSession = async () => {
      try {
        const response = await fetch("https://auth.devsytech.com/session", {
          method: "GET",
          credentials: "include",
        });

        if (!response.ok) {
          throw new Error("Session expired or invalid.");
        }

        const data = await response.json();
        setUser(data.user || false);
      } catch (error) {
        console.error("Error fetching user session:", error);
        setUser(false);
      } finally {
        setLoadingUser(false);
      }
    };

    fetchUserSession();
  }, []);

  const checkIfShared = async (currentChatId) => {
    setCheckingShareStatus(true);
    return new Promise((resolve) => {
      setTimeout(async () => {
        try {
          const response = await fetch(
            `https://auth.devsytech.com/check-share-link?chatId=${currentChatId}`,
            {
              method: "GET",
              headers: {
                "Content-Type": "application/json",
              },
            }
          );

          if (!response.ok) {
            throw new Error("Failed oublié to check share status");
          }

          const data = await response.json();
          if (data.success) {
            if (data.isShared) {
              setShareLink(`${window.location.origin}/share/${data.shareId}`);
              setIsShared(true);
              resolve(true);
              return;
            }
            setIsShared(false);
            resolve(false);
            return;
          }
          throw new Error(data.message || "Error checking share status");
        } catch (error) {
          console.error("Error checking if shared:", error);
          resolve(false);
          throw error;
        } finally {
          setCheckingShareStatus(false);
        }
      }, 1000);
    });
  };

  const generateNewShareLink = async (currentChatId, userId, conversationData) => {
    try {
      const response = await fetch(
        "https://auth.devsytech.com/share-conversation",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            userId: userId,
            chatId: currentChatId,
            conversation: conversationData,
          }),
        }
      );

      const result = await response.json();

      if (response.ok && result.success) {
        setShareLink(`${window.location.origin}/share/${result.shareId}`);
        showSnackbar("Share Link Generated Successfully!", "success");
        setIsShared(true);
      } else {
        throw new Error(result.message || "Failed to generate share link");
      }
    } catch (error) {
      showSnackbar("Failed to generate share link. Please try again.", "error");
    } finally {
      setGeneratingLink(false);
    }
  };

  const handleGenerateOrUpdateLink = async () => {
    if (!user) {
      showSnackbar("Please log in to share a chat.", "error");
      onClose();
      return;
    }
    setGeneratingLink(true);
    setCopied(false);
    setShareLink("");

    const url = window.location.href;
    const chatIdMatch = url.match(/\/chat\/([a-fA-F0-9-]{36})/);

    if (!chatIdMatch || !chatIdMatch[1]) {
      showSnackbar("Start a chat to generate a share link.", "error");
      onClose();
      setGeneratingLink(false);
      return;
    }

    const currentChatId = chatIdMatch[1];
    setChatId(currentChatId);
    const userId = user.id;
    const conversationData =
      JSON.parse(localStorage.getItem(`chat_${currentChatId}`)) || [];

    setTimeout(async () => {
      try {
        if (!isShared) {
          await generateNewShareLink(currentChatId, userId, conversationData);
        } else {
          showSnackbar("Share link already exists. (No update functionality implemented in this example)", "info");
          setGeneratingLink(false);
        }
      } catch (error) {
        console.error("Error generating share link:", error);
        showSnackbar("Failed to generate share link. Please try again.", "error");
        onClose();
        setGeneratingLink(false);
      }
    }, 3000);
  };

  useEffect(() => {
    if (isOpen && !loadingUser && user) {
      const url = window.location.href;
      const chatIdMatch = url.match(/\/chat\/([a-fA-F0-9-]{36})/);
      if (chatIdMatch && chatIdMatch[1]) {
        const currentChatId = chatIdMatch[1];
        checkIfShared(currentChatId);
        setChatId(currentChatId);
      }
    } else if (isOpen && !loadingUser && !user) {
      showSnackbar("Please log in to share a chat.", "error");
      onClose();
    }
  }, [isOpen, location.pathname, onClose, user, loadingUser]);

  const handleCopy = () => {
    navigator.clipboard.writeText(shareLink);
    setCopied(true);
    showSnackbar("Link copied!", "success");

    setTimeout(() => setCopied(false), 2000);
  };

  // Social media share handlers
  const shareToLinkedIn = () => {
    const url = encodeURIComponent(shareLink);
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${url}`, '_blank');
  };

  const shareToFacebook = () => {
    const url = encodeURIComponent(shareLink);
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, '_blank');
  };

  const shareToReddit = () => {
    const url = encodeURIComponent(shareLink);
    const title = encodeURIComponent("Check out this chat");
    window.open(`https://reddit.com/submit?url=${url}&title=${title}`, '_blank');
  };

  const shareToX = () => {
    const url = encodeURIComponent(shareLink);
    const text = encodeURIComponent("Check out this chat: ");
    window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, '_blank');
  };

  const shareToWhatsApp = () => {
    const url = encodeURIComponent(shareLink);
    const text = encodeURIComponent("Check out this chat: ");
    window.open(`https:/https://auth.devsytech.com.whatsapp.com/send?text=${text}${url}`, '_blank');
  };

  return (
    <>
      <Modal
        isOpen={isOpen}
        onRequestClose={onClose}
        className="share-modal-content modal-content"
        overlayClassName="share-modal-overlay"
        ariaHideApp={false}
        
      >
        <div className="share-modal-header">
          <h2>Share Chat to Public</h2>
          <button className="share-modal-close-icon share-close-icon" onClick={onClose}>
            <i className="ri-close-line"></i>
          </button>
        </div>
            
        {(loading || checkingShareStatus) ? (
          <div className="share-modal-loading-container">
            <img
              src={assets.loading_icon}
              style={{width: "5%"}}
              className="share-modal-loading-icon"
              alt="Loading"
            />
            {checkingShareStatus && !loading && (
              <p className="share-modal-loading-text">Checking share status...</p>
            )}
            {loading && (
              <p className="share-modal-loading-text"></p>
            )}
          </div>
        ) : (
          <>
            <div className="share-modal-body">
              <p className="share-modal-note">
                Note: Your name, custom instructions, and any messages you add
                after sharing stay private.
              </p>
            </div>
            {generatingLink ? (
              <div className="share-modal-loading-container">
                <img
                  src={assets.loading_icon}
                  style={{width: "5%"}}
                  className="share-modal-loading-icon"
                  alt="Loading"
                />
                <p className="share-modal-loading-text">Generating link...</p>
              </div>
            ) : (
              <>
                {shareLink && (
                  <>
                    <div className="share-modal-input-group">
                      <input
                        type="text"
                        value={shareLink}
                        readOnly
                        className="share-modal-input"
                      />
                      <button
                        className={`share-modal-copy-btn share-copy-btn ${
                          copied ? "copied" : ""
                        }`}
                        onClick={handleCopy}
                        disabled={copied}
                      >
                        {copied ? "Copied!" : "Copy Link"}
                      </button>
                    </div>
                    <div className="share-modal-social-icons">
                      <button className="social-icon linkedin" onClick={shareToLinkedIn}>
                        <CiLinkedin />
                      </button>
                      <button className="social-icon facebook" onClick={shareToFacebook}>
                        < CiFacebook />
                      </button>
                      <button className="social-icon reddit" onClick={shareToReddit}>
                        < FaReddit />
                      </button>
                      <button className="social-icon x" onClick={shareToX}>
                        <FaXTwitter />
                      </button>
                      <button className="social-icon whatsapp" onClick={shareToWhatsApp}>
                        <FaWhatsapp/>
                      </button>
                    </div>
                  </>
                )}
                {!shareLink && (
                  <button className="share-modal-generate-btn share-btn" onClick={handleGenerateOrUpdateLink}>
                    {isShared ? "Update Link" : "Create Link"}
                  </button>
                )}
              </>
            )}
          </>
        )} 
        <div className="share-modal-footer">
          <button className="share-modal-close-btn share-btn" onClick={onClose}>
            Close
          </button>
        </div>
      </Modal>
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={3000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
        style={{ zIndex: 1002 }}
      >
        <Alert onClose={handleSnackbarClose} severity={snackbarSeverity} sx={{ width: "100%" }}>
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </>
  );
};

export default ShareModal;