import React, { useState } from "react";
import Modal from "react-modal";
import "./ShareModal.css"; // Import the dedicated CSS file for ShareModal
import { assets } from "../../assets/assets.js";

Modal.setAppElement("#root");

const AdvertModal = ({ isOpen, onClose }) => {
  const [isLoading, setIsLoading] = useState(true);

  const handleIframeLoad = () => {
    setIsLoading(false);
  };

  return (
    <Modal
      isOpen={isOpen}
      onRequestClose={onClose}
      className="share-modal-content modal-content"
      overlayClassName="modal-overlay"
    >
      {isLoading && (
        <>
          <center>
            {" "}
            <img
              src={assets.loading_icon}
              style={{ width: "5%" }}
              className="share-modal-loading-icon"
              alt="Loading"
            />
          </center>
        </>
      )}
      <iframe
        src="https://auth.devsytech.com/feedback"
        width="100%"
        height="500px"
        onLoad={handleIframeLoad}
        style={{ display: isLoading ? "none" : "block" }} // Hide iframe initially
      />
    </Modal>
  );
};

export default AdvertModal;
