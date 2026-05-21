// src/pages/DoctorPrescription.jsx
import React, { useEffect, useState, useRef } from "react";
import axiosInstance from "../utils/axiosInstance";
import { initSocket } from "../socket";
import { FaPaperPlane, FaCircle } from "react-icons/fa";
import { format } from "date-fns";
import ChatFileBubble from "./ChatFileBubble";
import { confirmAlert } from "react-confirm-alert";

const DoctorPrescription = () => {
  const doctorId = String(localStorage.getItem("doctorId") || "");
  const [loading, setLoading] = useState(true);
const [adminReplyAt, setAdminReplyAt] = useState(null);
const [showExpiryMsg, setShowExpiryMsg] = useState(false);
const [showCountdownMsg, setShowCountdownMsg] = useState(false);

  const [session, setSession] = useState(null); // full session object
  const [messages, setMessages] = useState([]); // session.messages
  const [status, setStatus] = useState("IN_PROGRESS"); // IN_PROGRESS | PENDING_ADMIN_REVIEW | ADMIN_REPLIED | COMPLETED
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [fieldValues, setFieldValues] = useState({});
  const [fieldInput, setFieldInput] = useState("");
  const [submittingField, setSubmittingField] = useState(false);
  const [submittingAll, setSubmittingAll] = useState(false);
  const [markingComplete, setMarkingComplete] = useState(false);
  const [polling, setPolling] = useState(false);
  const [doctorReply, setDoctorReply] = useState("");
  const [sendingReply, setSendingReply] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [editingMessageId, setEditingMessageId] = useState(null);
  const [editText, setEditText] = useState("");

  const [processingStatus, setProcessingStatus] = useState(null);
  const [isAdminTyping, setIsAdminTyping] = useState(false);

  const sessionId = session?._id || null;

  const normalizeMessage = (msg = {}) => {
    if (!msg) return null;

    const time =
      msg.time || msg.createdAt || msg.updatedAt || new Date().toISOString();

    const text =
      msg.text ?? msg.message ?? msg.content ?? msg.adminResponse ?? "";

    return {
      _key:
        msg._id ||
        msg.messageId ||
        `${msg.from || "system"}-${time}-${msg.fileUrl || text}`,

      _id: msg._id || null,
      from: (msg.from || msg.sender || "system").toLowerCase(),
      senderId: msg.senderId || msg.adminId || msg.doctorId || null,

      type: msg.type || (msg.fileUrl ? "file" : "text"),

      text: text,
      fileUrl: msg.fileUrl || null,
      fileName: msg.fileName || null,
      mimeType: msg.mimeType || null,

      time,
    };
  };

  // ✅ Helper: handle session expiry globally
  const handleSessionExpiry = (sessionData) => {
    if (sessionData?.expired) {
      console.warn("⚠️ Session expired — clearing activeSessionId");
      localStorage.removeItem("activeSessionId");
      setSession(null);
      setStatus("EXPIRED");
      setMessages((prev) => [
        ...prev,
        {
          from: "system",
          text: "⚠️ This session has expired. Please start a new case.",
          time: new Date(),
        },
      ]);
    }
  };

  // single chat input state + ref
  const inputRef = useRef(null);
  const [messageText, setMessageText] = useState("");
  const [sendingMessage, setSendingMessage] = useState(false);

  // NEW: responsive flag
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      if (typeof window !== "undefined") {
        setIsMobile(window.innerWidth <= 768);
      }
    };
    handleResize(); // initial
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // -----------------------------------

  const socketRef = useRef(null);
  const pollIntervalRef = useRef(null);
  const messagesEndRef = useRef(null);

  // Wizard steps config
  const steps = [
    { key: "name", label: "Patient Name", placeholder: "e.g. Rajesh Kumar" },
    { key: "ageSex", label: "Age / Sex", placeholder: "e.g. 45 / M" },
    { key: "weight", label: "Weight (kg)", placeholder: "e.g. 68 kg" },
    { key: "height", label: "Height (cm)", placeholder: "e.g. 172 cm" },
    {
      key: "pregnancyStatus",
      label: "Pregnancy / Lactation status",
      placeholder: "e.g. Not pregnant / Pregnant 2nd trimester / Lactating",
    },
    {
      key: "diagnosis",
      label: "Diagnosis / Provisional diagnosis",
      placeholder: "e.g. Type 2 Diabetes Mellitus",
    },
    {
      key: "clinicalNotes",
      label: "Clinical Notes / Symptoms",
      placeholder: "e.g. Polyuria, polydipsia, fatigability since 3 months",
    },
    {
      key: "allergies",
      label: "Allergies / Comorbidities",
      placeholder:
        "e.g. Allergy to penicillin, HTN since 5 yrs, CKD stage 3, etc.",
    },
    {
      key: "medications",
      label: "Current Medications",
      placeholder: "e.g. Metformin 500 mg BD, Amlodipine 5 mg OD",
    },
    {
      key: "investigations",
      label: "Key Investigation Values",
      placeholder:
        "e.g. HbA1c 7.8%, BP 150/90, Creatinine 1.6 mg/dL, LDL 140 mg/dL",
    },
  ];

  const startEditMessage = (msg) => {
    setEditingMessageId(msg._id);
    setEditText(msg.text);
  };
  const updateMessage = async () => {
    const sessionId = localStorage.getItem("activeSessionId");
    if (!editText.trim()) return;

    try {
      const res = await axiosInstance.put(
        `/api/chat-session/${sessionId}/messages/${editingMessageId}`,
        { newText: editText.trim() },
      );

      const updatedMsg = res.data.msg;

      setMessages((prev) =>
        prev.map((m) => (m._id === updatedMsg._id ? updatedMsg : m)),
      );

      setEditingMessageId(null);
      setEditText("");
    } catch (err) {
      console.error("Edit message failed", err);
    }
  };
  const deleteMessage = (messageId) => {
    const sessionId = localStorage.getItem("activeSessionId");

    confirmAlert({
      title: "Delete Message",
      message: "Are you sure you want to delete this message?",
      overlayClassName: "custom-confirm-overlay",
      buttons: [
        {
          label: "Cancel",
          onClick: () => {},
        },
        {
          label: "Delete",
          onClick: async () => {
            try {
              await axiosInstance.delete(
                `/api/chat-session/${sessionId}/messages/${messageId}`,
              );

              setMessages((prev) =>
                prev.map((m) =>
                  m._id === messageId ? { ...m, deleted: true } : m,
                ),
              );
            } catch (err) {
              console.error("Delete message failed", err);
            }
          },
        },
      ],
    });
  };

  const handleDoctorFileUpload = async (file) => {
    if (!file || !session?._id) return;

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("from", "doctor");

      const res = await axiosInstance.post(
        `/api/chat-session/${session._id}/upload-file`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } },
      );

      // 🔹 Backend may return in different keys
      const fileMsg =
        res.data?.messageObject ||
        res.data?.file ||
        res.data?.message ||
        res.data;

      if (!fileMsg?.fileUrl) {
        console.warn("File message payload missing, fallback disabled");
        return;
      }

      const msgObj = {
        _id: fileMsg._id || Date.now().toString(),
        sessionId: session._id,
        from: "doctor",
        type: "file",
        fileUrl: fileMsg.fileUrl,
        fileName: fileMsg.fileName,
        mimeType: fileMsg.mimeType,
        time: fileMsg.time || new Date().toISOString(),
      };

      // 🟢 Show instantly in Doctor chat (LOCAL ECHO)
      setMessages((prev) => [...prev, msgObj]);
      scrollToBottom();

      // ❌ Do NOT emit manually (admin already receives via backend)
      // socket.emit("sendMessage", msgObj);
    } catch (err) {
      console.error("File upload error:", err);
    }
  };

  const handleDoctorReply = async () => {
    if (showExpiryMsg) return;   // 🔒 HARD STOP
    if (!doctorReply.trim() || !session) return;

    setSendingReply(true);
    try {
      const res = await axiosInstance.post(
        `/api/chat-session/${session._id}/reply`,
        { message: doctorReply.trim() },
      );

      const msg = res.data?.msg;

      // Add self-reply in chat UI
      setMessages((prev) => [
        ...prev,
        { from: "doctor", text: doctorReply.trim(), time: new Date() },
      ]);

      setDoctorReply("");
      setTimeout(() => scrollToBottom(), 80);
    } catch (err) {
      console.error("Doctor reply error:", err);
    } finally {
      setSendingReply(false);
    }
  };

  const scrollToBottom = (behavior = "smooth") => {
    messagesEndRef.current?.scrollIntoView({ behavior });
  };

  const formatTime = (date) => {
    if (!date) return "";
    try {
      return format(new Date(date), "p");
    } catch {
      return "";
    }
  };

  // 1) INITIAL LOAD: /chat-session/start
  const loadSession = async () => {
    try {
      setLoading(true);

      let sessionId = localStorage.getItem("activeSessionId");

      if (sessionId) {
        try {
          // 🔹 Check status of existing session from backend
          const statusRes = await axiosInstance.get(
            `/api/chat-session/${sessionId}/status`,
          );

          const statusData =
            statusRes.data?.session ||
            statusRes.data?.data ||
            statusRes.data ||
            {};

          // 🔹 If expired, clear and start new session
          if (statusData.expired === true) {
            console.warn("⚠️ Existing session expired — clearing localStorage");
            localStorage.removeItem("activeSessionId");
            setSession(null);
            setStatus("EXPIRED");
            setMessages([
              {
                from: "system",
                text: "⚠️ Previous session expired. Starting a new one.",
                time: new Date(),
              },
            ]);
            sessionId = null; // proceed to create new below
          }
        } catch (err) {
          console.error("Session status check failed:", err);
        }
      }

      if (!sessionId) {
        // Fresh start
        const startRes = await axiosInstance.get("/api/chat-session/start");
        const s =
          startRes.data.session ||
          startRes.data.data ||
          startRes.data.sessionData ||
          (startRes.data._id ? startRes.data : null);

        if (!s) return;

        sessionId = s._id;
        localStorage.setItem("activeSessionId", sessionId);

        setSession(s);
        if (Array.isArray(s.messages)) {
          setMessages(s.messages.map(normalizeMessage).filter(Boolean));
        }

        setStatus(s.status);
        setFieldValues(s.patientDetails || {});
        setCurrentStepIndex(s.currentStep || 0);
        setLoading(false);

        return;
      }

      // Existing session — load by sessionId
      const res = await axiosInstance.get(
        `/api/chat-session/session/${sessionId}`,
      );

      const s = res.data.session;
      if (!s) return;

      if (s.expired === true) {
        handleSessionExpiry(s);
        return;
      }

      setSession(s);
      if (Array.isArray(s.messages)) {
        setMessages(s.messages.map(normalizeMessage).filter(Boolean));
      }

      setStatus(s.status);
      setFieldValues(s.patientDetails || {});
      setCurrentStepIndex(s.currentStep || 0);

      setLoading(false);
    } catch (err) {
      console.error("loadSession error:", err);
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSession();
  }, []);
  useEffect(() => {
  if (!messages.length) return;
  if (adminReplyAt) return; // already set

  const lastAdminMsg = [...messages]
    .reverse()
    .find((m) => m.from === "admin");

  if (!lastAdminMsg || !lastAdminMsg.time) return;

  setAdminReplyAt(new Date(lastAdminMsg.time).getTime());
}, [messages, adminReplyAt]);


  useEffect(() => {
  if (!messages.length || adminReplyAt) return;

  const lastAdminMsg = [...messages]
    .reverse()
    .find((m) => m.from === "admin");

  if (!lastAdminMsg?.time) return;

  setAdminReplyAt(new Date(lastAdminMsg.time).getTime());
}, [messages]);


  // SOCKET + POLLING SETUP
  useEffect(() => {
    if (!doctorId) return;
    if (!sessionId) return;

    let socket = socketRef.current;

    // create only once
    if (!socket) {
      socket = initSocket(doctorId);
      socketRef.current = socket;
    }

    // ⭐ Register Doctor Online
    socket.emit("addUser", doctorId.toString());

    // ⭐ Join Session Room
    socket.emit("joinSession", {
      doctorId: doctorId.toString(),
      sessionId: sessionId.toString(),
    });

    console.log("Doctor joined session:", sessionId);

    // 🟢 AUTO MARK SEEN (Doctor opened chat)
    socket.emit("markSeen", {
      senderId: session?.adminId, // admin = message sender
      receiverId: doctorId, // doctor = viewer
      sessionId,
    });

    console.log("Doctor joined session:", sessionId);

    // ---------------- LISTENERS -----------------
    // socket.on("sessionAdminReply", (payload) => {
    //   console.log("🔥 ADMIN TEXT RECEIVED:", payload);

    //   if (String(payload.sessionId) !== String(sessionId)) return;

    //   const normalized = normalizeMessage({
    //     from: "admin",
    //     text: payload.responseText || payload.message || "",
    //     time: payload.updatedAt || new Date(),
    //   });

    //   setStatus("ADMIN_REPLIED");
    //   setMessages((prev) => [...prev, normalized]);
    //   scrollToBottom();
    // });
    // socket.on("adminMessage", (msg) => {
    //   if (String(msg.sessionId) !== String(sessionId)) return;

    //   // 🔹 Check for expiry in payload
    //   if (msg.expired === true) {
    //     handleSessionExpiry(msg);
    //     return; // stop further processing
    //   }

    //   // ⭐ Enable doctor reply UI
    //   setStatus("ADMIN_REPLIED");

    //   const normalized = {
    //     _id: msg._id || Date.now(),
    //     from: "admin",
    //     type: msg.type || "text",
    //     text: msg.text || null,
    //     time: msg.time || new Date().toISOString(),
    //   };

    //   setMessages((prev) => [...prev, normalized]);
    //   scrollToBottom();
    // });
    socket.on("adminMessage", (msg) => {
  if (String(msg.sessionId) !== String(sessionId)) return;

  setStatus("ADMIN_REPLIED");

  const normalized = {
    _id: msg._id || Date.now(),
    from: "admin",
    type: msg.type || "text",
    text: msg.text || null,
    time: msg.time || new Date().toISOString(),
  };

  setMessages((prev) => [...prev, normalized]);

  setAdminReplyAt((prev) => {
    if (prev) return prev;
    return new Date(normalized.time).getTime();
  });

  setShowCountdownMsg(true);   // ✅ YAHI MAIN FIX HAI

  scrollToBottom();
});



    // ================= PROCESS START =================
    socket.on("prescriptionProcessing", (payload) => {
      if (String(payload.sessionId) !== String(sessionId)) return;

      setProcessingStatus("PROCESSING");

      setMessages((prev) => [
        ...prev,
        {
          from: "system",
          text: "Admin is preparing your prescription…",
          time: new Date(),
        },
      ]);
      scrollToBottom();
    });

    // ================= SUCCESS =================
    socket.on("prescriptionReady", (payload) => {
      if (String(payload.sessionId) !== String(sessionId)) return;

      setProcessingStatus("SUCCESS");
    });

    // ================= FAILED =================
    socket.on("prescriptionFailed", (payload) => {
      if (String(payload.sessionId) !== String(sessionId)) return;

      setProcessingStatus("FAILED");

      setMessages((prev) => [
        ...prev,
        {
          from: "system",
          text: payload?.message || "Prescription generation failed.",
          time: new Date(),
        },
      ]);
      scrollToBottom();
    });

    socket.on("messageUpdated", (p) => {
      setMessages((prev) =>
        prev.map((m) =>
          m._id === p.msgId ? { ...m, text: p.newText, isEdited: true } : m,
        ),
      );
    });

    socket.on("messageDeleted", (p) => {
      setMessages((prev) =>
        prev.map((m) =>
          m._id === p.msgId
            ? { ...m, isDeleted: true, text: null, fileUrl: null }
            : m,
        ),
      );
    });

    // socket.on("adminFileMessage", (payload) => {
    //   console.log("🔥 ADMIN FILE RECEIVED:", payload);

    //   if (!payload || String(payload.sessionId) !== String(sessionId)) return;

    //   // Support all possible backend / frontend emit shapes
    //   const raw =
    //     payload.messageObject ||
    //     payload.message ||
    //     payload.msg ||
    //     payload.file ||
    //     payload.data ||
    //     payload;

    //   if (!raw) return;

    //   const normalized = normalizeMessage({
    //     ...raw,
    //     from: "admin",
    //     type: raw.type || "file",
    //   });

    //   setMessages((prev) => [...prev, normalized]);
    //   scrollToBottom();
    // });
    socket.on("adminFile", (msg) => {
      if (String(msg.sessionId) !== String(sessionId)) return;

      const normalized = normalizeMessage({
        ...msg,
        from: "admin",
        type: "file",
      });

      setMessages((prev) => [...prev, normalized]);
      scrollToBottom();
    });

    // ========== ADMIN TYPING ==========
    socket.on("adminTyping", (p) => {
      if (String(p.sessionId) === String(sessionId)) {
        setIsAdminTyping(true);
      }
    });

    socket.on("adminStopTyping", (p) => {
      if (String(p.sessionId) === String(sessionId)) {
        setIsAdminTyping(false);
      }
    });
    socket.on("sessionExpired", (payload) => {
      if (String(payload.sessionId) !== String(sessionId)) return;

      setStatus("EXPIRED");

      setMessages((prev) => [
        ...prev,
        {
          from: "system",
          text: "⚠ Session expired. Please create a new case.",
          time: new Date(),
        },
      ]);
    });

    // Cleanup
    return () => {
      socket.emit("leaveSession", { sessionId });
      socket.off("sessionAdminReply");
      socket.off("adminFileMessage");
      socket.off("sessionExpired");
      socket.off("prescriptionProcessing");
      socket.off("prescriptionReady");
      socket.off("prescriptionFailed");
      socket.off("adminTyping");
      socket.off("adminStopTyping");
    };
  }, [doctorId, sessionId]);
  // ✅ ALWAYS SAME LENGTH
  // ✅ VERY IMPORTANT
  useEffect(() => {
  if (!adminReplyAt) return;

  const TEN_MIN = 10 * 60 * 1000;
  const now = Date.now();
  const diff = now - adminReplyAt;

  const triggerExpiry = async () => {
    setShowExpiryMsg(true);

    // ✅ AUTO REFRESH / RESYNC WITH BACKEND
    try {
      await loadSession(); // 🔥 safest (session + messages + status)
    } catch (e) {
      console.error("Auto refresh after expiry failed", e);
    }
  };

  if (diff >= TEN_MIN) {
    triggerExpiry();
    return;
  }

  const timer = setTimeout(() => {
    triggerExpiry();
  }, TEN_MIN - diff);

  return () => clearTimeout(timer);
}, [adminReplyAt]);

// useEffect(() => {
//   if (!adminReplyAt) return;

//   const TEN_MIN = 10 * 60 * 1000;
//   const now = Date.now();
//   const diff = now - adminReplyAt;

//   if (diff >= TEN_MIN) {
//     setShowExpiryMsg(true);
//     return;
//   }

//   const timer = setTimeout(() => {
//     setShowExpiryMsg(true);
//   }, TEN_MIN - diff);

//   return () => clearTimeout(timer);
// }, [adminReplyAt]);

  useEffect(() => {
    scrollToBottom("smooth");
  }, [messages.length]);

  let typingTimer;
  const emitDoctorTyping = () => {
    const socket = socketRef.current;
    if (!socket || !session) return;

    socket.emit("doctorTyping", {
      sessionId,
      adminId: session?.adminId,
    });

    clearTimeout(typingTimer);

    typingTimer = setTimeout(() => {
      socket.emit("doctorStopTyping", {
        sessionId,
        adminId: session?.adminId,
      });
    }, 1200);
  };

  const currentStep =
    currentStepIndex < steps.length ? steps[currentStepIndex] : null;

  const isAllFieldsDone = currentStepIndex >= steps.length;

  const handleFieldChange = (e) => {
    setFieldInput(e.target.value);
  };

  const handleFieldSubmit = async () => {
    if (!session || !currentStep || !fieldInput.trim()) return;

    setSubmittingField(true);

    try {
      const sessionId = session._id || session.sessionId;
      const res = await axiosInstance.post(
        `/api/chat-session/${sessionId}/add-field`,
        {
          field: currentStep.key,
          value: fieldInput.trim(),
        },
      );

      const raw = res.data;
      const updatedSession =
        raw.session || raw.data || raw.sessionData || (raw._id ? raw : null);

      if (!updatedSession) {
        console.warn("No updated session from add-field:", raw);
      } else {
        setSession(updatedSession);
        setStatus(updatedSession.status || "IN_PROGRESS");

        const pd = updatedSession.patientDetails || {};
        setFieldValues(pd);

        if (Array.isArray(updatedSession.messages)) {
          setMessages(
            updatedSession.messages.map(normalizeMessage).filter(Boolean),
          );
        }

        const stepFromBackend =
          typeof updatedSession.currentStep === "number"
            ? updatedSession.currentStep
            : currentStepIndex + 1;

        setCurrentStepIndex(
          Math.min(Math.max(stepFromBackend, 0), steps.length),
        );
      }

      setFieldInput("");
      //
      setTimeout(() => {
        document.querySelector("textarea")?.focus();
      }, 50);

      setTimeout(() => scrollToBottom(), 80);
    } catch (err) {
      console.error("add-field error:", err);
    } finally {
      setSubmittingField(false);
    }
  };

  const fetchAndMergeMessages = async () => {
    try {
      const sessionId = session?._id || session?.sessionId;
      if (!sessionId) return;
      const res = await axiosInstance.get(
        `/api/chat-session/session/${sessionId}`,
      );
      const s = res.data.session || res.data || null;
      if (!s) return;

      if (s.expired === true) {
        handleSessionExpiry(s);
        return;
      }

      if (Array.isArray(s.messages)) {
        setMessages(s.messages.map(normalizeMessage).filter(Boolean));
      }
    } catch (err) {
      console.error("fetchAndMergeMessages error:", err);
    }
  };

  // Send chat message (doctor -> admin) — optimistic UI + merge
  const sendMessage = async () => {
    const trimmed = (messageText || "").trim();
    if (!trimmed || !doctorId || !session) return;

    setSendingMessage(true);

    const temp = {
      _id: `temp-${Date.now()}`,
      senderId: doctorId,
      message: trimmed,
      text: trimmed,
      from: "doctor",
      createdAt: new Date().toISOString(),
      status: "sending",
    };

    setMessages((prev) => [...prev, temp]);
    setMessageText("");
    inputRef.current?.focus();
    setTimeout(() => scrollToBottom(), 40);

    try {
      const payload = { message: trimmed };
      const sessionId = session?._id || session?.sessionId;
      if (sessionId) payload.sessionId = sessionId;

      const res = await axiosInstance.post("/api/chat/doctor/send", payload);
      const sent = res?.data?.msg || res?.data?.message || res?.data || null;

      if (sent) {
        setMessages((prev) => {
          const idx = prev.findIndex((m) => m._id === temp._id);
          if (idx >= 0) {
            const copy = [...prev];
            copy[idx] = {
              ...copy[idx],
              ...sent,
              status: sent.seen ? "seen" : "sent",
              from: sent.from || copy[idx].from || "doctor",
              text: sent.text || sent.message || copy[idx].text,
              createdAt:
                sent.createdAt || sent.created_at || copy[idx].createdAt,
            };
            return copy;
          }
          if (prev.some((m) => m._id === sent._id)) return prev;
          return [
            ...prev,
            {
              ...sent,
              status: sent.seen ? "seen" : "sent",
              from: sent.from || "doctor",
              text: sent.text || sent.message || "",
              createdAt:
                sent.createdAt || sent.created_at || new Date().toISOString(),
            },
          ];
        });
      } else {
        setMessages((prev) =>
          prev.map((m) => (m._id === temp._id ? { ...m, status: "sent" } : m)),
        );
      }

      await fetchAndMergeMessages();
    } catch (err) {
      console.error("Send error:", err);
      setMessages((prev) =>
        prev.map((m) => (m._id === temp._id ? { ...m, status: "failed" } : m)),
      );
    } finally {
      setSendingMessage(false);
    }
  };

  const handleMessageKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      if (!sendingMessage) sendMessage();
    }
  };

  const handleSubmitToAdmin = async () => {
    if (!session) return;

    setSubmittingAll(true);
    try {
      const sessionId = session._id || session.sessionId;
      const res = await axiosInstance.post(
        `/api/chat-session/${sessionId}/submit`,
      );

      const raw = res.data;
      const updatedSession =
        raw.session || raw.data || raw.sessionData || (raw._id ? raw : null);

      if (updatedSession) {
        setSession(updatedSession);
        setStatus(updatedSession.status || "PENDING_ADMIN_REVIEW");
        if (Array.isArray(updatedSession.messages)) {
          setMessages(
            updatedSession.messages.map(normalizeMessage).filter(Boolean),
          );
        }
      } else {
        setStatus("PENDING_ADMIN_REVIEW");
      }

      setTimeout(() => scrollToBottom(), 80);
    } catch (err) {
      console.error("submit-to-admin error:", err);
    } finally {
      setSubmittingAll(false);
    }
  };

  const handleMarkComplete = async () => {
    if (!session) return;

    setMarkingComplete(true);
    try {
      const sessionId = session._id || session.sessionId;
      const res = await axiosInstance.post(
        `/api/chat-session/${sessionId}/complete`,
      );

      const raw = res.data;
      const updatedSession =
        raw.session || raw.data || raw.sessionData || (raw._id ? raw : null);

      if (updatedSession) {
        setSession(updatedSession);
        setStatus(updatedSession.status || "COMPLETED");
        if (Array.isArray(updatedSession.messages)) {
          setMessages(
            updatedSession.messages.map(normalizeMessage).filter(Boolean),
          );
        }
      } else {
        setStatus("COMPLETED");
        setMessages((prev) => [
          ...prev,
          {
            from: "system",
            text: "You have marked this case as completed. This chat will auto-delete after the defined retention period.",
            time: new Date().toISOString(),
          },
        ]);
      }

      setTimeout(() => scrollToBottom(), 80);
    } catch (err) {
      console.error("complete-session error:", err);
    } finally {
      setMarkingComplete(false);
    }
  };

  const uploadDoctorFile = async () => {
    if (!session || !selectedFile) return;

    try {
      setUploading(true);
      const sessionId = session._id;

      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("from", "doctor"); // tell backend who sent it

      const res = await axiosInstance.post(
        `/api/chat-session/${sessionId}/upload-file`,
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
          onUploadProgress: (evt) => {
            const percent = Math.round((evt.loaded / evt.total) * 100);
            setUploadProgress(percent);
          },
        },
      );

      const fileMsg = res.data.file;

      if (!fileMsg) {
        console.error("Unexpected upload response:", res.data);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          type: fileMsg.type || "file",
          from: fileMsg.from || "doctor",
          fileUrl: fileMsg.fileUrl,
          fileName: fileMsg.fileName,
          mimeType: fileMsg.mimeType,
          time: fileMsg.time || new Date().toISOString(),
        },
      ]);

      scrollToBottom();
      setSelectedFile(null);
      setUploadProgress(0);
    } catch (err) {
      console.error("File upload error:", err);
    } finally {
      setUploading(false);
    }
  };

  const renderStatusBadge = () => {
    const base = {
      padding: "4px 10px",
      borderRadius: 999,
      fontSize: 12,
      fontWeight: 500,
      display: "inline-flex",
      alignItems: "center",
      gap: 6,
      maxWidth: "100%",
      whiteSpace: "nowrap",
    };

    if (status === "IN_PROGRESS")
      return (
        <span style={{ ...base, background: "#e0f2fe", color: "#0369a1" }}>
          <FaCircle size={8} /> Filling patient details
        </span>
      );

    if (status === "PENDING_ADMIN_REVIEW")
      return (
        <span style={{ ...base, background: "#fef3c7", color: "#b45309" }}>
          <FaCircle size={8} /> Waiting for admin review
        </span>
      );

    if (status === "ADMIN_REPLIED")
      return (
        <span style={{ ...base, background: "#dcfce7", color: "#15803d" }}>
          <FaCircle size={8} /> Admin response received
        </span>
      );

    if (status === "COMPLETED")
      return (
        <span style={{ ...base, background: "#e5e7eb", color: "#4b5563" }}>
          <FaCircle size={8} /> Case completed
        </span>
      );

    return null;
  };

  return (
    <>
      <style>{`
        @keyframes bounce { 0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)} }
        .typing-dot { width:8px;height:8px;background:#94a3b8;border-radius:50%;display:inline-block;animation:bounce 1.3s linear infinite; }
        .typing-dot:nth-child(2){animation-delay:0.18s} .typing-dot:nth-child(3){animation-delay:0.36s}

        /* Simple scrollbar tweaks for smaller screens */
        @media (max-width: 768px) {
          .scroll-y-soft::-webkit-scrollbar {
            width: 4px;
          }
          .scroll-y-soft::-webkit-scrollbar-thumb {
            background-color: rgba(148,163,184,0.6);
            border-radius: 999px;
          }
        }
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
            padding: isMobile ? "14px 16px" : "18px 24px",
            boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: isMobile ? "column" : "row",
              alignItems: isMobile ? "flex-start" : "center",
              justifyContent: "space-between",
              gap: isMobile ? 10 : 16,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: isMobile ? 10 : 16,
              }}
            >
              <div
                style={{
                  width: isMobile ? 44 : 52,
                  height: isMobile ? 44 : 52,
                  background: "rgba(255,255,255,0.2)",
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: isMobile ? 22 : 26,
                  fontWeight: "bold",
                  backdropFilter: "blur(10px)",
                  flexShrink: 0,
                }}
              >
                T
              </div>
              <div>
                <h2
                  style={{
                    margin: 0,
                    fontSize: isMobile ? 17 : 20,
                    fontWeight: 700,
                  }}
                >
                  TATHASTU — Smart Prescription Assistant
                </h2>
                <p
                  style={{
                    margin: "4px 0 0",
                    fontSize: isMobile ? 12 : 13,
                    opacity: 0.9,
                    maxWidth: isMobile ? "100%" : 480,
                  }}
                >
                  Enter patient details step-by-step. Once submitted, admin will
                  review and send a guideline-based prescription.
                </p>
              </div>
            </div>

            <div
              style={{
                alignSelf: isMobile ? "flex-start" : "center",
              }}
            >
              {renderStatusBadge()}
            </div>
          </div>
        </div>

        {/* Main layout */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: isMobile ? "column" : "row",
            gap: isMobile ? 10 : 12,
            padding: isMobile ? "10px 10px 12px" : "16px 14px 16px",
            overflow: "hidden",
          }}
        >
          
          {/* Left: Conversation view */}
          <div
            style={{
              flex: isMobile ? "unset" : 1.3,
              background: "rgba(255,255,255,0.85)",
              borderRadius: 18,
              padding: isMobile ? "10px 10px" : "14px 12px",
              boxShadow: "0 4px 18px rgba(15,23,42,0.08)",
              display: "flex",
              flexDirection: "column",
              minWidth: 0,
              height: isMobile ? "50vh" : "auto",
            }}
          >
            {/* Admin replied – countdown info */}
{showCountdownMsg && !showExpiryMsg && (
  <div
    style={{
      background: "#e0f2fe",
      color: "#0369a1",
      padding: "10px 14px",
      borderRadius: 10,
      fontSize: 13,
      textAlign: "center",
      marginBottom: 8,
    }}
  >
    🤖 TATHASTU AI Assistant response has been received.  
    This session will expire within 10 minutes.
  </div>
)}

            {showExpiryMsg && (
  <div
    style={{
      background: "#fff3cd",
      color: "#92400e",
      padding: "10px 14px",
      borderRadius: 10,
      fontSize: 13,
      textAlign: "center",
      marginBottom: 8,
    }}
  >
   🤖 Reminder: This TATHASTU AI Assistant session will be deleted 10 minutes after the admin reply.
  </div>
)}

            <div
              className="scroll-y-soft"
              style={{
                flex: 1,
                overflowY: "auto",
                padding: "4px 6px 4px 2px",
                display: "flex",
                flexDirection: "column",
                gap: 10,
              }}
            >
              {loading ? (
                <div
                  style={{
                    textAlign: "center",
                    marginTop: 40,
                    color: "#64748b",
                    fontSize: 13,
                  }}
                >
                  Loading session…
                </div>
              ) : messages.length === 0 ? (
                <div
                  style={{
                    textAlign: "center",
                    marginTop: 40,
                    color: "#64748b",
                    fontSize: 13,
                  }}
                >
                  No messages yet.
                </div>
              ) : (
                messages.map((m, idx) => {
                  const from = m.from || "system";
                  const isDoctor = from === "doctor";
                  const isAdmin = from === "admin";
                  const isSystem = from === "system";

                  const alignRight = isDoctor;
                  const bubbleColor = isDoctor
                    ? "linear-gradient(135deg,#024e5a,#036a7a)"
                    : isAdmin
                      ? "#ffffff"
                      : "#e5f3ff";

                  const textColor = isDoctor ? "#ffffff" : "#1f2933";

                  return (
                    <div
                      key={m._key}
                      style={{
                        display: "flex",
                        width: "100%",
                        justifyContent: alignRight ? "flex-end" : "flex-start",
                      }}
                    >
                      <div
                        style={{
                          maxWidth: "78%",
                          marginBottom: 3,
                        }}
                      >
                        <div
                          style={{
                            fontSize: 11,
                            color: "#94a3b8",
                            marginLeft: alignRight ? "auto" : 4,
                            marginRight: alignRight ? 4 : "auto",
                            marginBottom: 2,
                          }}
                        >
                          {isSystem ? "System" : isAdmin ? "Admin" : "You"}
                        </div>
                        <div
                          style={{
                            background: bubbleColor,
                            color: textColor,
                            padding: "10px 14px",
                            borderRadius: 16,
                            borderBottomRightRadius: alignRight ? 4 : 16,
                            borderBottomLeftRadius: alignRight ? 16 : 4,
                            boxShadow: "0 3px 10px rgba(15,23,42,0.12)",
                            fontSize: isMobile ? 13.5 : 14.5,
                            lineHeight: 1.5,
                            wordBreak: "break-word",
                          }}
                        >
                          {m.type === "file" ? (
                            <ChatFileBubble
                              fileUrl={m.fileUrl}
                              fileName={m.fileName}
                              mimeType={m.mimeType}
                              isDoctor={m.from === "doctor"}
                              time={m.time}
                            />
                          ) : editingMessageId === m._id ? (
                            <>
                              <div
                                style={{
                                  background: "#f8fafc",
                                  border: "1px solid #e2e8f0",
                                  borderRadius: 12,
                                  padding: 10,
                                  boxShadow: "0 2px 8px rgba(15,23,42,0.08)",
                                }}
                              >
                                <textarea
                                  value={editText}
                                  onChange={(e) => setEditText(e.target.value)}
                                  autoFocus
                                  rows={3}
                                  style={{
                                    width: "80%",
                                    padding: "8px 10px",
                                    borderRadius: 8,
                                    fontSize: 13.5,
                                    border: "1px solid #cbd5e1",
                                    outline: "none",
                                    resize: "none",
                                    background: "#ffffff",
                                  }}
                                  placeholder="Edit your message..."
                                />

                                <div
                                  style={{
                                    marginTop: 8,
                                    display: "flex",
                                    justifyContent: "flex-end",
                                    gap: 8,
                                  }}
                                >
                                  <button
                                    onClick={() => setEditingMessageId(null)}
                                    style={{
                                      padding: "6px 12px",
                                      borderRadius: 999,
                                      fontSize: 12,
                                      border: "1px solid #cbd5e1",
                                      background: "#f1f5f9",
                                      color: "#334155",
                                      cursor: "pointer",
                                    }}
                                  >
                                    Cancel
                                  </button>

                                  <button
                                    onClick={updateMessage}
                                    style={{
                                      padding: "6px 14px",
                                      borderRadius: 999,
                                      fontSize: 12,
                                      border: "none",
                                      background:
                                        "linear-gradient(135deg,#024e5a,#036a7a)",
                                      color: "white",
                                      fontWeight: 500,
                                      cursor: "pointer",
                                    }}
                                  >
                                    Save
                                  </button>
                                </div>
                              </div>
                            </>
                          ) : (
                            <div>{m.text}</div>
                          )}
                          {isDoctor && !m.deleted && (
                            <div
                              style={{
                                fontSize: 11,
                                marginTop: 6,
                                opacity: 0.8,
                                textAlign: "right",
                              }}
                            >
                              {!m.file && !m.fileUrl && (
                                <span
                                  onClick={() => startEditMessage(m)}
                                  style={{ cursor: "pointer", marginRight: 10 }}
                                >
                                  Edit
                                </span>
                              )}
                              <span
                                onClick={() => deleteMessage(m._id)}
                                style={{ cursor: "pointer", color: "white" }}
                              >
                                Delete
                              </span>
                            </div>
                          )}

                          {m.time && (
                            <div
                              style={{
                                fontSize: 10,
                                opacity: 0.75,
                                marginTop: 6,
                                textAlign: "right",
                              }}
                            >
                              {formatTime(m.time)}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* doctor -> admin chat input area */}
            <div
              style={{
                marginTop: 8,
                borderTop: "1px solid #e6eef6",
                paddingTop: 10,
                display: "flex",
                gap: 8,
                alignItems: "center",
                justifyContent: "flex-end",
                flexWrap: isMobile ? "wrap" : "nowrap",
              }}
            >
              <label
                style={{
                  padding: "8px 12px",
                  background: "#f1f5f9",
                  borderRadius: 8,
                  cursor: "pointer",
                  color: "#0369a1",
                  fontSize: 13,
                  border: "1px solid #cbd5e1",
                  flexShrink: 0,
                }}
              >
                Attach File
                <input
                  type="file"
                  style={{ display: "none" }}
                  onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) handleDoctorFileUpload(file);
                  }}
                />
              </label>
            </div>

            {status === "PENDING_ADMIN_REVIEW" && (
              <div
                style={{
                  marginTop: 6,
                  fontSize: 12,
                  color: "#64748b",
                  textAlign: "center",
                }}
              >
                Waiting for admin to review and send prescription…
                {polling && <span> refreshing…</span>}
              </div>
            )}

            {/* {status === "ADMIN_REPLIED" && (
              <div style={{ marginTop: 10 }}>
                <textarea
                  rows={3}
                  value={doctorReply}
                  onChange={(e) => setDoctorReply(e.target.value)}
                  placeholder="Write a follow-up question or response for admin..."
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    borderRadius: 10,
                    border: "1px solid #cbd5e1",
                    fontSize: 14,
                    resize: "vertical",
                  }}
                />

                {selectedFile && (
                  <div style={{ marginTop: 8 }}>
                    <strong>Selected:</strong> {selectedFile.name}
                    <button
                      onClick={uploadDoctorFile}
                      style={{
                        marginLeft: 10,
                        padding: "6px 12px",
                        borderRadius: 8,
                        background: "linear-gradient(135deg,#024e5a,#036a7a)",
                        color: "white",
                        border: "none",
                      }}
                    >
                      Upload
                    </button>
                  </div>
                )}

                <button
                  onClick={handleDoctorReply}
                  disabled={sendingReply || !doctorReply.trim()}
                  style={{
                    marginTop: 8,
                    padding: "8px 14px",
                    borderRadius: 999,
                    border: "none",
                    background: doctorReply.trim()
                      ? "linear-gradient(135deg,#024e5a,#036a7a)"
                      : "#cbd5e1",
                    color: "white",
                    fontSize: 13,
                    fontWeight: 500,
                    cursor: doctorReply.trim() ? "pointer" : "not-allowed",
                  }}
                >
                  {sendingReply ? "Sending..." : "Reply to Admin"}
                </button>
              </div>
            )} */}

            {status === "ADMIN_REPLIED" && (
              <div
                style={{
                  marginTop: 12,
                  padding: "10px 12px",
                  borderRadius: 12,
                  background: "#f8fafc",
                  border: "1px solid #e2e8f0",
                }}
              >
                {/* Header */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 8,
                    flexWrap: "wrap",
                    marginBottom: 6,
                  }}
                >
                  <span
                    style={{
                      fontSize: 13,
                      fontWeight: 600,
                      color: "#0f172a",
                    }}
                  >
                    Reply to admin
                  </span>
                  <span
                    style={{
                      fontSize: 11,
                      color: "#64748b",
                    }}
                  >
                    Optional follow-up or clarification
                  </span>
                </div>

                {/* Textarea */}
                {/* <textarea
                  rows={3}
                  value={doctorReply}
                  onChange={(e) => {
                    setDoctorReply(e.target.value);
                    emitDoctorTyping();
                  }}
                  placeholder="Write a follow-up question or response for admin..."
                  style={{
                    width: "100%",
                    padding: "9px 11px",
                    borderRadius: 8,
                    border: "1px solid #cbd5e1",
                    fontSize: 14,
                    resize: "vertical",
                    minHeight: 70,
                    background: "#ffffff",
                    boxSizing: "border-box",
                  }}
                /> */}
                <textarea
  rows={3}
  value={doctorReply}
  disabled={showExpiryMsg}   // 🔥 ADD
  onChange={(e) => {
    setDoctorReply(e.target.value);
    emitDoctorTyping();
  }}
  placeholder={
    showExpiryMsg
      ? "Session expired. You can no longer reply."
      : "Write a follow-up question or response for admin..."
  }
  style={{
    width: "100%",
    padding: "9px 11px",
    borderRadius: 8,
    border: "1px solid #cbd5e1",
    fontSize: 14,
    resize: "vertical",
    minHeight: 70,
    background: "#ffffff",
    opacity: showExpiryMsg ? 0.6 : 1,   // optional UX
    cursor: showExpiryMsg ? "not-allowed" : "text",
  }}
/>


                {/* File + Button row */}
                <div
                  style={{
                    marginTop: 8,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 8,
                    flexWrap: "wrap",
                  }}
                >
                  {/* Selected file info (if any) */}
                  {selectedFile && (
                    <div style={{ fontSize: 11, color: "#475569" }}>
                      <strong>Selected:</strong> {selectedFile.name}
                      <button
                        onClick={uploadDoctorFile}
                        style={{
                          marginLeft: 8,
                          padding: "5px 10px",
                          borderRadius: 999,
                          background: "linear-gradient(135deg,#024e5a,#036a7a)",
                          color: "white",
                          border: "none",
                          fontSize: 11,
                          cursor: "pointer",
                        }}
                      >
                        Upload
                      </button>
                    </div>
                  )}

                  {/* Reply button */}
                  <button
                    onClick={handleDoctorReply}
                    disabled={sendingReply || !doctorReply.trim() || showExpiryMsg}
                    style={{
                      marginLeft: "auto",
                      padding: "8px 16px",
                      borderRadius: 999,
                      border: "none",
                      background: doctorReply.trim()
                        ? "linear-gradient(135deg,#024e5a,#036a7a)"
                        : "#cbd5e1",
                      color: "white",
                      fontSize: 13,
                      fontWeight: 500,
                      cursor: doctorReply.trim() ? "pointer" : "not-allowed",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {sendingReply ? "Sending..." : "Reply to Admin"}
                  </button>
                </div>
              </div>
            )}

            {status === "COMPLETED" && (
              <div
                style={{
                  marginTop: 10,
                  padding: "10px 12px",
                  borderRadius: 12,
                  background: "#f1f5f9",
                  fontSize: 12.5,
                  color: "#475569",
                  textAlign: "center",
                }}
              >
                This case has been marked completed. Data will be auto-deleted
                as per retention policy.
              </div>
            )}
          </div>

          {/* Right: Step-by-step form */}
          <div
            style={{
              flex: 1,
              background: "rgba(255,255,255,0.9)",
              borderRadius: 18,
              padding: isMobile ? "12px 12px 10px" : "16px 16px 14px",
              boxShadow: "0 4px 18px rgba(15,23,42,0.07)",
              display: "flex",
              flexDirection: "column",
              minWidth: 0,
              height: isMobile ? "50vh" : "auto",
            }}
          >
            <h3
              style={{
                margin: "0 0 8px",
                fontSize: isMobile ? 15 : 17,
                color: "#0f172a",
                fontWeight: 600,
              }}
            >
              Patient Intake Wizard
            </h3>
            <p
              style={{
                margin: "0 0 10px",
                fontSize: isMobile ? 12 : 12.5,
                color: "#64748b",
              }}
            >
              Please fill details in order. This helps TATHASTU generate a safe,
              guideline-aligned prescription.
            </p>

            {/* Step indicators */}
            <div
              className="scroll-y-soft"
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 6,
                marginBottom: 10,
                maxHeight: isMobile ? 90 : 72,
                overflowY: "auto",
              }}
            >
              {steps.map((step, idx) => {
                const done = (session?.patientDetails || {})[step.key];
                const isCurrent = idx === currentStepIndex;
                return (
                  <div
                    key={step.key}
                    style={{
                      padding: "4px 8px",
                      borderRadius: 999,
                      fontSize: 11,
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      background: done
                        ? "#dcfce7"
                        : isCurrent
                          ? "#e0f2fe"
                          : "#f1f5f9",
                      color: done
                        ? "#15803d"
                        : isCurrent
                          ? "#0369a1"
                          : "#6b7280",
                    }}
                  >
                    <FaCircle size={7} />
                    <span>{idx + 1}.</span>
                    <span>{step.label}</span>
                  </div>
                );
              })}
            </div>

            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                gap: 10,
                marginTop: 4,
                overflow: "hidden",
              }}
            >
              {isAllFieldsDone ? (
                <>
                  <div
                    style={{
                      padding: "10px 12px",
                      borderRadius: 12,
                      background: "#f0f9ff",
                      fontSize: 13,
                      color: "#0369a1",
                    }}
                  >
                    All patient fields are filled. You can now submit this case
                    for admin review.
                  </div>

                  <button
                    onClick={handleSubmitToAdmin}
                    disabled={
                      submittingAll ||
                      status === "ADMIN_REPLIED" ||
                      status === "COMPLETED"
                    }
                    style={{
                      marginTop: 8,
                      padding: "10px 14px",
                      borderRadius: 999,
                      border: "none",
                      background:
                        status === "IN_PROGRESS"
                          ? "linear-gradient(135deg,#024e5a,#036a7a)"
                          : "#cbd5e1",
                      color: "white",
                      fontSize: 14,
                      fontWeight: 500,
                      cursor:
                        status === "IN_PROGRESS" && !submittingAll
                          ? "pointer"
                          : "not-allowed",
                    }}
                  >
                    {submittingAll
                      ? "Submitting..."
                      : "Submit for Admin Review"}
                  </button>

                  {/* {status === "ADMIN_REPLIED" && (
                    <div style={{ marginTop: 10 }}>
                      <textarea
                        rows={3}
                        value={doctorReply}
                        onChange={(e) => setDoctorReply(e.target.value)}
                        placeholder="Write a follow-up question or response for admin..."
                        style={{
                          width: "100%",
                          padding: "10px 12px",
                          borderRadius: 10,
                          border: "1px solid #cbd5e1",
                          fontSize: 14,
                          resize: "vertical",
                        }}
                      />

                      {selectedFile && (
                        <div style={{ marginTop: 8 }}>
                          <strong>Selected:</strong> {selectedFile.name}
                          <button
                            onClick={uploadDoctorFile}
                            style={{
                              marginLeft: 10,
                              padding: "6px 12px",
                              borderRadius: 8,
                              background:
                                "linear-gradient(135deg,#024e5a,#036a7a)",
                              color: "white",
                              border: "none",
                            }}
                          >
                            Upload
                          </button>
                        </div>
                      )}

                      <button
                        onClick={handleDoctorReply}
                        disabled={sendingReply || !doctorReply.trim()}
                        style={{
                          marginTop: 8,
                          padding: "8px 14px",
                          borderRadius: 999,
                          border: "none",
                          background: doctorReply.trim()
                            ? "linear-gradient(135deg,#024e5a,#036a7a)"
                            : "#cbd5e1",
                          color: "white",
                          fontSize: 13,
                          fontWeight: 500,
                          cursor: doctorReply.trim()
                            ? "pointer"
                            : "not-allowed",
                        }}
                      >
                        {sendingReply ? "Sending..." : "Reply to Admin"}
                      </button>
                    </div>
                  )} */}
                </>
              ) : (
                <>
                  {currentStep && (
                    <>
                      <label
                        style={{
                          fontSize: 13,
                          fontWeight: 500,
                          color: "#0f172a",
                        }}
                      >
                        Step {currentStepIndex + 1} of {steps.length}:{" "}
                        {currentStep.label}
                      </label>
                      <div
                        style={{
                          display: "flex",
                          gap: 10,
                          alignItems: "stretch",
                          marginTop: 6,
                        }}
                      >
                        <textarea
                          rows={2}
                          value={fieldInput}
                          onChange={handleFieldChange}
                          placeholder={currentStep.placeholder}
                          style={{
                            flex: 1, // ⭐ IMPORTANT
                            resize: "vertical",
                            minHeight: 60,
                            maxHeight: 120,
                            borderRadius: 12,
                            border: "1px solid #cbd5e1",
                            padding: "10px 12px",
                            fontSize: 14,
                            outline: "none",
                            boxShadow: "inset 0 1px 2px rgba(15,23,42,0.04)",
                          }}
                        />

                        {/* Upload + Next */}
                        <div
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 8,
                            justifyContent: "center",
                          }}
                        >
                          <label
                            style={{
                              padding: "8px 10px",
                              background: "#036a7a",
                              color: "white",
                              borderRadius: 10,
                              cursor: "pointer",
                              fontSize: 12,
                              textAlign: "center",
                              whiteSpace: "nowrap",
                            }}
                          >
                            Upload
                            <input
                              type="file"
                              accept="*/*"
                              style={{ display: "none" }}
                              onChange={(e) =>
                                handleDoctorFileUpload(e.target.files[0])
                              }
                            />
                          </label>

                          <button
                            onClick={handleFieldSubmit}
                            disabled={
                              !fieldInput.trim() ||
                              submittingField ||
                              status !== "IN_PROGRESS"
                            }
                            style={{
                              padding: "10px 16px",
                              borderRadius: 12,
                              border: "none",
                              background: fieldInput.trim()
                                ? "linear-gradient(135deg,#024e5a,#036a7a)"
                                : "#cbd5e1",
                              color: "white",
                              fontSize: 14,
                              fontWeight: 600,
                              cursor:
                                fieldInput.trim() &&
                                !submittingField &&
                                status === "IN_PROGRESS"
                                  ? "pointer"
                                  : "not-allowed",
                              whiteSpace: "nowrap",
                              minWidth: 90,
                            }}
                          >
                            {submittingField ? "Saving…" : "Next →"}
                          </button>
                        </div>
                      </div>

                      {/* <div
                        style={{
                          display: "flex",
                          flexDirection: isMobile ? "column-reverse" : "row",
                          justifyContent: "space-between",
                          alignItems: isMobile ? "flex-start" : "center",
                          marginTop: 8,
                          gap: isMobile ? 8 : 0,
                        }}
                      > */}

                      <div
                        style={{
                          display: "flex",
                          gap: 10,
                          alignItems: "stretch",
                          marginTop: 6,
                        }}
                      >
                        <small
                          style={{
                            fontSize: 11,
                            color: "#94a3b8",
                            maxWidth: isMobile ? "100%" : "75%",
                          }}
                        >
                          Tip: You can paste structured notes here. TATHASTU
                          will parse the details as part of this step.
                        </small>

                       
                      </div>
                    </>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default DoctorPrescription;
