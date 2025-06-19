import { useState, useEffect, useRef } from "react";

import { useNavigate, useParams, useLocation, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import "./Main.css";
import { assets } from "../../assets/assets.js";
import { marked } from "marked";
import {
  Tooltip as TooltipMui,
  Box,
  Button,
  CircularProgress,
} from "@mui/material";
import Session from "../Session";
import runChat from "../../config/Model";
import runStreamChat from "../../config/ModelStream";
import ShareModal from "../modals/ShareModal";
import NewFeatureAdvertModal from "../modals/NewFeatureAdvertModal";
import PricingModal from "../modals/PricingModal";
import AdvertModal from "../modals/AdvertModal";
import Prism from "prismjs";
import "prismjs/themes/prism-tomorrow.css";
import "prismjs/components/prism-python";
import "prismjs/components/prism-javascript";
import "prismjs/components/prism-css";
import "prismjs/components/prism-bash";
import Tesseract from "tesseract.js";
import ReactMarkdown from "react-markdown";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { dark } from "react-syntax-highlighter/dist/esm/styles/prism";
import { CopyToClipboard } from "react-copy-to-clipboard";
import CodeBlock from "./CodeBlock";
import { FaRegCopy } from "react-icons/fa6";
import { Snackbar, Alert } from "@mui/material";
import Ripple from "react-waves-effect";
import { BsStars } from "react-icons/bs";
import { MdOutlineStarRate } from "react-icons/md";
import { MdOutlineMenu, MdOutlineSettings } from "react-icons/md";
import { FiUpload } from "react-icons/fi";
import {
  FaCheck,
  FaRegThumbsUp,
  FaRegThumbsDown,
  FaRedo,
  FaShareAlt,
  FaEllipsisV,
  FaRegPaperPlane,
  FaBook,
} from "react-icons/fa";
import { CgAttachment } from "react-icons/cg";
import { InlineMath, BlockMath } from "react-katex";
import { CiGlobe } from "react-icons/ci";
import {
  MdOutlineSend,
  MdOutlineStopCircle,
  MdClose,
  MdOutlineSearch,
  MdOutlineLibraryBooks,
} from "react-icons/md";
import { BiMicrophone } from "react-icons/bi";
import { toast, ToastContainer } from "react-toastify";
import { Tooltip } from "react-tooltip";
import "react-tooltip/dist/react-tooltip.css";
import { FaCode } from "react-icons/fa6";
import { FaRegCompass } from "react-icons/fa";
import { FaRegLightbulb } from "react-icons/fa";
import { LuMessageCircle } from "react-icons/lu";
import * as pdfjsLib from "pdfjs-dist";
import mammoth from "mammoth";
import { FaFilePdf, FaFileWord, FaFileAlt, FaFileImage } from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";

// Set pdfjs worker
pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.js";

const Main = ({ user, isLoggedIn }) => {
  const resultRef = useRef(null);
  const mainRef = useRef(null);
  const navigate = useNavigate();
  const { chatId: urlChatId } = useParams();
  const [profilePopupVisible, setProfilePopupVisible] = useState(false);
  const profileIconRef = useRef(null);
  const [textareaHeight, setTextareaHeight] = useState("auto");
  const [chatId, setChatId] = useState(null);
  const { chat_Id } = useParams();
  const [userMessage, setUserMessage] = useState("");
  const [chatID, setChatID] = useState("");
  const chatboxRef = useRef(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showStreamingLoader, setShowStreamingLoader] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalAdvertOpen, setModalAdvertOpen] = useState(false);
  const [pricingmodalOpen, setpricingModalOpen] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [uploadedFile, setUploadedFile] = useState(null);
  const fileInputRef = useRef(null);
  const [extractedText, setExtractedText] = useState("");
  const [isExtractingText, setIsExtractingText] = useState(false);
  const [zoomedImageUrl, setZoomedImageUrl] = useState(null);
  const [isInitializing, setIsInitializing] = useState(false);
  const [isLargeDevice, setIsLargeDevice] = useState(false);
  const [shouldFetch, setShouldFetch] = useState(false);
  const [unauthenticatedMessageCount, setUnauthenticatedMessageCount] =
    useState(0);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [showAdvertModal, setShowAdvertModal] = useState(true);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState("success");
  const [currentPlan, setCurrentPlan] = useState(null);
  const abortControllerRef = useRef(null);
  const [isRecording, setIsRecording] = useState(false);
  const recognitionRef = useRef(null);
  const [isStreamingComplete, setIsStreamingComplete] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState(""); // For interim speech results

  const MAX_LENGTH = 50000;

  function truncateText(text, maxLength = MAX_LENGTH) {
    if (typeof text !== "string") {
      return "";
    }
    return text.length > maxLength
      ? text.substring(0, maxLength - 3) + "..."
      : text;
  }

  const showSnackbar = (message, severity) => {
    setSnackbarMessage(message);
    setSnackbarSeverity(severity);
    setSnackbarOpen(true);
  };

  const handleSnackbarClose = (event, reason) => {
    if (reason === "clickaway") return;
    setSnackbarOpen(false);
  };

  const [expandedIds, setExpandedIds] = useState({});
  const submitIconRef = useRef(null);
  const isButtonDisabled =
    (!userMessage.trim() && !uploadedFile) ||
    loading ||
    isExtractingText ||
    isInitializing;
  const toggleExpand = (id) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };
  const [isSearchActive, setIsSearchActive] = useState(false);

  const handleWebSearch = () => {
    setIsSearchActive(!isSearchActive);
  };
  const location = useLocation();

  useEffect(() => {
    if (location.state?.isInternalNavigation) {
      window.history.replaceState({}, document.title);
    }
  }, [location]);

  useEffect(() => {
    const handleResize = () => {
      setIsLargeDevice(window.innerWidth >= 768);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  function getChatIdUrl() {
    const match = window.location.href.match(/\/chat\/([a-fA-F0-9-]{36})/);
    return match ? match[1] : null;
  }

  useEffect(() => {
    const id = getChatIdUrl();
    if (!id) {
      navigate("/");
    } else {
      setChatId(id);
      fetchMessages(id);
    }
  }, []);

  const speak = (text) => {
    const utterance = new SpeechSynthesisUtterance(text);
    window.speechSynthesis.speak(utterance);
  };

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
        const content = messageText.substring(
          startIndex + startMarker.length,
          endIndex
        );
        const [, url] = content.split(", ");
        imageUrl = url;
      }
    }
    if (imageUrl) setZoomedImageUrl(imageUrl);
  };

  const getConversationContext = () => {
    const previousMessages = messages.slice(-5); // Consider last 5 messages
    const maxContextLength = 1000; // Increased for better context
    const messagesToSummarize = previousMessages.filter(
      (msg) => msg.sender === "user" || msg.sender === "ai"
    );

    if (messagesToSummarize.length === 0) return "";

    const conversationText = messagesToSummarize
      .map((msg) => {
        const cleanMessage = msg.message
          .replace(/%%[^%]+%%/g, "")
          .split("\n")
          .filter((line) => {
            const trimmed = line.trim();
            return !["const", "function", "import", "```"].some((prefix) =>
              trimmed.startsWith(prefix)
            );
          })
          .join(" ");
        return `${
          msg.sender === "user" ? "User" : "Assistant"
        }: ${cleanMessage}`;
      })
      .join("\n");

    const keywords = extractKeywords(conversationText);
    const importantSentences = extractImportantSentences(
      conversationText,
      keywords
    );
    let context = `Recent conversation summary:\n${importantSentences.join(
      "\n"
    )}\n\nKey topics: ${keywords.join(", ")}\n`;

    const intent = analyzeIntent(conversationText);
    context += `Conversation intent: ${intent}\n`;

    return context.length > maxContextLength
      ? context.substring(0, maxContextLength) + "..."
      : context;
  };

  const analyzeIntent = (text) => {
    const questionWords = ["what", "how", "why", "where", "when", "who"];
    const commandWords = ["write", "create", "generate", "explain"];

    if (questionWords.some((word) => text.toLowerCase().includes(word))) {
      return "Question/Information Seeking";
    } else if (commandWords.some((word) => text.toLowerCase().includes(word))) {
      return "Task/Instruction";
    } else {
      return "General Conversation";
    }
  };

  const extractKeywords = (text) => {
    const stopWords = new Set([
      "the",
      "is",
      "are",
      "in",
      "a",
      "an",
      "and",
      "of",
      "to",
      "for",
      "with",
      "about",
      "on",
      "at",
      "by",
      "from",
      "but",
      "or",
      "so",
      "as",
      "which",
      "that",
      "this",
      "these",
      "those",
      "it",
      "its",
      "he",
      "him",
      "his",
      "she",
      "her",
      "hers",
      "we",
      "us",
      "our",
      "ours",
      "you",
      "your",
      "yours",
      "they",
      "them",
      "their",
      "theirs",
      "be",
      "been",
      "being",
      "have",
      "has",
      "had",
      "do",
      "does",
      "did",
      "can",
      "could",
      "may",
      "might",
      "must",
      "will",
      "would",
      "shall",
      "should",
    ]);
    const words = text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, "")
      .split(/\s+/)
      .filter((word) => word.length > 3 && !stopWords.has(word));

    const totalDocs = messages.length || 1;
    const counts = {};
    words.forEach((word) => (counts[word] = (counts[word] || 0) + 1));

    const tfidf = Object.keys(counts).map((word) => ({
      word,
      score: counts[word] * Math.log(totalDocs / (1 + (counts[word] || 1))),
    }));

    return tfidf
      .sort((a, b) => b.score - a.score)
      .slice(0, 8)
      .map((item) => item.word);
  };

  const extractImportantSentences = (text, keywords) => {
    const sentences = text.split(/(?<!\w\.\w.)(?<![A-Z][a-z]\.)(?<=\.|\?)\s/);
    const keywordSet = new Set(keywords.map((k) => k.toLowerCase()));

    return sentences
      .map((sentence) => {
        const words = sentence
          .toLowerCase()
          .replace(/[^a-z0-9\s]/g, "")
          .split(/\s+/);
        const keywordCount = words.filter((word) =>
          keywordSet.has(word)
        ).length;
        return { sentence, score: keywordCount / (words.length || 1) };
      })
      .filter((obj) => obj.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5)
      .map((obj) => obj.sentence.trim());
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
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [profileIconRef]);

  function generateHexadecimal(length) {
    const characters = "0123456789abcdef";
    return Array.from(
      { length },
      () => characters[Math.floor(Math.random() * characters.length)]
    ).join("");
  }

  function generateUUID() {
    return `67${generateHexadecimal(6)}-${generateHexadecimal(
      4
    )}-8${generateHexadecimal(3)}-${generateHexadecimal(
      4
    )}-${generateHexadecimal(12)}`;
  }

  const initializeChatSession = async (Prompt) => {
    if (isInitializing) return;
    setIsInitializing(true);
    const id = generateUUID();
    setChatId(id);
    fetchMessages(false);
    try {
      const response = await fetch("https://auth.devsytech.com/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chatId: id,
          userId: user ? user.id : null,
          prompt: Prompt,
          message: "Chat session initialized",
        }),
      });
      if (!response.ok) throw new Error("Failed to initialize chat session. ");
      window.history.replaceState(null, "", `/chat/${id}`);
      fetchRecentConversations();
      return id;
    } catch (error) {
      console.error("Error initializing chat session:", error);
      showSnackbar(
        "Failed to initialize chat session! You are offline!",
        "error"
      );
    } finally {
      setIsInitializing(false);
    }
  };

  function scrollToBottom() {
    setTimeout(() => {
      const ref = isLargeDevice ? mainRef.current : resultRef.current;
      if (ref) {
        ref.scrollTo({ top: ref.scrollHeight, behavior: "smooth" });
      }
    }, 100);
  }

  function scrollToTopSmoothly() {
    setTimeout(() => {
      const ref = isLargeDevice ? mainRef.current : resultRef.current;
      if (ref) {
        ref.scrollTo({ top: 0, behavior: "smooth" });
        ref.style.paddingBottom = "40vh";
      }
    }, 100);
  }

  function scrollMessages() {
    setTimeout(() => {
      const ref = isLargeDevice ? mainRef.current : resultRef.current;
      if (ref) {
        ref.scrollTo({ top: 0, behavior: "smooth" });
        ref.style.paddingBottom = "10vh";
      }
    }, 100);
  }

  function storeUserMessage(message, chatID) {
    if (!chatID) return;
    fetch("https://auth.devsytech.com/save-user-message", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chatID, sender: "user", message }),
    }).catch((error) => console.error("Error storing user message:", error));
  }

  function storeMessage(response, chatID) {
    if (!chatID) return;
    fetch("https://auth.devsytech.com/save_messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chatID, sender: "devsyai", response }),
    }).catch((error) => console.error("Error storing user message:", error));
  }

  const handleKeyDown = (event) => {
    if (event.key === "Enter") {
      if (isLargeDevice) {
        if (!event.shiftKey) {
          event.preventDefault();
          if (userMessage.trim() || uploadedFile) {
            createPrompt();
          } else {
            showSnackbar("Please enter a message or upload a file.", "warning");
          }
        } else {
          setUserMessage((prev) => prev + "\n");
        }
      } else {
        event.preventDefault();
        setUserMessage((prev) => prev + "\n");
        console.log("Cannot submit with Enter on small devices.");
      }
    }
  };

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
    setTimeout(async () => {
      try {
        const response = await fetch(`https://auth.devsytech.com/get-messages?chatId=${chatId}`, {
          method: "GET",
          credentials: "include",
        });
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
            setLoadingMessages(false);
            Prism.highlightAll();
            scrollMessages();
          } else {
            console.error("Error fetching messages:", data.message);
            showSnackbar(
              "An Error Occurred while fetching messages! Please try again later.",
              "error"
            );
          }
        }
      } catch (error) {
        console.error("Error fetching messages:", error);
        showSnackbar(
          "Error fetching messages! please check your internet connection and try again.",
          "error"
        );
      } finally {
        setLoadingMessages(false);
      }
    }, 1000);
  };

  useEffect(() => {
    window.fetchMessages = fetchMessages;
  }, []);

  const handleNewChat = async () => {
    setMessages([]);
  };

  useEffect(() => {
    window.handleNewChat = handleNewChat;
  }, []);

  // Drag and Drop Handlers
  const handleDragOver = (e) => {
    e.preventDefault();
    if (!isLoggedIn) return;
    setIsDragging(true);
  };

  const handleDragEnter = (e) => {
    e.preventDefault();
    if (!isLoggedIn) return;
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    if (!isLoggedIn) return;
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (!isLoggedIn) {
      showSnackbar("Login to access full features", "error");
      return;
    }
    const file = e.dataTransfer.files[0];
    if (file) {
      const maxFileSize = 5 * 1024 * 1024; // 5MB
      if (file.size > maxFileSize) {
        showSnackbar("File size exceeds 5MB limit.", "error");
        return;
      }
      if (file.type === "text/csv") {
        showSnackbar("CSV files are not supported.", "error");
        return;
      }
      handleFileUpload({ target: { files: [file] } });
    }
  };

  const handleFileUpload = (e) => {
    if (!isLoggedIn) {
      showSnackbar("Login to access full features", "error");
      return;
    }
    const file = e.target.files[0];
    if (!file) return;

    const fileType = file.type;
    const fileName = file.name;
    const maxFileSize = 5 * 1024 * 1024; // 5MB

    if (file.size > maxFileSize) {
      showSnackbar("File size exceeds 5MB limit.", "error");
      return;
    }

    if (fileType === "text/csv") {
      showSnackbar("CSV files are not supported.", "error");
      return;
    }

    setIsExtractingText(true);
    const reader = new FileReader();

    reader.onload = async () => {
      try {
        if (fileType.startsWith("image/")) {
          setUploadedFile({
            type: fileType,
            name: fileName,
            preview: reader.result,
          });
          Tesseract.recognize(reader.result, "eng")
            .then(({ data: { text } }) => {
              setExtractedText(text);
              setIsExtractingText(false);
            })
            .catch(() => {
              showSnackbar("Error extracting text from image.", "error");
              setIsExtractingText(false);
            });
        } else if (fileType === "application/pdf") {
          try {
            const typedArray = new Uint8Array(reader.result);
            const pdf = await pdfjsLib.getDocument(typedArray).promise;
            if (pdf.numPages > 5) {
              showSnackbar(
                "PDF has more than 5 pages. Please upload a smaller PDF.",
                "error"
              );
              setIsExtractingText(false);
              return;
            }
            let text = "";
            for (let i = 1; i <= Math.min(pdf.numPages, 3); i++) {
              const page = await pdf.getPage(i);
              const content = await page.getTextContent();
              text += content.items.map((item) => item.str).join(" ") + "\n";
            }
            setUploadedFile({ type: fileType, name: fileName, preview: null });
            setExtractedText(text);
            setIsExtractingText(false);
          } catch (error) {
            console.error("Error extracting text from PDF:", error);
            showSnackbar("Error extracting text from PDF.", "error");
            setIsExtractingText(false);
          }
        } else if (
          fileType ===
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        ) {
          mammoth
            .extractRawText({ arrayBuffer: reader.result })
            .then((result) => {
              setUploadedFile({
                type: fileType,
                name: fileName,
                preview: null,
              });
              setExtractedText(result.value);
              setIsExtractingText(false);
            })
            .catch((err) => {
              console.error("Error extracting text from DOCX:", err);
              showSnackbar("Error extracting text from DOCX.", "error");
              setIsExtractingText(false);
            });
        } else if (fileType === "text/plain") {
          setUploadedFile({ type: fileType, name: fileName, preview: null });
          setExtractedText(reader.result);
          setIsExtractingText(false);
        } else {
          showSnackbar("Unsupported file type.", "error");
          setIsExtractingText(false);
        }
      } catch (error) {
        console.error("Error processing file:", error);
        showSnackbar("Error processing file.", "error");
        setIsExtractingText(false);
      }
    };

    reader.onerror = () => {
      showSnackbar("Error reading file.", "error");
      setIsExtractingText(false);
    };

    if (fileType.startsWith("image/")) {
      reader.readAsDataURL(file);
    } else if (fileType === "text/plain") {
      reader.readAsText(file);
    } else {
      reader.readAsArrayBuffer(file);
    }
  };

  const handleFileButtonClick = () => {
    if (!isLoggedIn) {
      showSnackbar("Login to access full features", "error");
      return;
    }
    fileInputRef.current.click();
  };

  const handlePaste = (e) => {
    if (!isLoggedIn) {
      showSnackbar("Login to access full features", "error");
      return;
    }
    const items = (e.clipboardData || e.originalEvent.clipboardData).items;
    for (const item of items) {
      if (item.type.indexOf("image") !== -1) {
        const blob = item.getAsFile();
        const reader = new FileReader();
        reader.onloadstart = () => setIsExtractingText(true);
        reader.onload = (event) => {
          setUploadedFile({
            type: "image/png",
            name: "pasted_image.png",
            preview: event.target.result,
          });
          Tesseract.recognize(event.target.result, "eng")
            .then(({ data: { text } }) => {
              setExtractedText(text);
              setIsExtractingText(false);
            })
            .catch(() => {
              showSnackbar("Error extracting text from pasted image.", "error");
              setIsExtractingText(false);
            });
        };
        reader.readAsDataURL(blob);
        return;
      }
    }
  };

 useEffect(() => {
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SpeechRecognition) {
    recognitionRef.current = new SpeechRecognition();
    recognitionRef.current.continuous = true; // Changed to false for discrete recognition
    recognitionRef.current.interimResults = true; // Show interim results
    recognitionRef.current.lang = "en-US";
    recognitionRef.current.maxAlternatives = 1; // Reduce alternatives

    let timeoutId;
    recognitionRef.current.onresult = (event) => {
      let finalTranscript = "";
      let interimTranscript = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript + " ";
        } else {
          interimTranscript += transcript;
        }
      }

      setInterimTranscript(interimTranscript);
      setUserMessage((prev) => {
        const newMessage =
          prev + (prev && finalTranscript ? " " : "") + finalTranscript;
        return newMessage;
      });

      // Reset timeout on each result
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        if (isRecording) {
          recognitionRef.current.stop();
          setIsRecording(false);
          showSnackbar("Recording stopped due to inactivity.", "info");
        }
      }, 10000); // 10-second inactivity timeout

      updateTextareaHeight();

      // Restart recognition after processing final result
      if (isRecording && finalTranscript) {
        recognitionRef.current.start();
      }
    };

    recognitionRef.current.onerror = (event) => {
      console.error("Speech recognition error:", event.error);
      showSnackbar("Speech recognition error. Please try again.", "error");
      setIsRecording(false);
      clearTimeout(timeoutId);
    };

    recognitionRef.current.onend = () => {
      setIsRecording(false);
      setInterimTranscript("");
      clearTimeout(timeoutId);
      showSnackbar("Recording stopped.", "info");
    };
  } else {
    console.warn("SpeechRecognition API not supported in this browser.");
  }

  return () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
  };
}, []);

  const handleSpeechToggle = () => {
    if (!recognitionRef.current) {
      showSnackbar(
        "Speech recognition is not supported in this browser.",
        "error"
      );
      return;
    }

    if (isRecording) {
      recognitionRef.current.stop();
    } else {
      setInterimTranscript("");
      setIsRecording(true);
      recognitionRef.current.start();
      showSnackbar("Recording started. Speak clearly.", "info");
    }
  };

  async function regenerateResponse(index) {
    if (!isLoggedIn) {
      showSnackbar("Please log in to regenerate responses", "error");
      return;
    }

    const userMessageIndex = index - 1;
    if (userMessageIndex < 0 || messages[userMessageIndex].sender !== "user")
      return;

    const originalUserMessage = messages[userMessageIndex].message;
    const chatID = getChatIdUrl();

    try {
      setLoading(true);
      setShowStreamingLoader(true);
      setIsStreamingComplete(false);

      setMessages((prev) => {
        const newMessages = [...prev];
        newMessages[index] = { sender: "ai", message: "" };
        return newMessages;
      });

      const contextPrefix = getConversationContext()
        ? `Conversation Context:\n${truncateText(
            getConversationContext()
          )}\n\nCurrent Question: `
        : "";
      const fullPrompt = isSearchActive
        ? `Search on Google for: ${contextPrefix}${originalUserMessage}`
        : `${contextPrefix}${originalUserMessage}`;

      if (currentPlan === "Free") {
        try {
          abortControllerRef.current = new AbortController();
          const stream = runStreamChat(fullPrompt);
          let finalResponse = "";

          for await (const chunk of stream) {
            if (abortControllerRef.current.signal.aborted) break;
            finalResponse = chunk;
            setMessages((prev) => {
              const newMessages = [...prev];
              newMessages[index] = { sender: "ai", message: chunk };
              return newMessages;
            });
          }

          await storeMessage(finalResponse, chatID);
          setIsStreamingComplete(true);
          return;
        } catch (error) {
          console.warn(
            "Streaming failed, falling back to non-streaming:",
            error
          );
          showSnackbar(
            "High demand detected! Switching to backup models for better performance.",
            "info"
          );
        }
      }

      const responseJson = await runChat(fullPrompt);
      const responseMessage = JSON.parse(responseJson).response;
      setMessages((prev) => {
        const newMessages = [...prev];
        newMessages[index] = { sender: "ai", message: responseMessage };
        return newMessages;
      });
      await storeMessage(responseMessage, chatID);
      setIsStreamingComplete(true);
    } catch (error) {
      console.error("Error regenerating response:", error);
      showSnackbar("Failed to regenerate response. Please try again.", "error");
      setMessages((prev) => {
        const newMessages = [...prev];
        newMessages[index] = {
          sender: "ai",
          message: "Failed to regenerate response. Please try again.",
        };
        return newMessages;
      });
    } finally {
      setLoading(false);
      setShowStreamingLoader(false);
      setIsStreamingComplete(true);
      scrollToBottom();
    }
  }

  async function createPrompt() {
    if (!userMessage.trim() && !uploadedFile) {
      showSnackbar("Please enter a message or upload a file.", "warning");
      return;
    }

    if (isLoggedIn) {
      const MAX_RETRIES = 3;

      try {
        fetchMessages(false);
        let chatID = getChatIdUrl();
        if (!chatID) {
          const initialPrompt = truncateText(
            userMessage || "User Requesting Assistance"
          );
          chatID = await initializeChatSession(initialPrompt);
        }

        let currentPrompt = truncateText(
          userMessage || "User Requesting Assistance"
        );
        let messageToStore = userMessage;

        if (uploadedFile) {
          const formData = new FormData();
          const blob = uploadedFile.preview
            ? await fetch(uploadedFile.preview).then((res) => res.blob())
            : await (
                await fetch(URL.createObjectURL(fileInputRef.current.files[0]))
              ).blob();
          formData.append("file", blob, uploadedFile.name);

          const uploadResponse = await fetch("https://auth.devsytech.com/upload-file", {
            method: "POST",
            body: formData,
          });

          if (uploadResponse.ok) {
            const uploadResponseJson = await uploadResponse.json();
            const fileUrl = "https://auth.devsytech.com" + uploadResponseJson.fileUrl;
            messageToStore =
              userMessage + `%%${uploadedFile.name}, ${fileUrl}%%`;
            currentPrompt += `\nExtracted text from file: ${truncateText(
              extractedText || ""
            )}`;
          } else {
            showSnackbar("File upload failed.", "error");
          }

          setUploadedFile(null);
          setExtractedText("");
        }

        const contextPrefix = getConversationContext()
          ? `Conversation Context:\n${truncateText(
              getConversationContext()
            )}\n\nCurrent Question: `
          : "";
        let fullPrompt = isSearchActive
          ? `Search on Google for: ${contextPrefix}${currentPrompt}`
          : `${contextPrefix}${currentPrompt}`;

        setUserMessage("");
        setExtractedText("");
        scrollToTopSmoothly();
        scrollToBottom();
        setMessages((prev) => [
          ...prev,
          { sender: "user", message: messageToStore },
        ]);
        setMessages((prev) => [...prev, { sender: "ai", message: "" }]);
        setLoading(true);
        setShowStreamingLoader(true);
        setIsStreamingComplete(false);
        await storeUserMessage(messageToStore, chatID);

        setTimeout(() => {
          setShowStreamingLoader(false);
        }, 1500);

        async function safeRunChat(prompt) {
          let attempt = 0;
          let truncatedPrompt = prompt;
          while (attempt < MAX_RETRIES) {
            try {
              if (attempt > 0) {
                truncatedPrompt = truncateText(
                  truncatedPrompt,
                  Math.floor(MAX_LENGTH * (1 - attempt * 0.2))
                );
                console.warn(
                  `Retrying with truncated prompt (length=${truncatedPrompt.length})`
                );
              }
              const responseText = await runChat(truncatedPrompt);
              return JSON.parse(responseText);
            } catch (error) {
              console.error(`Attempt ${attempt + 1} failed:`, error);
              attempt++;
              if (attempt >= MAX_RETRIES) throw error;
            }
          }
        }

        if (currentPlan === "Free") {
          try {
            abortControllerRef.current = new AbortController();
            const stream = runStreamChat(fullPrompt);
            let finalResponse = "";
            setMessages((prev) => {
              const newMessages = [...prev];
              newMessages[newMessages.length - 1] = {
                sender: "ai",
                message: "",
              };
              return newMessages;
            });

            for await (const chunk of stream) {
              if (abortControllerRef.current.signal.aborted) break;
              finalResponse = chunk;
              setMessages((prev) => {
                const newMessages = [...prev];
                newMessages[newMessages.length - 1] = {
                  sender: "ai",
                  message: chunk,
                };
                return newMessages;
              });
            }

            await storeMessage(finalResponse, chatID);
            setIsStreamingComplete(true);
            return;
          } catch (error) {
            console.warn(
              "Streaming failed, falling back to non-streaming:",
              error
            );
            showSnackbar(
              "High demand detected! Switching to backup models for better performance.",
              "info"
            );
          }
        }

        try {
          const responseJson = await safeRunChat(fullPrompt);
          const responseMessage = responseJson.response;
          setMessages((prev) => {
            const newMessages = [...prev];
            newMessages[newMessages.length - 1] = {
              sender: "ai",
              message: responseMessage,
            };
            return newMessages;
          });
          await storeMessage(responseMessage, chatID);
          setIsStreamingComplete(true);
        } catch (error) {
          console.error("Error fetching AI response:", error);
          setMessages((prev) => {
            const newMessages = [...prev];
            newMessages[newMessages.length - 1] = {
              sender: "ai",
              message:
                "Server is currently busy! We are facing a lot of demand and we are currently working on it.",
            };
            return newMessages;
          });
          showSnackbar(
            "The server is currently busy, Please try again later.",
            "error"
          );
        }
      } catch (error) {
        console.error("Error in createPrompt:", error);
        showSnackbar(
          "An unexpected error occurred. Please try again.",
          "error"
        );
      } finally {
        setLoading(false);
        setShowStreamingLoader(false);
        setIsStreamingComplete(true);
        clearFile();
        if (abortControllerRef.current) {
          abortControllerRef.current = null;
        }
      }
    } else {
      if (!userMessage.trim() && !uploadedFile) {
        showSnackbar("Please enter a message or upload a file.", "warning");
        return;
      }

      setLoading(true);
      setShowStreamingLoader(true);
      setIsStreamingComplete(false);
      let currentPrompt = userMessage;
      setUserMessage("");
      setMessages((prev) => [
        ...prev,
        { sender: "user", message: currentPrompt },
      ]);
      setMessages((prev) => [...prev, { sender: "ai", message: "" }]);
      scrollToTopSmoothly();
      scrollToBottom();

      setUnauthenticatedMessageCount((prevCount) => prevCount + 1);
      const shouldPromptLogin = unauthenticatedMessageCount >= 15;
      const shouldRespond = !shouldPromptLogin && Math.random() > 0.3;

      if (shouldPromptLogin) {
        setMessages((prev) => {
          const newMessages = [...prev];
          newMessages[newMessages.length - 1] = {
            sender: "ai",
            message: `🚫 **Conversation Limit Reached**  
    You've reached the maximum of **15 messages** for unauthenticated users.  
    [Login](https://auth.devsytech.com/login) or [Create an Account](https://auth.devsytech.com/register) to continue.`,
          };
          return newMessages;
        });
        setLoading(false);
        setShowStreamingLoader(false);
        setIsStreamingComplete(true);
        scrollToTopSmoothly();
        scrollToBottom();
        return;
      }

      if (shouldRespond) {
        try {
          const responseText = await runChat(currentPrompt);
          const responseJson = JSON.parse(responseText);
          const formattedResponse = responseJson.response;
          setMessages((prev) => {
            const newMessages = [...prev];
            newMessages[newMessages.length - 1] = {
              sender: "ai",
              message: formattedResponse,
            };
            return newMessages;
          });
          storeMessage(responseJson.response);
          setIsStreamingComplete(true);
        } catch (error) {
          console.error("Error fetching AI response:", error);
          setMessages((prev) => {
            const newMessages = [...prev];
            newMessages[newMessages.length - 1] = {
              sender: "ai",
              message:
                "⚠️ Error fetching response. Please check your internet connection and try again!",
            };
            return newMessages;
          });
        } finally {
          setLoading(false);
          setShowStreamingLoader(false);
          setIsStreamingComplete(true);
          scrollToTopSmoothly();
          scrollToBottom();
        }
      } else {
        const loginMessages = [
          `🚀 **Upgrade Your Experience**  
    Unlock advanced features and faster responses by [creating an account](https://auth.devsytech.com/register) or [logging in](https://auth.devsytech.com/login).`,
          `🔑 **Secure Your Progress**  
    Save your conversation history and access premium features by [logging in](https://auth.devsytech.com/login) or [registering](https://auth.devsytech.com/register).`,
          `⏳ **Avoid Interruptions**  
    Continue uninterrupted by [creating an account](https://auth.devsytech.com/register) or [logging in](https://auth.devsytech.com/login).`,
        ];
        setMessages((prev) => {
          const newMessages = [...prev];
          newMessages[newMessages.length - 1] = {
            sender: "ai",
            message:
              loginMessages[Math.floor(Math.random() * loginMessages.length)],
          };
          return newMessages;
        });
        setLoading(false);
        setShowStreamingLoader(false);
        setIsStreamingComplete(true);
        scrollToTopSmoothly();
        scrollToBottom();
      }
    }
  }

  const clearFile = () => {
    setUploadedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = null;
  };

  const parseMessage = (message) => {
    const fileRegex = /%%([^,]+),\s*([^%]+)%%/;
    let text = message;
    let fileName = null;
    let fileUrl = null;

    const match = message.match(fileRegex);
    if (match) {
      fileName = match[1].trim();
      fileUrl = match[2].trim();
      text = message.replace(fileRegex, "").trim();
    }

    return { text, fileName, fileUrl };
  };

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

  useEffect(() => {
    const fetchCurrentPlan = async () => {
      try {
        const response = await fetch("https://auth.devsytech.com/check-active-plan", {
          method: "GET",
          credentials: "include",
        });
        const data = await response.json();
        if (data.success) {
          setCurrentPlan(data.plan);
        } else {
          console.error("Failed to fetch current plan:", data.message);
        }
      } catch (err) {
        console.error("Failed to fetch current plan:", err);
      }
    };
    fetchCurrentPlan();
  }, []);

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
    <>
      <Helmet>
        <title>Devsy AI</title>
        <meta
          name="description"
          content="Devsy AI is a cutting-edge artificial intelligence developed by Devsy Tech. Unlock AI-powered automation, content generation, and advanced computing solutions."
        />
        <meta
          name="keywords"
          content="Devsy AI, artificial intelligence, AI solutions, AI automation, machine learning, AI-powered tools, Devsy Tech, content generation, advanced computing"
        />
        <meta name="author" content="Devsy Tech" />
        <meta name="robots" content="index, follow" />
        <meta name="revisit-after" content="7 days" />

        <link rel="canonical" href="https://ai.devsytech.com/" />

        <meta property="og:title" content="Devsy AI - Intelligence Amplified" />
        <meta
          property="og:description"
          content="Discover Devsy AI, a powerful artificial intelligence created by Devsy Tech for automation, content generation, and advanced computing."
        />
        <meta
          property="og:image"
          content="https://ai.devsytech.com/ai-logo.ico"
        />
        <meta property="og:url" content="https://ai.devsytech.com/" />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Devsy AI" />
        <meta property="og:locale" content="en_US" />

        <meta name="twitter:card" content="summary_large_image" />
        <meta
          name="twitter:title"
          content="Devsy AI - Intelligence Amplified"
        />
        <meta
          name="twitter:description"
          content="Discover Devsy AI, a powerful artificial intelligence created by Devsy Tech for automation, content generation, and advanced computing."
        />
        <meta
          name="twitter:image"
          content="https://ai.devsytech.com/ai-logo.ico"
        />
        <meta name="twitter:url" content="https://ai.devsytech.com/" />
        <meta name="twitter:site" content="@DevsyTech" />
        <meta name="twitter:creator" content="@DevsyTech" />
      </Helmet>
      <main
        className="main"
        ref={mainRef}
        onDragOver={handleDragOver}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        style={{
          position: "relative",
          transition: "background-color 0.3s ease",
          backgroundColor: "var(--main-bg-color)",
        }}
      >
        <AnimatePresence>
          {isDragging && (
            <motion.div
              className="drag-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              style={{
                position: "fixed",
                top: 0,
                left: 0,
                width: "100vw",
                height: "100vh",
                backgroundColor: "rgba(0, 0, 0, 0.5)",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                zIndex: 999,
                border: "3px dashed #4a90e2",
                borderRadius: "8px",
                pointerEvents: "none",
              }}
            >
              <motion.div
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.2 }}
                style={{
                  height: "200px",
                  width: "400px",
                  backgroundColor: "var(--card-bg-color)",
                  color: "var(--text-primary) !important",
                  padding: "20px 40px",
                  borderRadius: "8px",
                  textAlign: "center",
                  boxShadow: "0 4px 8px rgba(0, 0, 0, 0.2)",
                }}
              >
                <p
                  style={{
                    fontSize: "18px",
                    fontWeight: "500",
                    marginTop: "10px",
                  }}
                >
                  Drop your file here
                </p>
                <p style={{ fontSize: "14px" }}>
                  Supports Images, PDFs, DOCX, TXT (Max 5MB)
                </p>
                <br />
                <center>
                  <FiUpload style={{ fontSize: "80px" }} />
                </center>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
        <nav className="nav">
          <div className="menu-icon-main-page-mobile menu-bars">
            <MdOutlineMenu
              style={{ color: "var(--text-primary)", cursor: "pointer" }}
              className="menu-icon-main-page-mobile bars"
              onClick={() =>
                window.toggleSidebarGlobally && window.toggleSidebarGlobally()
              }
            />
          </div>
          {user.plan === "Free" ? (
            <p
              className="app-name-class"
              onClick={() => {
                showSnackbar("You are currently using Devsy AI Free Plan", "success");
              }}
            >
              Devsy AI
            </p>
          ) : (
            <p className="app-name-class"  
             onClick={() => {
                showSnackbar("You are currently using Devsy AI "+ user.plan, "info");
              }}
              >Devsy AI {user.plan}</p>
          )}
          {isLoggedIn ? (
            <>
              <div
                ref={profileIconRef}
                style={{ position: "fixed", zIndex: "1000000" }}
              >
                <div className="float-right-nav">
                  {"Free" === user.plan ? (
                    <Button
                      variant="contained"
                      color="primary"
                      sx={{
                        borderRadius: "20px",
                        textTransform: "none",
                        position: "fixed",
                      }}
                      onClick={() => {
                        setpricingModalOpen(true);
                        navigate("#pricing"); // Add your navigation here
                      }}
                      className="btn-trydevsyaipl"
                    >
                      <BsStars /> Upgrade Plan
                    </Button>
                  ) : (
                    <Button
                      variant="contained"
                      color="primary"
                      sx={{
                        borderRadius: "20px",
                        textTransform: "none",
                        position: "fixed",
                      }}
                      onClick={() => setModalAdvertOpen(true)}
                      className="btn-trydevsyaipl"
                    >
                      <MdOutlineStarRate /> Rate Devsy AI
                    </Button>
                  )}
                  {isLargeDevice && (
                    <button
                      aria-label="User Profile"
                      onClick={handleProfileIconClick}
                      className="profile-icon-button"
                    >
                      <TooltipMui title={user.name}>
                        <img
                          src={user ? user.dp : assets.default_profile}
                          alt="User profile"
                          className="profile-icon-image"
                        />
                      </TooltipMui>
                    </button>
                  )}
                </div>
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
                    {user.plan === "Free" ? (
                      <div
                        className="popup-item"
                        onClick={() => {
                          setpricingModalOpen(true);
                          navigate("#pricing"); // Add your navigation here
                        }}
                      >
                        <BsStars />
                        Upgrade Plan
                      </div>
                    ) : (
                      <></>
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
              <Link
                to="/"
                className="mobi-new-chat1"
                style={{ background: "transparent" }}
              >
                <img
                  onClick={handleNewChat}
                  className="mobi-new-chat"
                  src={
                    document.body.classList.contains("dark-theme")
                      ? assets.new_chat_icon_light
                      : assets.new_chat_icon_dark
                  }
                  alt="Plus Icon"
                />
              </Link>
            </>
          ) : (
            <Link
              style={{ textDecoration: "none" }}
              to="/auth/login"
              className="login-button-nav"
            >
              Login
            </Link>
          )}
        </nav>
        <Box style={{ backgroundColor: "var(--main-bg-color)" }}>
          <div className="main-container">
            <AnimatePresence mode="wait">
              {messages.length === 0 && !loadingMessages ? (
                <motion.div
                  key="no-messages"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <br />
                  <br />
                  <div className="greet">
                    <center>
                      <span>
                        {isLoggedIn && user ? (
                          <>
                            Hello {user.name.trim().split(" ")[0]},
                            <br />
                            What can I help with?
                          </>
                        ) : (
                          "Hello, What can I help with?"
                        )}
                      </span>
                    </center>
                  </div>
                  <div className="cards">
                    <div
                      className="card"
                      onClick={() =>
                        setUserMessage(
                          "Write a short story set in a futuristic city where emotions are regulated by AI implants, but one person discovers a glitch that lets them feel everything."
                        )
                      }
                    >
                      <p>
                        Write a short story set in a futuristic city where
                        emotions...
                      </p>
                    </div>
                    <div
                      className="card"
                      onClick={() =>
                        setUserMessage(
                          "Explain quantum computing in a way a 5-year-old could understand, using a fun analogy"
                        )
                      }
                    >
                      <p>
                        Explain quantum computing in a way a 5-year-old could...
                      </p>
                    </div>
                    <div
                      className="card"
                      onClick={() =>
                        setUserMessage(
                          "Suggest five ways to streamline a small business’s supply chain using AI-driven tools."
                        )
                      }
                    >
                      <p>
                        Suggest five ways to streamline a small business’s
                        supply...
                      </p>
                    </div>
                    <div
                      className="card"
                      onClick={() =>
                        setUserMessage(
                          "Help me create a 30-day plan to improve my public speaking skills, with daily tasks and milestones."
                        )
                      }
                    >
                      <p>
                        Help me create a 30-day plan to improve my public...
                      </p>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="messages"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                >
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
                        <motion.div
                          key={index}
                          className={`message ${message.sender}`}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.2, delay: index * 0.1 }}
                        >
                          {message.sender === "user" ? (
                            <div
                              key={message.id || index}
                              className="result-title"
                            >
                              {message.message.startsWith("-]") ? (
                                <p>No text found in the image.</p>
                              ) : (
                                (() => {
                                  const uniqueId = `message-${
                                    message.id || index
                                  }`;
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
                                  const fileTypeInfo =
                                    getFileTypeInfo(fileName);

                                  const maxLength = 100;
                                  const needsTruncation =
                                    textBeforeFile.length > maxLength;
                                  const truncatedText = needsTruncation
                                    ? textBeforeFile.substring(0, maxLength) +
                                      "..."
                                    : textBeforeFile;

                                  const isExpanded =
                                    expandedIds[uniqueId] || false;

                                  const renderStyledFileContainer = (
                                    fName,
                                    fUrl,
                                    fTypeInfo
                                  ) => (
                                    <motion.div
                                      className="file-container"
                                      initial={{ scale: 0.95 }}
                                      animate={{ scale: 1 }}
                                      transition={{ duration: 0.2 }}
                                      style={{
                                        backgroundColor: "transparent",
                                        borderRadius: "8px",
                                        display: "inline-flex",
                                        alignItems: "center",
                                        padding: "8px 12px",
                                        border: "1px solid #ccc",
                                        marginTop: textBeforeFile
                                          ? "10px"
                                          : "0",
                                        cursor: fUrl
                                          ? "pointer"
                                          : "not-allowed",
                                        opacity: fUrl ? 1 : 0.6,
                                      }}
                                      onClick={() => {
                                        if (fUrl) {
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
                                    </motion.div>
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
                                            marginBottom: fileInfo
                                              ? "0"
                                              : "1em",
                                          }}
                                        >
                                          {isExpanded
                                            ? textBeforeFile
                                            : truncatedText}
                                          {needsTruncation && (
                                            <button
                                              className="expand-button"
                                              onClick={() =>
                                                toggleExpand(uniqueId)
                                              }
                                              style={{
                                                marginLeft: "5px",
                                                background: "none",
                                                border: "none",
                                                color: "#4a90e2",
                                                cursor: "pointer",
                                                padding: 0,
                                              }}
                                            >
                                              {isExpanded
                                                ? "Show Less"
                                                : "Show More"}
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
                              {loading &&
                              index === messages.length - 1 &&
                              (showStreamingLoader || !message.message) ? (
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
                                      components={{ code: CodeBlock }}
                                    >
                                      {message.message}
                                    </ReactMarkdown>
                                  </div>
                                  {(!loading ||
                                    index !== messages.length - 1) && (
                                    <div className="action-icons">
                                      <button
                                        onClick={() => {
                                          navigator.clipboard.writeText(
                                            message.message
                                          );
                                          showSnackbar(
                                            "Message copied to clipboard!",
                                            "success"
                                          );
                                        }}
                                        data-tooltip-id={`copy-tooltip-${index}`}
                                      >
                                        <FaRegCopy />
                                      </button>
                                      <Tooltip id={`copy-tooltip-${index}`}>
                                        <span>Copy</span>
                                      </Tooltip>
                                      <button
                                        onClick={() =>
                                          showSnackbar(
                                            "Noted! Thanks for your feedback!",
                                            "success"
                                          )
                                        }
                                        data-tooltip-id={`like-tooltip-${index}`}
                                      >
                                        <FaRegThumbsUp />
                                      </button>
                                      <Tooltip id={`like-tooltip-${index}`}>
                                        <span>Like</span>
                                      </Tooltip>
                                      <button
                                        onClick={() =>
                                          showSnackbar(
                                            "Message Flagged! Thanks for your feedback!",
                                            "success"
                                          )
                                        }
                                        data-tooltip-id={`dislike-tooltip-${index}`}
                                      >
                                        <FaRegThumbsDown />
                                      </button>
                                      <Tooltip id={`dislike-tooltip-${index}`}>
                                        <span>Dislike</span>
                                      </Tooltip>
                                      <button
                                        onClick={() => setModalOpen(true)}
                                        data-tooltip-id={`share-tooltip-${index}`}
                                      >
                                        <FaShareAlt />
                                      </button>
                                      <Tooltip id={`share-tooltip-${index}`}>
                                        <span>Share</span>
                                      </Tooltip>
                                      {index === messages.length - 1 && (
                                        <>
                                          <button
                                            onClick={() =>
                                              regenerateResponse(index)
                                            }
                                            data-tooltip-id={`regenerate-tooltip-${index}`}
                                            style={{
                                              cursor: "pointer",
                                              opacity: 1,
                                            }}
                                          >
                                            <FaRedo />
                                          </button>
                                          <Tooltip
                                            id={`regenerate-tooltip-${index}`}
                                          >
                                            <span>Regenerate</span>
                                          </Tooltip>
                                        </>
                                      )}
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          )}
                        </motion.div>
                      ))
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            <br />
            <br />
            <br />
            <div
              className="main-bottom"
              style={{ backgroundColor: "var(--main-bg-color)" }}
            >
              <div className="search-box">
                {uploadedFile && (
                  <motion.div
                    className="uploaded-file-container"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.2 }}
                  >
                    {isExtractingText ? (
                      <div className="extracting-text-wrapper">
                        <div className="extracting-text">
                          <div className="extracting-text__loader"></div>
                        </div>
                      </div>
                    ) : (
                      <>
                        {uploadedFile.type.startsWith("image/") ? (
                          <img
                            src={uploadedFile.preview}
                            alt="Uploaded"
                            className="uploaded-image"
                          />
                        ) : (
                          <div className="file-preview">
                            {uploadedFile.type === "application/pdf" && (
                              <FaFilePdf />
                            )}
                            {uploadedFile.type ===
                              "application/vnd.openxmlformats-officedocument.wordprocessingml.document" && (
                              <FaFileWord />
                            )}
                            {uploadedFile.type === "text/plain" && (
                              <FaFileAlt />
                            )}
                            <span>{uploadedFile.name}</span>
                          </div>
                        )}
                        <button
                          onClick={clearFile}
                          className="close-button"
                          style={{ color: "black" }}
                        >
                          <MdClose />
                        </button>
                      </>
                    )}
                  </motion.div>
                )}
                <textarea
                  style={{
                    height: textareaHeight,
                    resize: "none",
                    overflowY: "auto",
                  }}
                  onKeyDown={handleKeyDown}
                  value={
                    userMessage +
                    (interimTranscript ? ` ${interimTranscript}` : "")
                  }
                  rows={1}
                  type="text"
                  placeholder="Ask Devsy AI"
                  onChange={handleInputChange}
                  onPaste={handlePaste}
                />
                <div className="icons-row">
                  <div className="left-icons">
                    <div className="icon-container">
                      <TooltipMui title="Text Extraction Only!!(Images, Docs, Pdfs) Max Size 5MB">
                        <button type="button" onClick={handleFileButtonClick}>
                          <CgAttachment style={{ fontSize: "25px" }} />
                        </button>
                      </TooltipMui>
                      <input
                        type="file"
                        accept="image/*,.pdf,.docx,.txt"
                        style={{ display: "none" }}
                        onChange={handleFileUpload}
                        ref={fileInputRef}
                      />
                    </div>
                    <div className="icon-container">
                      <TooltipMui title="Web Search">
                        <button
                          type="button"
                          className={`btn-search ${
                            isSearchActive ? "active" : ""
                          }`}
                          onClick={handleWebSearch}
                        >
                          <CiGlobe
                            className="btn-icon"
                            style={{ fontSize: "12px" }}
                          />
                          <span className="btn-text">Search</span>
                        </button>
                      </TooltipMui>
                    </div>
                  </div>
                  <div className="right-icons">
                    <div className="icon-container">
                      <TooltipMui
                        title={
                          isRecording
                            ? "Stop Recording"
                            : "Start Speech-to-Text"
                        }
                      >
                        <motion.button
                          type="button"
                          className={`btn-speech ${
                            isRecording ? "active" : ""
                          }`}
                          onClick={handleSpeechToggle}
                          style={{
                            cursor: "pointer",
                            opacity: 1,
                            backgroundColor: isRecording
                              ? "#ff4d4f"
                              : "transparent",
                          }}
                          animate={
                            isRecording ? { scale: [1, 1.1, 1] } : { scale: 1 }
                          }
                          transition={
                            isRecording
                              ? { repeat: Infinity, duration: 1.5 }
                              : { duration: 0.2 }
                          }
                        >
                          <BiMicrophone style={{ fontSize: "24px" }} />
                        </motion.button>
                      </TooltipMui>
                    </div>
                    <div className="icon-container send-icon-container">
                      <TooltipMui
                        title={
                          loading && !isStreamingComplete
                            ? "Stop Generating"
                            : isButtonDisabled
                            ? "Please enter a message or upload a file"
                            : "Send"
                        }
                      >
                        <span>
                          <button
                            ref={submitIconRef}
                            type="submit"
                            onClick={createPrompt}
                            disabled={
                              isButtonDisabled &&
                              !(loading && !isStreamingComplete)
                            }
                            style={{
                              cursor:
                                isButtonDisabled &&
                                !(loading && !isStreamingComplete)
                                  ? "not-allowed"
                                  : "pointer",
                              opacity:
                                isButtonDisabled &&
                                !(loading && !isStreamingComplete)
                                  ? 0.6
                                  : 1,
                              backgroundColor: "transparent",
                            }}
                          >
                            <i className="send-icon">
                              {isInitializing ? (
                                <CircularProgress size={25} color="inherit" />
                              ) : loading && !isStreamingComplete ? (
                                <MdOutlineStopCircle
                                  style={{ fontSize: "25px" }}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (abortControllerRef.current) {
                                      abortControllerRef.current.abort();
                                      setLoading(false);
                                      setShowStreamingLoader(false);
                                      setIsStreamingComplete(true);
                                      setMessages((prev) => {
                                        const newMessages = [...prev];
                                        newMessages[newMessages.length - 1] = {
                                          sender: "ai",
                                          message:
                                            "Response generation stopped.",
                                        };
                                        return newMessages;
                                      });
                                    }
                                  }}
                                />
                              ) : (
                                <MdOutlineSend style={{ fontSize: "25px" }} />
                              )}
                            </i>
                          </button>
                        </span>
                      </TooltipMui>
                    </div>
                  </div>
                </div>
              </div>
              <p className="bottom-info">
                Devsy AI may display inaccurate info, so double-check.
              </p>
            </div>
          </div>
          <br />
          <br />
        </Box>
        {zoomedImageUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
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
          </motion.div>
        )}
        <AdvertModal
          isOpen={modalAdvertOpen}
          onClose={() => setModalAdvertOpen(false)}
        />
        <NewFeatureAdvertModal
          isOpen={showAdvertModal}
          onClose={() => setShowAdvertModal(false)}
          isLoggedIn={isLoggedIn}
          currentUserId={isLoggedIn ? user.id : null} // Pass user.id only if logged in, otherwise null
        />

        <ShareModal isOpen={modalOpen} onClose={() => setModalOpen(false)} />
        <PricingModal
          isOpen={pricingmodalOpen}
          onClose={() => setpricingModalOpen(false)}
        />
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
            sx={{ width: "100%" }}
          >
            {snackbarMessage}
          </Alert>
        </Snackbar>
      </main>
    </>
  );
};

export default Main;
