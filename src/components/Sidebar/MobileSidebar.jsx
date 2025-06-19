import React, { useContext, useState, useEffect } from "react";
import "./Sidebar.css";
import { assets } from "../../assets/assets";
import { Context } from "../../context/Context";
import Session from "../Session";
import { Link, useLocation } from "react-router-dom";
import SettingsModal from "../modals/SettingsModal";
import Ripple from "react-waves-effect";
import { toast, ToastContainer } from "react-toastify";

const Sidebar = () => {
  const [extended, setExtended] = useState(true);
  const { onSent, prevPrompts, setRecentPrompt, newChat } = useContext(Context);
  const [recentConversations, setRecentConversations] = useState([]);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [loadingConversations, setLoadingConversations] = useState(false);
  const location = useLocation();

  const loadPrompt = async (prompt) => {
    setRecentPrompt(prompt);
    await onSent(prompt);
  };

  const fetchRecentConversations = async (user, loadingUser) => {
    if (!loadingUser && !user) {
      setRecentConversations([]);
      return;
    }

    setLoadingConversations(true);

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
        }
      }
    } catch (error) {
      console.error("Error fetching conversations: ", error);
    } finally {
      setLoadingConversations(false);
    }
  };

  const handleChatSelect = (chatId) => {
    console.log(`Chat selected: ${chatId}`);
  };

  const openSettingsModal = () => {
    setIsSettingsModalOpen(true);
  };

  const closeSettingsModal = () => {
    setIsSettingsModalOpen(false);
  };

  const handleNewChatClick = (user, loadingUser) => {
    if (!user && !loadingUser) {
      toast.error("Please log in to start a new chat.");
      return;
    }
    newChat();
  };

  const handleSettingsClick = (user, loadingUser) => {
    if (!user && !loadingUser) {
      toast.error("Please log in to start a new chat.");
      return;
    }
    openSettingsModal();
  };

  return (
    <div>
      <div
        className="menu"
        style={{ position: "fixed" }}
        onClick={() => setExtended((prev) => !prev)}
      >
        <img src={assets.menu_icon} alt="Menu Icon" />
      </div>
      <aside
        className={`sidebar ${
          extended ? "extended" : "collapsed"
        } mobile-sidebar`}
      >
        <div className={`top ${extended ? "" : "centered"}`}>
          <Session>
            {({ user, loadingUser }) => {
              return (
                <Link
                  onClick={() => handleNewChatClick(user, loadingUser)}
                  className="new-chat"
                  style={{ textDecoration: "none" }}
                  to={"/"}
                >
                  <img src={assets.plus_icon} alt="Plus Icon" />
                  <Ripple
                    color="gray"
                    animationDuration={1600}
                    animationEasing="ease-out"
                  >
                    <p className={`${extended ? "block" : "none"}`}>New Chat</p>{" "}
                  </Ripple>
                </Link>
              );
            }}
          </Session>

          {extended ? (
            <div className="recent">
              <p className="recent-title">Recent</p>
              <Session>
                {({ user, loadingUser }) => {
                  useEffect(() => {
                    fetchRecentConversations(user, loadingUser);
                  }, [user, loadingUser]);

                  if (loadingConversations) {
                    //return <center><img src={assets.loading_icon} alt="" /></center>;
                  }

                  if (!user && !loadingUser) {
                    return (
                      <center>
                        <p>Log in to access chat history and all features.</p>
                        <button
                          onClick={() => {
                            console.log("login button clicked");
                            window.location.href =
                              "https://auth.devsytech.com/login";
                          }}
                          style={{
                            backgroundColor: "#007bff",
                            color: "white",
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
                      </center>
                    );
                  }

                  return recentConversations.map((conv, index) => {
                    const isActive =
                      location.pathname === `/chat/${conv.chat_id}`;

                    return (
                      <div
                        key={conv.chat_id}
                        className={`recent-entry ${isActive ? "active" : ""}`}
                      >
                        <img src={assets.message_icon} alt="" />
                        <Link
                          to={`/chat/${conv.chat_id}`}
                          onClick={() => {
                            handleChatSelect(conv.chat_id);
                          }}
                          style={{ textDecoration: "none", color: "inherit" }}
                          className="text-dark text-decoration-none conversation-name"
                        >
                          {conv.conversation_name}
                        </Link>
                      </div>
                    );
                  });
                }}
              </Session>
            </div>
          ) : null}
        </div>
        <div className={`bottom ${extended ? "" : "centered"}`}>
          <a
            className="bottom-item recent-entry"
            href="https://devsytech.com/contact-us"
            target="_blank"
            rel="noreferrer"
            style={{ textDecoration: "none" }}
          >
            <img src={assets.question_icon} alt="Question Icon" />
            <p className={`fade ${extended ? "block" : "none"}`}>Contact Us</p>
          </a>
          <a
            className="bottom-item recent-entry"
            href="https://devsytech.com/resources/devsy-ai-app"
            target="_blank"
            rel="noreferrer"
            style={{ textDecoration: "none" }}
          >
            <img src={assets.download_icon} alt="History Icon" />
            <p className={`fade ${extended ? "block" : "none"}`}>
              Download App
            </p>
          </a>
          <div
            className="bottom-item recent-entry"
            onClick={() => handleSettingsClick(user, loadingUser)}
          >
            <img src={assets.setting_icon} alt="Settings Icon" />
            <p className={`fade ${extended ? "block" : "none"}`}>Settings</p>
          </div>
        </div>
        <SettingsModal
          isOpen={isSettingsModalOpen}
          onClose={closeSettingsModal}
        />
      </aside>
    </div>
  );
};

export default Sidebar;
