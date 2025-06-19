import React, { useState, useEffect, useCallback } from "react";
import Modal from "rmodal-component";
import "rmodal-component/dist/index.css";
import { Snackbar, Alert } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { MdClose } from "react-icons/md";
import { createPortal } from "react-dom";
import "./ChatListModal.css";
import { IoChatbubbleEllipsesOutline } from "react-icons/io5";

// Define the ModalPortal component
const ModalPortal = ({ children }) => {
  const modalRoot = document.getElementById("modal-root");
  return createPortal(children, modalRoot);
};

const ChatListModal = ({ isOpen, onClose, conversations, onSelectChat, isLoggedIn }) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredConversations, setFilteredConversations] = useState([]);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState("success");

  const showSnackbar = (message, severity) => {
    setSnackbarMessage(message);
    setSnackbarSeverity(severity);
    setSnackbarOpen(true);
  };

  const handleSnackbarClose = (event, reason) => {
    if (reason === "clickaway") return;
    setSnackbarOpen(false);
  };

  useEffect(() => {
    if (isOpen && isLoggedIn) {
      setLoading(true);
      const timeoutId = setTimeout(() => {
        const sortedConversations = [...conversations].sort(
          (a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0)
        );
        setFilteredConversations(sortedConversations);
        setLoading(false);
      }, 500);
      return () => clearTimeout(timeoutId);
    } else if (!isLoggedIn) {
      setFilteredConversations([]);
      setLoading(false);
    }
  }, [isOpen, conversations, isLoggedIn]);

  useEffect(() => {
    if (searchTerm && isLoggedIn) {
      const lowerCaseSearchTerm = searchTerm.toLowerCase();
      const filtered = conversations.filter((conv) =>
        conv.conversation_name.toLowerCase().includes(lowerCaseSearchTerm)
      );
      setFilteredConversations(filtered);
    } else {
      setFilteredConversations(
        [...conversations].sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0))
      );
    }
  }, [searchTerm, conversations, isLoggedIn]);

  const groupConversations = useCallback((convs) => {
    const groups = {
      "Previous 7 Days": [],
      "Previous 30 Days": [],
      "Older Chats": [],
    };
    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    convs.forEach((conv) => {
      const convDate = new Date(conv.created_at || 0);
      if (convDate > sevenDaysAgo) {
        groups["Previous 7 Days"].push(conv);
      } else if (convDate > thirtyDaysAgo) {
        groups["Previous 30 Days"].push(conv);
      } else {
        groups["Older Chats"].push(conv);
      }
    });
    return groups;
  }, []);

  const groupedChats = groupConversations(filteredConversations);

  const handleChatSelect = (chatId) => {
    onSelectChat(chatId);
    navigate(`/chat/${chatId}`);
    onClose();
  };

  return (
    <>
      <ModalPortal>
        <Modal
          show={isOpen}
          onClose={onClose}
          modalTitle="Chats"
          lockBodyScroll={true}
          style={{ width: "1000px", height: "80vh", overflow: "hidden" }}
        
        >
            <div className="search-input-wrapper sticky-search">
              <input
                type="text"
                placeholder="Search chats..."
                className="chat-list-search-input"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              {searchTerm && (
                <button className="clear-search-btn" onClick={() => setSearchTerm("")}>
                  <MdClose />
                </button>
              )}
            </div>
          <div className="chat-list-modal-content"   >
            
            <div className="chat-list-modal-body scrollable-chats">
              {loading ? (
                <div className="chat-list-loading-container">
                  {[...Array(7)].map((_, index) => (
                    <div key={index} className="skeleton-chat-item">
                      <div className="skeleton-icon"></div>
                      <div className="skeleton-text"></div>
                    </div>
                  ))}
                </div>
              ) : !isLoggedIn ? (
                <div className="chat-list-no-results">
                  <p>Please log in to view your conversations.</p>
                </div>
              ) : (
                <AnimatePresence mode="sync">
                  {Object.keys(groupedChats).every((groupName) => groupedChats[groupName].length === 0) &&
                  !loading &&
                  searchTerm ? (
                    <motion.p
                      key="no-results"
                      className="no-results-text"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      No chats found for "{searchTerm}".
                    </motion.p>
                  ) : (
                    Object.keys(groupedChats).map(
                      (groupName) =>
                        groupedChats[groupName].length > 0 && (
                          <motion.div
                            key={groupName}
                            className="chat-group"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            transition={{ duration: 0.3 }}
                          >
                            <h3 className="chat-group-title">{groupName}</h3>
                            {groupedChats[groupName].map((chat) => (
                              <motion.div
                                key={chat.chat_id}
                                className="chat-list-item"
                                onClick={() => navigate("/chat/"+chat.chat_id)}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ duration: 0.2 }}
                              >
                                <IoChatbubbleEllipsesOutline className="chat-icon" />
                                <span className="chat-title">{chat.conversation_name}</span>
                              </motion.div>
                            ))}
                          </motion.div>
                        )
                    )
                  )}
                </AnimatePresence>
              )}
            </div>
          </div>
        </Modal>
      </ModalPortal>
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
    </>
  );
};

export default ChatListModal;