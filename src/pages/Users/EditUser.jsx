import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save, UserRound } from "lucide-react";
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
  panel: { maxWidth: 860, border: "1px solid #e5ecef", borderRadius: 12, background: "#fff", boxShadow: "0 6px 20px rgba(35, 67, 82, 0.05)", overflow: "hidden" },
  label: { display: "block", marginBottom: 6, color: "#4f6070", fontSize: 12, fontWeight: 700 },
  input: { width: "100%", height: 40, padding: "8px 12px", border: "1px solid #dfe7ea", borderRadius: 8, background: "#fbfdfe", color: "#26384a", fontSize: 12, outline: "none" },
  footer: { display: "flex", justifyContent: "flex-end", gap: 8, padding: "14px 18px", borderTop: "1px solid #edf0f2", background: "#fbfdfe" },
  primaryBtn: { minHeight: 40, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 7, padding: "0 16px", border: 0, borderRadius: 8, background: "#176b73", color: "#fff", fontSize: 13, fontWeight: 700 },
  outlineBtn: { minHeight: 40, display: "inline-flex", alignItems: "center", justifyContent: "center", padding: "0 16px", border: "1px solid #dfe7ea", borderRadius: 8, background: "#fff", color: "#4f6070", fontSize: 13, fontWeight: 700, textDecoration: "none" },
};

function EditUser() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [discountLimit, setDiscountLimit] = useState("0");
  const [permissions, setPermissions] = useState({});

  useEffect(() => {
    let active = true;
    api.get(`/auth/users/${id}`)
      .then(({ data }) => {
        if (!active) return;
        setUser(data.user);
        setDiscountLimit(String(data.user.discountLimit || 0));
        setPermissions(data.user.managerPermissions || {});
      })
      .catch((requestError) => active && setError(requestError.response?.data?.message || "Unable to load user."))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [id]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      await api.put(`/auth/users/${id}`, {
        name: String(form.get("name") || "").trim(),
        email: String(form.get("email") || "").trim(),
        role: String(form.get("role") || "staff"),
        status: String(form.get("status") || "active"),
        password: String(form.get("password") || ""),
        discountLimit: Number(discountLimit),
        managerPermissions: permissions,
      });
      navigate(`/users/${id}`);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to update user.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <section className="container-fluid" style={theme.page}><Loader label="Loading user..." /></section>;
  if (!user) return <section className="container-fluid" style={theme.page}><div role="alert" style={{ padding: "12px 14px", border: "1px solid #f3c5c5", borderRadius: 10, background: "#fff5f5", color: "#a63c3c" }}>{error || "User not found."}</div></section>;

  return (
    <section className="container-fluid" style={theme.page}>
      <Link to={`/users/${id}`} style={theme.backLink}><ArrowLeft size={15} /> Back to user</Link>
      <div className="d-flex align-items-center gap-3 mb-3"><span style={theme.iconBadge}><UserRound size={20} /></span><div><span style={theme.eyebrow}>Accounts</span><h1 style={theme.heading}>Edit user</h1><p style={theme.subtitle}>Update account details, role, status, and permissions.</p></div></div>
      <form style={theme.panel} onSubmit={handleSubmit}>
        <div style={{ padding: "18px" }}>
          {error && <div role="alert" style={{ padding: "12px 14px", marginBottom: 14, border: "1px solid #f3c5c5", borderRadius: 10, background: "#fff5f5", color: "#a63c3c", fontSize: 12 }}>{error}</div>}
          <div className="row g-3">
            <div className="col-md-6"><label style={theme.label} htmlFor="name">Full name</label><input id="name" name="name" style={theme.input} defaultValue={user.name} maxLength={120} required /></div>
            <div className="col-md-6"><label style={theme.label} htmlFor="email">Email</label><input id="email" name="email" type="email" style={theme.input} defaultValue={user.email} maxLength={160} required /></div>
            <div className="col-md-4">
              <label style={theme.label} htmlFor="role">Role</label>
              <select id="role" name="role" style={theme.input} defaultValue={user.role}>
                {currentUser?.role === "superadmin" && <option value="superadmin">Superadmin</option>}
                {currentUser?.role === "superadmin" && <option value="manager">Manager</option>}
                <option value="staff">Staff</option>
              </select>
            </div>
            <div className="col-md-4"><label style={theme.label} htmlFor="status">Status</label><select id="status" name="status" style={theme.input} defaultValue={user.status || "active"}><option value="active">Active</option><option value="inactive">Inactive</option></select></div>
            <div className="col-md-4"><label style={theme.label} htmlFor="password">New password</label><input id="password" name="password" type="password" style={theme.input} minLength={6} placeholder="Leave blank to keep" /></div>
            {user.role === "staff" && (
              <div className="col-md-4">
                <label style={theme.label} htmlFor="discount-limit">Discount limit (%)</label>
                <input id="discount-limit" type="number" min="0" max="100" step="0.1" style={theme.input} value={discountLimit} onChange={(event) => setDiscountLimit(event.target.value)} />
              </div>
            )}
            {user.role === "manager" && currentUser?.role === "superadmin" && (
              <div className="col-12">
                <label style={theme.label}>Manager permissions</label>
                <div className="row g-2">
                  {[
                    ["staffDiscount", "Set staff discount limits"],
                    ["monitorSales", "Monitor staff sales"],
                    ["approveReturns", "Approve or reject sales returns"],
                    ["approveStockAdjustments", "Approve stock adjustments"],
                    ["verifyShifts", "Verify staff shift closing"],
                    ["managePurchases", "Manage purchase invoices"],
                    ["manageCustomerCredit", "Manage customer credit limits"],
                  ].map(([key, label]) => (
                    <div className="col-md-6" key={key}>
                      <div className="form-check">
                        <input
                          id={`permission-${key}`}
                          type="checkbox"
                          className="form-check-input"
                          checked={permissions[key] !== false}
                          onChange={(event) => setPermissions((current) => ({ ...current, [key]: event.target.checked }))}
                        />
                        <label className="form-check-label" htmlFor={`permission-${key}`}>{label}</label>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
        <div style={theme.footer}><Link to={`/users/${id}`} style={theme.outlineBtn}>Cancel</Link><button type="submit" style={{ ...theme.primaryBtn, opacity: saving ? 0.75 : 1 }} disabled={saving}><Save size={16} /> {saving ? "Saving..." : "Save changes"}</button></div>
      </form>
    </section>
  );
}

export default EditUser;


