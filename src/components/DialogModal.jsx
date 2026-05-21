// src/components/DialogModal.js
import React, { useEffect } from "react";
import { FaTimes } from "react-icons/fa";


// A reusable dialog/modal component that appears at the top-right corner
// and auto-closes after a few seconds. It can display different types of messages
// such as success, error, warning, or info
//sjkk 
const DialogModal = ({ isOpen, title, message, onClose, type = "info" }) => {
  // Auto-close after 3 seconds
  useEffect(() => {
    if (!isOpen) return;

    const timer = setTimeout(() => {
      onClose();
    }, 3000); // 3 seconds

    return () => clearTimeout(timer); // Cleanup on unmount or reopen
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const colors = {
    success: "#27ae60",
    error: "#e74c3c",
    warning: "#f39c12",
    info: "#3498db",
  };

  const bgColor = {
    success: "#d5f5e3",
    error: "#fadbd8",
    warning: "#fef5e1",
    info: "#d6eaf8",
  };

  const color = colors[type] || "#3498db";
  const background = bgColor[type] || "#d6eaf8";

  return (
    <>
      {/* Top-right auto-closing dialog */}
      <div className="top-right-dialog-wrapper">
        <div
          className="top-right-dialog"
          style={{
            borderLeft: `4px solid ${color}`,
            background,
            animation: "slideInRight 0.3s ease-out, fadeOut 0.5s ease 2.5s forwards",
          }}
        >
          <div className="top-right-dialog-header">
            <strong style={{ color }}>{title}</strong>
            <button onClick={onClose} className="top-right-dialog-close">
              <FaTimes size={14} />
            </button>
          </div>
          <div className="top-right-dialog-body">
            <p style={{ margin: 0, color: "#2c3e50", fontSize: "0.95rem" }}>{message}</p>
          </div>
        </div>
      </div>

      {/* Internal CSS */}
      <style>{`
        .top-right-dialog-wrapper {
          position: fixed;
          top: 20px;
          right: 20px;
          z-index: 10000;
          pointer-events: none;
        }

        .top-right-dialog {
          width: 320px;
          max-width: 90vw;
          background: white;
          border-radius: 8px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
          padding: 16px;
          pointer-events: auto;
          font-family: 'Segoe UI', sans-serif;
        }

        .top-right-dialog-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 8px;
        }

        .top-right-dialog-close {
          background: none;
          border: none;
          cursor: pointer;
          color: #888;
          padding: 2px;
          border-radius: 4px;
        }

        .top-right-dialog-close:hover {
          background: #eee;
          color: #333;
        }

        @keyframes slideInRight {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }

        @keyframes fadeOut {
          to { opacity: 0; transform: translateX(100%); }
        }

        @media (max-width: 480px) {
          .top-right-dialog-wrapper {
            top: 10px;
            right: 10px;
            left: 10px;
          }
          .top-right-dialog {
            width: auto;
          }
        }
      `}</style>
    </>
  );
};

export default DialogModal;