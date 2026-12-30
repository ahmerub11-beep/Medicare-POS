import { useEffect, useState } from "react";
import api from "../services/api";

function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api.get("/notifications")
      .then(({ data }) => active && setNotifications(data.notifications || []))
      .catch((requestError) => active && setError(
        requestError.response?.data?.message || "Unable to load notifications."
      ))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);

  return (
    <section className="container-fluid p-4 p-md-5" style={{ minHeight: "calc(100vh - 56px)", padding: "16px 20px", background: "#f5f7fa" }}>
      <div className="mb-4" style={{ minHeight: 48, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
        <h1 style={{ margin: 0, color: "#26384a", fontSize: 18, fontWeight: 750 }}>Notifications</h1>
        <p className="text-muted mb-0" style={{ marginTop: 5, fontSize: 12 }}>Low stock, expiry alerts and system notifications.</p>
      </div>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      {loading ? (
        <p role="status" className="text-muted">Loading notifications...</p>
      ) : notifications.length === 0 ? (
        <div className="alert alert-light border mb-0">You are all caught up.</div>
      ) : (
        <div className="d-grid gap-2">
          {notifications.map((notification) => (
            <article className="card border-0 shadow-sm" style={{ border: "1px solid #edf0f2", borderRadius: 8, background: "#fff", boxShadow: "0 4px 16px rgba(30,55,75,.05)" }} key={notification.id}>
              <div className="card-body">
                <h2 className="h6 fw-semibold mb-1">{notification.title}</h2>
                {notification.message && <p className="text-secondary mb-1">{notification.message}</p>}
                {notification.createdAt && (
                  <time className="small text-muted" dateTime={notification.createdAt}>
                    {new Date(notification.createdAt).toLocaleString()}
                  </time>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default Notifications;


