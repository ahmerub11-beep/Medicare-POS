function formatDate(value) {
  if (!value) return "";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function NotificationList({
  notifications = [],
  onMarkRead,
  onMarkAllRead,
  onNotificationClick,
}) {
  const unreadCount = notifications.filter((notification) => !notification.read).length;

  return (
    <div
      className="card border-0 shadow"
      style={{ width: "min(360px, calc(100vw - 2rem))" }}
    >
      <div className="d-flex align-items-center justify-content-between px-3 py-2 border-bottom">
        <h2 className="h6 mb-0">Notifications</h2>
        {unreadCount > 0 && (
          <button
            type="button"
            className="btn btn-link btn-sm p-0 text-decoration-none"
            onClick={onMarkAllRead}
          >
            Mark all as read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <p className="text-secondary text-center my-0 px-3 py-4">
          You’re all caught up.
        </p>
      ) : (
        <ul className="list-group list-group-flush overflow-auto" style={{ maxHeight: 360 }}>
          {notifications.map((notification, index) => (
            <li
              key={notification.id ?? index}
              className={`list-group-item ${notification.read ? "" : "bg-light"}`}
            >
              <div className="d-flex align-items-start gap-2">
                {!notification.read && (
                  <span
                    className="rounded-circle bg-primary flex-shrink-0 mt-2"
                    style={{ width: 8, height: 8 }}
                    aria-label="Unread"
                  />
                )}
                <div className="flex-grow-1">
                  <button
                    type="button"
                    className="btn btn-link text-start text-dark text-decoration-none p-0 w-100"
                    onClick={() => {
                      if (!notification.read) onMarkRead?.(notification.id);
                      onNotificationClick?.(notification);
                    }}
                  >
                    <span className="d-block fw-semibold">{notification.title}</span>
                    {notification.message && (
                      <span className="d-block small text-secondary mt-1">
                        {notification.message}
                      </span>
                    )}
                  </button>
                  {notification.createdAt && (
                    <time
                      className="d-block small text-secondary mt-1"
                      dateTime={notification.createdAt}
                    >
                      {formatDate(notification.createdAt)}
                    </time>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default NotificationList;
