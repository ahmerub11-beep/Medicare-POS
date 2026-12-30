import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Mail, Pencil, ShieldCheck, Trash2, UserRound } from "lucide-react";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import Loader from "../../components/common/Loader";
import api from "../../services/api";
import useAuth from "../../context/useAuth";

const theme = {
  page: { minHeight: "calc(100vh - 56px)", padding: "18px 20px 28px", background: "#f4f7f9" },
  backLink: { display: "inline-flex", alignItems: "center", gap: 6, marginBottom: 14, color: "#176b73", fontSize: 12, fontWeight: 700, textDecoration: "none" },
  iconBadge: { width: 44, height: 44, flex: "0 0 44px", display: "grid", placeItems: "center", borderRadius: 12, color: "#fff", background: "linear-gradient(135deg, #176b73, #268d92)", boxShadow: "0 8px 18px rgba(23, 107, 115, 0.18)" },
  eyebrow: { display: "block", color: "#718692", fontSize: 10, fontWeight: 800, letterSpacing: "0.11em", textTransform: "uppercase" },
  heading: { margin: "2px 0 0", color: "#17364b", fontSize: 22, fontWeight: 800, letterSpacing: "-0.02em", lineHeight: 1.2 },
  subtitle: { margin: "2px 0 0", color: "#718692", fontSize: 12 },
  panel: { maxWidth: 760, border: "1px solid #e5ecef", borderRadius: 12, background: "#fff", boxShadow: "0 6px 20px rgba(35, 67, 82, 0.05)", overflow: "hidden" },
  primaryBtn: { minHeight: 38, display: "inline-flex", alignItems: "center", gap: 6, padding: "0 14px", border: "1px solid #268f94", borderRadius: 8, background: "#fff", color: "#176b73", fontSize: 12, fontWeight: 700, textDecoration: "none" },
  dangerBtn: { minHeight: 38, display: "inline-flex", alignItems: "center", gap: 6, padding: "0 14px", border: "1px solid #f0bcbc", borderRadius: 8, background: "#fff", color: "#a63c3c", fontSize: 12, fontWeight: 700 },
  badge: (bg, color) => ({ display: "inline-flex", padding: "4px 8px", borderRadius: 999, background: bg, color, fontSize: 10, fontWeight: 700, textTransform: "capitalize" }),
};

function UserDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deactivating, setDeactivating] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api.get(`/auth/users/${id}`)
      .then(({ data }) => active && setUser(data.user))
      .catch((requestError) => active && setError(requestError.response?.data?.message || "Unable to load user."))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [id]);

  const handleDeactivate = async () => {
    setDeactivating(true);
    setError("");
    try {
      await api.delete(`/auth/users/${id}`);
      navigate("/users", { replace: true });
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to deactivate user.");
      setConfirmOpen(false);
    } finally {
      setDeactivating(false);
    }
  };

  if (loading) return <section className="container-fluid" style={theme.page}><Loader label="Loading user..." /></section>;
  if (!user) return <section className="container-fluid" style={theme.page}><div role="alert" style={{ padding: "12px 14px", marginBottom: 14, border: "1px solid #f3c5c5", borderRadius: 10, background: "#fff5f5", color: "#a63c3c" }}>{error || "User not found."}</div><Link to="/users" style={theme.primaryBtn}>Back to users</Link></section>;

  return (
    <section className="container-fluid" style={theme.page}>
      <Link to="/users" style={theme.backLink}><ArrowLeft size={15} /> Back to users</Link>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
        <div className="d-flex align-items-center gap-3"><span style={theme.iconBadge}><UserRound size={20} /></span><div><span style={theme.eyebrow}>User account</span><h1 style={theme.heading}>{user.name}</h1><p style={theme.subtitle}>{user.email}</p></div></div>
        <div className="d-flex gap-2">
          <Link to={`/users/${id}/edit`} style={theme.primaryBtn}><Pencil size={16} /> Edit</Link>
          {currentUser?.role === "superadmin" && user.status !== "inactive" && <button type="button" style={theme.dangerBtn} onClick={() => setConfirmOpen(true)}><Trash2 size={16} /> Deactivate</button>}
        </div>
      </div>
      {error && <div role="alert" style={{ padding: "12px 14px", marginBottom: 14, border: "1px solid #f3c5c5", borderRadius: 10, background: "#fff5f5", color: "#a63c3c", fontSize: 12 }}>{error}</div>}
      <div style={theme.panel}>
        <div style={{ padding: "18px" }}>
          {[
            ["Name", user.name, UserRound],
            ["Email", user.email, Mail],
            ["Role", user.role, ShieldCheck],
          ].map(([label, value, Icon]) => <div key={label} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0", borderBottom: "1px solid #edf0f2" }}><span style={{ width: 34, height: 34, display: "grid", placeItems: "center", borderRadius: 9, background: "#edf5f5", color: "#176b73" }}><Icon size={16} /></span><div><span style={{ display: "block", color: "#718692", fontSize: 10, fontWeight: 700 }}>{label}</span><strong style={{ display: "block", marginTop: 2, color: "#17364b", fontSize: 13 }}>{value}</strong></div></div>)}
          <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0" }}><span style={{ width: 34, height: 34, display: "grid", placeItems: "center", borderRadius: 9, background: "#edf8f1", color: "#2f8a57" }}><UserRound size={16} /></span><div><span style={{ display: "block", color: "#718692", fontSize: 10, fontWeight: 700 }}>Status</span><span style={theme.badge(user.status === "inactive" ? "#f1f3f4" : "#edf8f1", user.status === "inactive" ? "#718692" : "#2f8a57")}>{user.status || "active"}</span></div></div>
        </div>
      </div>
      <ConfirmDialog open={confirmOpen} title="Deactivate user" message={`Deactivate ${user.name}? They will no longer be able to sign in.`} confirmLabel="Deactivate" onConfirm={handleDeactivate} onCancel={() => setConfirmOpen(false)} loading={deactivating} />
    </section>
  );
}

export default UserDetails;


