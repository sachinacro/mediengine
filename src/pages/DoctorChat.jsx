import React, { useEffect, useState, useRef } from "react";
import axiosInstance from "../utils/axiosInstance";
import { initSocket } from "../socket";
import { FaPaperPlane, FaCircle, FaCheck, FaCheckDouble } from "react-icons/fa";
import { format } from "date-fns";

const POLL_INTERVAL_MS = 4000; // poll every 4s (adjust as needed)

const DoctorChat = () => {
  const doctorId = String(localStorage.getItem("doctorId"));
  console.log("Doctor_Id", doctorId);
  // ensure this exists
  const [messages, setMessages] = useState([]);
  const [newMsg, setNewMsg] = useState("");
  const [typing, setTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const socketRef = useRef(null);
  const pollingRef = useRef(null);
  const isFetchingRef = useRef(false); // avoid overlapping fetches
  const [adminReplyAt, setAdminReplyAt] = useState(null);
const [showExpiryMsg, setShowExpiryMsg] = useState(false);


  const scrollToBottom = (behavior = "smooth") => {
    messagesEndRef.current?.scrollIntoView({ behavior });
  };

  // fetch whole message list from server and merge seen/dedupe
  const fetchAndMergeMessages = async () => {
    if (isFetchingRef.current) return;
    isFetchingRef.current = true;
    try {
      const res = await axiosInstance.get("/api/chat/doctor/messages");
      //const remote = res.data.messages || [];
      const remote = res.data.messages.map((m) => ({
        ...m,
        senderId: String(m.senderId),
      }));

      setMessages((prev) => {
        // index existing by _id
        const prevById = new Map(prev.map((m) => [String(m._id), m]));

        // create merged array preserving prev order + adding new ones from remote
        // We'll reconstruct sorted by createdAt to keep chronological order
        const mergedById = new Map(prevById); // start with previous messages

        for (const m of remote) {
          if (!m) continue;
          const id = String(m._id);
          const existing = mergedById.get(id);
          if (existing) {
            // merge fields like 'seen' and 'status' (keep existing message text if identical)
            mergedById.set(id, {
              ...existing,
              ...m,
              // map backend seen -> our status
              status: m.seen ? "seen" : existing.status || "delivered",
            });
          } else {
            // new message from server
            mergedById.set(id, {
              ...m,
              status: m.seen ? "seen" : "delivered",
            });
          }
        }

        // produce array sorted by createdAt
        const mergedArr = Array.from(mergedById.values()).sort(
          (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
        );
        return mergedArr;
      });
    } catch (err) {
      console.error("fetchAndMergeMessages error:", err);
    } finally {
      isFetchingRef.current = false;
    }
  };
useEffect(() => {
  if (!messages.length) return;

  const lastAdminMsg = [...messages]
    .reverse()
    .find(
      (m) =>
        m.senderId === "admin" ||
        m.from === "admin"
    );

  if (!lastAdminMsg) return;

  const time =
    lastAdminMsg.createdAt || lastAdminMsg.time;

  if (!time) return;

  setAdminReplyAt((prev) => {
  if (prev) return prev; // already set → don't reset
  return new Date(time).getTime();
});
}, [messages]);
useEffect(() => {
  if (!adminReplyAt) return;

  const TEN_MIN = 10 * 60 * 1000;
  const now = Date.now();
  const diff = now - adminReplyAt;

  if (diff >= TEN_MIN) {
    setShowExpiryMsg(true);
    return;
  }

  const timer = setTimeout(() => {
    setShowExpiryMsg(true);
  }, TEN_MIN - diff);

  return () => clearTimeout(timer);
}, [adminReplyAt]);

  // initial fetch on mount
  useEffect(() => {
    fetchAndMergeMessages().then(() =>
      setTimeout(() => scrollToBottom("auto"), 60)
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // setup socket + immediate fetch-on-event + polling + visibility handling
  useEffect(() => {
    if (!doctorId) return;

    const socket = initSocket(doctorId);
    socketRef.current = socket;

    // register doctor with server so onlineUsers map works (if server expects addUser)
    socket.on("connect", () => {
      try {
        socket.emit("addUser", doctorId);
      } catch (e) {}
      // immediate fetch after connect to sync state
      fetchAndMergeMessages();
    });

    const onIncoming = (msg) => {
      // append incoming optimistically (but also fetch to get accurate seen flags)
      if (!msg) return;
      if (!msg.createdAt) msg.createdAt = new Date().toISOString();

      // quick append if not duplicate
      setMessages((prev) => {
        const exists = msg._id
          ? prev.some((m) => m._id === msg._id)
          : prev.some(
              (m) => m.message === msg.message && m.createdAt === msg.createdAt
            );
        if (exists) return prev;
        return [...prev, { ...msg, status: msg.seen ? "seen" : "delivered" }];
      });

      // IMPORTANT: immediately fetch server messages to pick up changed 'seen' flags
      // (this fixes the "only after manual refresh you see seen" problem)
      fetchAndMergeMessages();
      setTimeout(() => scrollToBottom(), 60);
    };

    const onTyping = (isTyping) => setTyping(Boolean(isTyping));

    socket.on("receiveMessage", onIncoming);
    socket.on("newMessage", onIncoming);
    socket.on("message", onIncoming);
    socket.on("adminTyping", onTyping);
    socket.on("typing", onTyping);

    // Polling: regular fetch to detect 'seen' updates even if server doesn't emit events
    const startPolling = () => {
      if (pollingRef.current) return;
      pollingRef.current = setInterval(() => {
        fetchAndMergeMessages();
      }, POLL_INTERVAL_MS);
    };
    startPolling();

    // when the user returns to the tab, refresh immediately
    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        fetchAndMergeMessages();
      }
    };
    window.addEventListener("visibilitychange", handleVisibility);

    // when window/tab focused, also fetch
    const onFocus = () => fetchAndMergeMessages();
    window.addEventListener("focus", onFocus);

    return () => {
      try {
        socket.off("receiveMessage", onIncoming);
        socket.off("newMessage", onIncoming);
        socket.off("message", onIncoming);
        socket.off("adminTyping", onTyping);
        socket.off("typing", onTyping);
        socket.off("connect");
        socket.off("disconnect");
        socket.emit?.("leaveDoctor", { doctorId });
        socket.disconnect?.();
      } catch (e) {}
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
        pollingRef.current = null;
      }
      window.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("focus", onFocus);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doctorId]);

  // ensure scroll when messages length changes
  useEffect(() => {
    scrollToBottom();
  }, [messages.length]);

  // send message (unchanged), but call fetch after send to pick up status updates
  const sendMsg = async () => {
    const trimmed = newMsg.trim();
    if (!trimmed) return;

    // add optimistic local message while server saves
    const temp = {
      _id: `temp-${Date.now()}`,
      senderId: doctorId,
      message: trimmed,
      createdAt: new Date().toISOString(),
      status: "sending",
    };
    setMessages((prev) => [...prev, temp]);
    setNewMsg("");
    inputRef.current?.focus();
    setTimeout(() => scrollToBottom(), 40);

    try {
      const res = await axiosInstance.post("/api/chat/doctor/send", {
        message: trimmed,
      });
      const sent = res.data.msg;
      if (sent) {
        // merge server-saved message
        setMessages((prev) => {
          // replace temp if it exists, otherwise append
          const idx = prev.findIndex((m) => m._id === temp._id);
          if (idx >= 0) {
            const copy = [...prev];
            copy[idx] = { ...sent, status: sent.seen ? "seen" : "sent" };
            return copy;
          }
          // avoid duplicates
          if (prev.some((m) => m._id === sent._id)) return prev;
          return [...prev, { ...sent, status: sent.seen ? "seen" : "sent" }];
        });
      } else {
        // fallback: mark temp as 'sent'
        setMessages((prev) =>
          prev.map((m) => (m._id === temp._id ? { ...m, status: "sent" } : m))
        );
      }

      // immediately fetch server messages to sync 'seen' fields
      fetchAndMergeMessages();
    } catch (err) {
      console.error("Send error:", err);
      setMessages((prev) =>
        prev.map((m) => (m._id === temp._id ? { ...m, status: "failed" } : m))
      );
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMsg();
    }
  };

  const formatTime = (date) => {
    try {
      return format(new Date(date), "p");
    } catch (e) {
      return "";
    }
  };

  // ticks UI
  const renderTicks = (status) => {
    if (!status) return null;
    if (status === "sending")
      return (
        <span style={{ marginLeft: 8, opacity: 0.6 }}>
          <FaCheck />
        </span>
      );
    if (status === "sent")
      return (
        <span style={{ marginLeft: 8, opacity: 0.6 }}>
          <FaCheck />
        </span>
      );
    if (status === "delivered")
      return (
        <span style={{ marginLeft: 8, opacity: 0.75 }}>
          <FaCheckDouble />
        </span>
      );
    if (status === "seen")
      return (
        <span style={{ marginLeft: 8, color: "#3b82f6" }}>
          <FaCheckDouble />
        </span>
      );
    if (status === "failed")
      return <span style={{ marginLeft: 8, opacity: 0.6 }}>!</span>;
    return null;
  };

  return (
    <>
      <style>{`
        @keyframes bounce { 0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)} }
        .typing-dot { width:8px;height:8px;background:#94a3b8;border-radius:50%;display:inline-block;animation:bounce 1.3s linear infinite; }
        .typing-dot:nth-child(2){animation-delay:0.18s} .typing-dot:nth-child(3){animation-delay:0.36s}
      `}</style>

      <div
        style={{
          height: "100dvh",
          display: "flex",
          flexDirection: "column",
          background: "linear-gradient(to bottom,#f0f7f9,#e1f0f5)",
          fontFamily: "'Inter',system-ui,sans-serif",
        }}
      >
        {/* Header */}
        <div
          style={{
            background: "linear-gradient(135deg,#024e5a 0%,#036a7a 100%)",
            color: "white",
            padding: "20px 28px",
            boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div
              style={{
                width: 56,
                height: 56,
                background: "rgba(255,255,255,0.2)",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 28,
                fontWeight: "bold",
                backdropFilter: "blur(10px)",
              }}
            >
              A
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: 22, fontWeight: 700 }}>
                Clinic Admin
              </h2>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  marginTop: 4,
                }}
              >
                <FaCircle size={10} color="#4ade80" />
                <span style={{ fontSize: 14 }}>Online</span>
              </div>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div
          style={{
            flex: 1,
            overflowY: "auto",
            padding: "24px 20px",
            display: "flex",
            flexDirection: "column",
            gap: 12,
          }}
        >
          {showExpiryMsg && (
  <div
    style={{
      background: "#fff3cd",
      color: "#92400e",
      padding: "10px 14px",
      borderRadius: 12,
      textAlign: "center",
      fontSize: 14,
      marginBottom: 12,
      boxShadow: "0 2px 6px rgba(0,0,0,0.08)",
    }}
  >
    ⚠️ Admin reply ke 10 minute baad ye chat expire ho jayegi.
  </div>
)}

          {messages.length === 0 ? (
            <div
              style={{ textAlign: "center", color: "#64748b", marginTop: 80 }}
            >
              <p style={{ fontSize: 17, fontWeight: 500 }}>
                Start your conversation
              </p>
              <p style={{ color: "#94a3b8" }}>
                All messages are secure & encrypted
              </p>
            </div>
          ) : (
            
            messages.map((msg, idx) => {
              const isMe = String(msg?.senderId) === String(doctorId);
              const showDate =
                idx === 0 ||
                new Date(msg.createdAt).toDateString() !==
                  new Date(messages[idx - 1]?.createdAt).toDateString();
              return (
                <div
                  key={msg._id ?? `msg-${idx}`}
                  style={{
                    width: "100%",
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  {showDate && (
                    <div
                      style={{
                        textAlign: "center",
                        margin: "12px 0",
                        color: "#64748b",
                        fontSize: 13,
                      }}
                    >
                      {format(new Date(msg.createdAt), "EEEE, MMMM d")}
                    </div>
                  )}

                  <div style={{ display: "flex", width: "100%" }}>
                    <div
                      style={{
                        display: "inline-block",
                        maxWidth: "75%",
                        marginLeft: isMe ? "auto" : undefined,
                        marginRight: isMe ? undefined : "auto",
                      }}
                    >
                      <div
                        style={{
                          background: isMe
                            ? "linear-gradient(135deg,#024e5a,#036a7a)"
                            : "#ffffff",
                          color: isMe ? "white" : "#1e293b",
                          padding: "12px 18px",
                          borderRadius: 20,
                          borderBottomRightRadius: isMe ? 4 : 20,
                          borderBottomLeftRadius: isMe ? 20 : 4,
                          boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                          display: "inline-block",
                          wordBreak: "break-word",
                          position: "relative",
                        }}
                      >
                        <p
                          style={{ margin: 0, lineHeight: 1.5, fontSize: 15.5 }}
                        >
                          {msg.message}
                        </p>
                        <div
                          style={{
                            fontSize: 11.5,
                            opacity: 0.8,
                            marginTop: 6,
                            textAlign: "right",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "flex-end",
                          }}
                        >
                          <span>{formatTime(msg.createdAt)}</span>
                          {isMe && renderTicks(msg.status)}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}

          {/* Typing */}
          {typing && (
            <div style={{ display: "flex", paddingLeft: 12 }}>
              <div
                style={{
                  background: "white",
                  padding: "12px 18px",
                  borderRadius: 20,
                  boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                }}
              >
                <span className="typing-dot"></span>
                <span className="typing-dot"></span>
                <span className="typing-dot"></span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div
          style={{
            padding: "16px 20px 24px",
            background: "white",
            borderTop: "1px solid #e2e8f0",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              background: "#f8fafc",
              borderRadius: 30,
              padding: "8px 12px",
              boxShadow: "0 4px 15px rgba(0,0,0,0.06)",
            }}
          >
           <input
  ref={inputRef}
  type="text"
  value={newMsg}
  disabled={showExpiryMsg}   // 🔥 HERE
  onChange={(e) => setNewMsg(e.target.value)}
  onKeyDown={handleKeyPress}
  placeholder={
    showExpiryMsg
      ? "Session expired. Chat is read-only."
      : "Write your message..."
  }
  style={{
    flex: 1,
    border: "none",
    outline: "none",
    background: "transparent",
    padding: 12,
    fontSize: 16,
    opacity: showExpiryMsg ? 0.6 : 1,   // optional UX
    cursor: showExpiryMsg ? "not-allowed" : "text",
  }}
/>

           <button
  onClick={sendMsg}
  disabled={showExpiryMsg || !newMsg.trim()}   // 🔥 HERE
  style={{
    width: 46,
    height: 46,
    borderRadius: "50%",
    background:
      showExpiryMsg || !newMsg.trim()
        ? "#cbd5e1"
        : "linear-gradient(135deg,#024e5a,#036a7a)",
    border: "none",
    color: "white",
    cursor:
      showExpiryMsg || !newMsg.trim()
        ? "not-allowed"
        : "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow:
      showExpiryMsg || !newMsg.trim()
        ? "none"
        : "0 6px 20px rgba(2,78,90,0.4)",
  }}
>

              <FaPaperPlane size={19} style={{ transform: "rotate(-45deg)" }} />
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default DoctorChat;
