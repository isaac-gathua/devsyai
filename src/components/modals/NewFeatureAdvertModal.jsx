import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MdClose } from "react-icons/md";
import { useNavigate } from "react-router-dom";
import { Button } from "@mui/material"; // Assuming you have MUI installed
// Import the CSS file (ensure ChatListModal.css is in the same directory or adjust path)
import "./ChatListModal.css";

// You might still want a placeholder or fallback image if assets.conversation_advert isn't always reliable
// const FALLBACK_IMAGE_URL = "https://placehold.co/800x200/2b2b2b/aaaaaa?text=New+Feature+Coming+Soon!";

const NewFeatureAdvertModal = ({ isOpen, onClose, isLoggedIn, currentUserId }) => {
  const navigate = useNavigate();
  const [advertData, setAdvertData] = useState(null); // Stores the fetched advert details
  const [loadingAdvert, setLoadingAdvert] = useState(true); // Loading state for advert fetch

  // Function to fetch an advert from the backend
  const fetchAdvert = useCallback(async () => {
    if (!isLoggedIn || !currentUserId) {
      // Don't fetch if not logged in or user ID is unavailable
      setAdvertData(null);
      setLoadingAdvert(false);
      return;
    }

    setLoadingAdvert(true);
    try {
      const response = await fetch('https://auth.devsytech.com/advert?currentUserId='+ currentUserId, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
         
        },
        
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      if (result.success && result.advert) {
        setAdvertData(result.advert);
      } else {
        setAdvertData(null); // No advert to show or already seen
        console.log("No new adverts available or backend error:", result.message);
      }
    } catch (error) {
      console.error("Error fetching advert:", error);
      setAdvertData(null);
    } finally {
      setLoadingAdvert(false);
    }
  }, [isLoggedIn, currentUserId]); // Add currentUserId to dependencies

  // Function to mark an advert as seen
  const markAdvertAsSeen = useCallback(async (advertId) => {
    if (!isLoggedIn || !currentUserId || !advertId) {
      return;
    }

    try {
      const response = await fetch('https://auth.devsytech.com/advert', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // IMPORTANT: If your advert.php uses headers for user_id, pass it here
          
        },
        body: JSON.stringify({ advert_id: advertId, currentUserId: currentUserId }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      if (!result.success) {
        console.warn("Failed to mark advert as seen:", result.message);
      }
    } catch (error) {
      console.error("Error marking advert as seen:", error);
    }
  }, [isLoggedIn, currentUserId]);

  // Effect to fetch advert when modal is open and user is logged in
  useEffect(() => {
    if (isOpen) { // Only fetch if the modal is intended to be open
      fetchAdvert();
    } else {
      // Reset advert data when modal closes
      setAdvertData(null);
      setLoadingAdvert(true);
    }
  }, [isOpen, fetchAdvert]);

  // Handle "Check it out" button click
  const handleCheckItOut = () => {
    if (advertData) {
      markAdvertAsSeen(advertData.id); // Mark advert as seen
    }
    onClose(); // Close the modal
    // Navigate to the specified link from advertData or default to #conversations
    navigate(advertData?.button_link || '');
  };

  // Handle modal close (e.g., clicking close button or overlay)
  const handleCloseModal = () => {
    if (advertData) {
      markAdvertAsSeen(advertData.id); // Mark advert as seen even if not interacted with button
    }
    onClose();
  };

  // Variants for Framer Motion animations (remain the same)
  const overlayVariants = {
    hidden: { opacity: 0, pointerEvents: "none" },
    visible: {
      opacity: 1,
      pointerEvents: "auto",
      transition: { duration: 0.3, ease: "easeOut" },
    },
    exit: {
      opacity: 0,
      pointerEvents: "none",
      transition: { duration: 0.3, ease: "easeIn" },
    },
  };

  const modalVariants = {
    hidden: { scale: 0.8, opacity: 0, y: -50 },
    visible: {
      scale: 1,
      opacity: 1,
      y: 0,
      transition: { duration: 0.3, ease: "easeOut" },
    },
    exit: {
      scale: 0.8,
      opacity: 0,
      y: 50,
      transition: { duration: 0.3, ease: "easeIn" },
    },
  };

  // Do not render if not open, not logged in, still loading, or no advert data
  if (!isOpen || !isLoggedIn || loadingAdvert || !advertData) {
    return null;
  }

  return (
    <AnimatePresence>
      {/* Conditionally render motion.div only when all conditions are met */}
      {isOpen && isLoggedIn && !loadingAdvert && advertData && (
        <motion.div
          className="advert-modal-overlay"
          variants={overlayVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          onClick={(e) => {
            // Check if click target is specifically the overlay, not its children
            if (e.target.className.includes("advert-modal-overlay")) {
              handleCloseModal(); // Use the new handler
            }
          }}
        >
          <motion.div
            className="advert-modal-content"
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside the modal content
          >
            <button className="advert-close-button" onClick={handleCloseModal}> {/* Use the new handler */}
              <MdClose />
            </button>
            <div className="advert-image-container">
              <img
                // Use advertData.image_url, with assets.conversation_advert as a fallback
                src={advertData.image_url || assets.conversation_advert}
                alt={advertData.title || "New Feature Announcement"}
                className="advert-image"
                
              />
            </div>
            <div className="advert-text-content">
              <h3>{advertData.title}</h3>
              <p>{advertData.description}</p>
              <Button
                variant="contained"
                color="primary"
                sx={{
                  borderRadius: "20px",
                  textTransform: "none",
                }}
                onClick={handleCheckItOut}
              >
                {advertData.button_text}
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default NewFeatureAdvertModal;
