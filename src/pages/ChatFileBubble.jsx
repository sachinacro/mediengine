import React from "react";

const ChatFileBubble = ({ fileUrl, fileName, mimeType, isDoctor, time }) => {
  const isImage = mimeType?.startsWith("image/");
  const align = isDoctor ? "flex-end" : "flex-start";

  return (
    <div style={{ display: "flex", width: "100%", justifyContent: align }}>
      <div style={{ maxWidth: "75%", marginBottom: 8 }}>
        <div
          style={{
            background: isDoctor
              ? "linear-gradient(135deg,#024e5a,#036a7a)"
              : "#ffffff",
            padding: 10,
            borderRadius: 14,
            color: isDoctor ? "white" : "#1f2937",
            boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
          }}
        >
          {isImage ? (
            <img
              src={fileUrl}
              alt="uploaded"
              style={{
                width: "100%",
                maxWidth: 240,
                borderRadius: 10,
                marginBottom: 6,
              }}
            />
          ) : (
            <a
              href={fileUrl}
              target="_blank"
              download={fileName}
              style={{ color: isDoctor ? "white" : "#0369a1", fontWeight: 600 }}
            >
              {fileName}
            </a>
          )}

          <div
            style={{
              marginTop: 6,
              fontSize: 10,
              opacity: 0.7,
              textAlign: "right",
              color: isDoctor ? "white" : "#6b7280",
            }}
          >
            {time ? new Date(time).toLocaleTimeString() : ""}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatFileBubble;
