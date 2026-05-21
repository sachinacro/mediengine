import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  fetchNotifications,
  markNotificationRead,
  deleteNotification,
  fetchReadNotifications,
} from "../redux/Slices/notificationSlice";
import { formatDistanceToNow } from "date-fns";
import { toast } from "react-toastify";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { FaTrash, FaCheckCircle } from "react-icons/fa";

const theme = {
  primary: "#0f766e",
  danger: "#dc2626",
  text: "#111827",
  muted: "#6b7280",
  border: "#e5e7eb",
  unreadBg: "#f0fdfa",
  card: "#ffffff",
};

const NotificationsPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { currentClinic } = useSelector((state) => state.clinic);
  const { notifications, loading, readNotifications, unreadCount, readCount } =
    useSelector((state) => state.notifications);

  const [tab, setTab] = useState("unread");

  /* ================= FETCH ================= */
  useEffect(() => {
    if (!currentClinic?._id) return;

    // initial fetch
    dispatch(fetchNotifications({ clinicId: currentClinic._id }));
    dispatch(fetchReadNotifications());

    const intervalId = setInterval(() => {
      dispatch(fetchNotifications({ clinicId: currentClinic._id }));
      dispatch(fetchReadNotifications());
    }, 5000); // ⏱ 15 sec (better UX)

    return () => clearInterval(intervalId);
  }, [dispatch, currentClinic?._id]);

  /* ================= SORT ================= */
  const unreadList = useMemo(
    () =>
      notifications
        .filter((n) => !n.isRead)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [notifications]
  );

  const readList = useMemo(
    () =>
      readNotifications
        ? [...readNotifications].sort(
            (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
          )
        : [],
    [readNotifications]
  );

  /* ================= ACTIONS ================= */
  const markRead = async (id) => {
    const res = await dispatch(markNotificationRead({ notificationId: id }));
    if (res.meta.requestStatus === "fulfilled") {
      toast.success("Marked as read");
    }
  };

  const removeNotification = async (id, e) => {
    e.stopPropagation();
    const res = await dispatch(
      deleteNotification({
        notificationId: id,
        receiverId: currentClinic?._id,
      })
    );
    if (res.meta.requestStatus === "fulfilled") {
      toast.success("Notification deleted");
    }
  };

  /* ================= CARD ================= */
  const NotificationCard = ({ data, read }) => (
    <div
      onClick={() => !read && markRead(data._id)}
      style={{
        display: "flex",
        justifyContent: "space-between",
        gap: "16px",
        padding: "18px",
        borderRadius: "14px",
        background: read ? theme.card : theme.unreadBg,
        border: `1px solid ${theme.border}`,
        cursor: read ? "default" : "pointer",
        transition: "0.25s",
        boxShadow: "0 4px 14px rgba(0,0,0,0.04)",
      }}
    >
      {/* LEFT */}
      <div style={{ flex: 1 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            marginBottom: "6px",
          }}
        >
          <h4
            style={{
              margin: 0,
              fontSize: "16px",
              fontWeight: read ? 500 : 600,
              color: theme.text,
            }}
          >
            {data.title}
          </h4>

          {!read && (
            <span
              style={{
                background: theme.primary,
                color: "#fff",
                fontSize: "11px",
                padding: "2px 10px",
                borderRadius: "999px",
                fontWeight: 600,
              }}
            >
              NEW
            </span>
          )}
        </div>

        <p
          style={{
            margin: "4px 0 8px",
            color: theme.muted,
            fontSize: "14px",
            lineHeight: 1.6,
          }}
        >
          {data.message}
        </p>

        <small style={{ color: "#9ca3af" }}>
          {formatDistanceToNow(new Date(data.createdAt), {
            addSuffix: true,
          })}
        </small>
      </div>

      {/* ACTIONS */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "10px",
        }}
      >
        {!read && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              markRead(data._id);
            }}
            style={{
              background: "transparent",
              border: "none",
              color: theme.primary,
              cursor: "pointer",
              fontSize: "18px",
            }}
            title="Mark as read"
          >
            <FaCheckCircle />
          </button>
        )}

        <button
          onClick={(e) => removeNotification(data._id, e)}
          style={{
            background: "transparent",
            border: "none",
            color: theme.danger,
            cursor: "pointer",
            fontSize: "18px",
          }}
          title="Delete"
        >
          <FaTrash />
        </button>
      </div>
    </div>
  );

  /* ================= UI ================= */
  return (
    <div style={{ maxWidth: "900px", margin: "0 auto", padding: "24px" }}>
      {/* <button
        onClick={() => navigate(-1)}
        style={{
          marginBottom: "20px",
          background: "transparent",
          border: "none",
          color: theme.primary,
          cursor: "pointer",
          fontWeight: 600,
        }}
      >
        ← Back
      </button> */}

      <h2 style={{ marginBottom: "20px" }}>Notifications</h2>

      {/* TABS */}
      <div
        style={{
          display: "inline-flex",
          gap: "8px",
          background: "#f3f4f6",
          padding: "6px",
          borderRadius: "999px",
          marginBottom: "24px",
        }}
      >
        {["unread", "read"].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            style={{
              padding: "8px 18px",
              borderRadius: "999px",
              border: "none",
              cursor: "pointer",
              fontWeight: 600,
              background: tab === t ? theme.primary : "transparent",
              color: tab === t ? "#fff" : theme.text,
            }}
          >
            {t === "unread"
              ? `Unread (${unreadCount})
`
              : `Read (${readCount})`}
          </button>
        ))}
      </div>

      {/* LOADING */}
      {loading &&
        [...Array(4)].map((_, i) => (
          <Skeleton
            key={i}
            height={90}
            borderRadius={14}
            style={{ marginBottom: "12px" }}
          />
        ))}

      {/* EMPTY */}
      {!loading && tab === "unread" && unreadList.length === 0 && (
        <p style={{ textAlign: "center", color: theme.muted }}>
          🎉 No unread notifications
        </p>
      )}

      {!loading && tab === "read" && readList.length === 0 && (
        <p style={{ textAlign: "center", color: theme.muted }}>
          No read notifications
        </p>
      )}

      {/* LIST */}
      {!loading && (
        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          {tab === "unread" &&
            unreadList.map((n) => <NotificationCard key={n._id} data={n} />)}
          {tab === "read" &&
            readList.map((n) => <NotificationCard key={n._id} data={n} read />)}
        </div>
      )}
    </div>
  );
};

export default NotificationsPage;
