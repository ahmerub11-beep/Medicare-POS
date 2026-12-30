import { useEffect, useRef, useState } from "react";
import { Bell } from "lucide-react";
import NotificationList from "./NotificationList";

function NotificationBell({
  notifications = [],
  onMarkRead,
  onMarkAllRead,
  onNotificationClick,
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const unreadCount = notifications.filter((notification) => !notification.read).length;

  useEffect(() => {
    if (!open) return undefined;

    const handlePointerDown = (event) => {
      if (!containerRef.current?.contains(event.target)) setOpen(false);
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div className="position-relative" ref={containerRef}>
      <button
        type="button"
        className="btn btn-outline-secondary position-relative"
        onClick={() => setOpen((isOpen) => !isOpen)}
        aria-label={
          unreadCount > 0
            ? `Notifications, ${unreadCount} unread`
            : "Notifications"
        }
        aria-expanded={open}
        aria-controls="notification-list"
      >
        <Bell size={18} aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>
      {open && (
        <div
          id="notification-list"
          className="position-absolute end-0 mt-2"
          style={{ zIndex: 1050 }}
        >
          <NotificationList
            notifications={notifications}
            onMarkRead={onMarkRead}
            onMarkAllRead={onMarkAllRead}
            onNotificationClick={(notification) => {
              onNotificationClick?.(notification);
              setOpen(false);
            }}
          />
        </div>
      )}
    </div>
  );
}

export default NotificationBell;
