import React, { useEffect } from "react";
import { FaCheckCircle, FaExclamationCircle } from "react-icons/fa";

/**
 * Simple toast component.
 * Props:
 *   - notification: { message: string, type: "success" | "error" }
 */
const NotificationToast = ({ notification }) => {
  // Auto-hide after 3 seconds (handled in parent, but we also animate out)
  useEffect(() => {
    if (!notification) return;

    const timer = setTimeout(() => {
      // Trigger fade-out animation
      const el = document.getElementById("toast");
      if (el) el.style.animation = "slideOutRight 0.3s ease forwards";
    }, 2700); // 3s - 0.3s animation

    return () => clearTimeout(timer);
  }, [notification]);

  if (!notification) return null;

  const isSuccess = notification.type === "success";

  return (
    <div
      id="toast"
      style={{
        ...styles.toast,
        background: isSuccess ? "#16a34a" : "#dc2626",
      }}
    >
      <span style={styles.icon}>
        {isSuccess ? <FaCheckCircle /> : <FaExclamationCircle />}
      </span>
      <span style={styles.message}>{notification.message}</span>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*                                 Styles                                    */
/* -------------------------------------------------------------------------- */
const styles = {
  toast: {
    position: "fixed",
    top: "20px",
    right: "20px",
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "12px 20px",
    borderRadius: "8px",
    color: "#fff",
    fontSize: "15px",
    fontWeight: "500",
    boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
    zIndex: 2000,
    animation: "slideInRight 0.3s ease",
    minWidth: "260px",
  },
  icon: {
    fontSize: "18px",
  },
  message: {
    flex: 1,
  },
};

/* -------------------------------------------------------------------------- */
/*                               CSS Animations                               */
/* -------------------------------------------------------------------------- */
const styleTag = document.createElement("style");
styleTag.innerHTML = `
  @keyframes slideInRight {
    from { transform: translateX(100%); opacity: 0; }
    to   { transform: translateX(0);   opacity: 1; }
  }
  @keyframes slideOutRight {
    from { transform: translateX(0);   opacity: 1; }
    to   { transform: translateX(100%); opacity: 0; }
  }
`;
document.head.appendChild(styleTag);

export default NotificationToast;