// src/components/WelcomeMessage.jsx
import React, { useEffect, useRef, useCallback } from "react";
import { FaTimes } from "react-icons/fa";

// styling constants (you had these)
const primaryBlue = "#1E88E5";
const lightTeal = "#26A69A";
const neutralDark = "#424242";
const neutralLight = "#F5F5F5";
const neutralGray = "#757575";

const WelcomeMessage = ({
  isOpen,
  onClose,
  userName,
  onAddClinicClicked,
  onOpenDashboardClicked,
}) => {
  const modalRef = useRef(null);

  // Close for session: store flag in sessionStorage so it won't re-open in same tab session
  const handleCloseTopRight = useCallback(() => {
    try {
      sessionStorage.setItem("welcomeClosedThisSession", "1");
    } catch (e) {}
    onClose();
  }, [onClose]);

  const handleAddClinic = useCallback(() => {
    onClose();
    if (onAddClinicClicked) onAddClinicClicked();
  }, [onClose, onAddClinicClicked]);

  const handleOpenDashboard = useCallback(() => {
    onClose();
    if (onOpenDashboardClicked) onOpenDashboardClicked();
  }, [onClose, onOpenDashboardClicked]);

  useEffect(() => {
    if (!isOpen) return;
    const btn = modalRef.current?.querySelector("button");
    btn?.focus();

    const handleEsc = (e) => {
      if (e.key === "Escape") handleCloseTopRight();
    };

    const handleTabKey = (e) => {
      const focusable = modalRef.current?.querySelectorAll(
        "button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])"
      );
      if (!focusable || focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.key === "Tab") {
        if (e.shiftKey) {
          if (document.activeElement === first) {
            last.focus();
            e.preventDefault();
          }
        } else {
          if (document.activeElement === last) {
            first.focus();
            e.preventDefault();
          }
        }
      }
    };

    window.addEventListener("keydown", handleEsc);
    window.addEventListener("keydown", handleTabKey);
    return () => {
      window.removeEventListener("keydown", handleEsc);
      window.removeEventListener("keydown", handleTabKey);
    };
  }, [isOpen, handleCloseTopRight]);

  if (!isOpen) return null;

  // styles (kept inline for simplicity)
  const baseButtonStyle = {
    border: "none",
    padding: "12px 24px",
    borderRadius: "10px",
    cursor: "pointer",
    fontWeight: "700",
    transition: "transform 0.1s, box-shadow 0.1s, background-color 0.2s",
    fontSize: "0.9rem",
    letterSpacing: "0.5px",
  };
  const primaryActionStyle = {
    ...baseButtonStyle,
    background: lightTeal,
    color: "#fff",
    boxShadow: `0 4px 15px ${lightTeal}50`,
  };
  const secondaryActionStyle = {
    ...baseButtonStyle,
    background: neutralLight,
    color: neutralDark,
    fontWeight: "600",
    boxShadow: "none",
    border: `1px solid ${neutralLight}`,
  };

  const displayName = userName || "";

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="welcome-backdrop"
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0, 0, 0, 0.5)",
        display: "grid",
        placeItems: "center",
        zIndex: 9999,
        padding: 20,
      }}
    >
      <div
        ref={modalRef}
        className="welcome-modal"
        tabIndex="-1"
        style={{
          width: "min(640px, 96%)",
          background: "#fff",
          borderRadius: 14,
          padding: 28,
          boxShadow: "0 18px 60px rgba(2,6,23,0.3)",
          position: "relative",
        }}
      >
        {/* Top-right close icon */}
        <button
          onClick={handleCloseTopRight}
          aria-label="Close"
          style={{
            position: "absolute",
            right: 12,
            top: 12,
            background: "transparent",
            border: "none",
            color: neutralGray,
            fontSize: 16,
            cursor: "pointer",
          }}
        >
          <FaTimes />
        </button>

        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 36, marginBottom: 8 }}>🩺</div>
          <h2
            style={{
              margin: 0,
              color: neutralDark,
              fontSize: 24,
              fontWeight: 800,
            }}
          >
            {displayName ? `Dr. ${displayName}` : "Welcome"}
          </h2>

          <p
            style={{
              color: "#546e7a",
              fontSize: 15,
              marginTop: 12,
              lineHeight: 1.6,
            }}
          >
            <strong style={{ color: lightTeal }}>🎉 Congratulations</strong> —
            your professional workspace is ready.
            <br />
            Add your first clinic or open your dashboard to manage patients,
            appointments and staff.
          </p>

          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: 12,
              marginTop: 22,
              flexWrap: "wrap",
            }}
          >
            <button
              onClick={handleAddClinic}
              style={primaryActionStyle}
              aria-label="Add first clinic"
            >
              Add First Clinic
            </button>

            <button
              onClick={onClose}
              style={secondaryActionStyle}
              aria-label="Close welcome message"
            >
              Maybe Later
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WelcomeMessage;
