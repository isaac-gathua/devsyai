// CardPopup.js
import React from 'react';
import './CardPopup.css'; // Make sure to use the updated CSS file

const CardPopup = ({ title, description, buttonText, onClose, onButtonClick, isVisible = true }) => {
  if (!isVisible) {
    return null; // Don't render the card if not visible
  }

  return (
    // The outermost div now represents the card itself, not an overlay
    <div className="promo-card" >
     
      <h3 className="promo-card__title">{title}</h3>
      <p className="promo-card__description">{description}</p>
      {onButtonClick && ( // Only render button if onButtonClick prop is provided
        <button className="promo-card__action-button" onClick={onButtonClick}>
          {buttonText}
        </button>
      )}
       {onClose && ( // Only render close button if onClose prop is provided
        <button className="promo-card__close-button" onClick={onClose}>
          &times;
        </button>
      )}
    </div>
  );
};

export default CardPopup;