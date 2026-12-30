import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Eye, Plus, Search, ShieldCheck, UserCheck, Users, UserX } from "lucide-react";
import DataTable from "../../components/Tables/DataTable";
import api from "../../services/api";

const theme = {
  page: { minHeight: "calc(100vh - 56px)", padding: "18px 20px 28px", background: "#f4f7f9" },
  iconBadge: { width: 44, height: 44, flex: "0 0 44px", display: "grid", placeItems: "center", borderRadius: 12, color: "#fff", background: "linear-gradient(135deg, #176b73, #268d92)", boxShadow: "0 8px 18px rgba(23, 107, 115, 0.18)" },
  eyebrow: { display: "block", color: "#718692", fontSize: 10, fontWeight: 800, letterSpacing: "0.11em", textTransform: "uppercase" },
  heading: { margin: "2px 0 0", color: "#17364b", fontSize: 22, fontWeight: 800, letterSpacing: "-0.02em", lineHeight: 1.2 },
  subtitle: { margin: "2px 0 0", color: "#718692", fontSize: 12 },
  primaryBtn: { minHeight: 40, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 7, padding: "0 16px", border: 0, borderRadius: 8, background: "#176b73", color: "#fff", fontSize: 13, fontWeight: 700, textDecoration: "none" },
  statCard: { display: "flex", alignItems: "center", gap: 12, minHeight: 78, padding: "14px 16px", border: "1px solid #e5ecef", borderRadius: 12, background: "#fff", boxShadow: "0 6px 20px rgba(35, 67, 82, 0.05)" },
  statIcon: (bg, color) => ({ width: 40, height: 40, flex: "0 0 40px", display: "grid", placeItems: "center", borderRadius: 10, background: bg, color }),
  toolbar: { padding: "12px 14px", marginBottom: 14, border: "1px solid #e5ecef", borderRadius: 12, background: "#fff", boxShadow: "0 4px 16px rgba(35, 67, 82, 0.04)" },
  searchInput: { width: "100%", height: 38, padding: "6px 12px 6px 36px", border: "1px solid #dfe7ea", borderRadius: 8, background: "#fbfdfe", color: "#26384a", fontSize: 12, outline: "none" },
  badge: (bg, color) => ({ display: "inline-flex", padding: "4px 8px", borderRadius: 999, background: bg, color, fontSize: 10, fontWeight: 700, textTransform: "capitalize" }),
  viewBtn: { width: 34, height: 34, display: "inline-grid", placeItems: "center", border: "1px solid #dfe7ea", borderRadius: 8, background: "#fff", color: "#176b73", textDecoration: "none" },
};

function UserList() {
  const [users, setUsers] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async (search = "") => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/auth/users", { params: search ? { search } : {} });
      setUsers(data.users || []);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to load users.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    api.get("/auth/users")
      .then(({ data }) => {
        if (active) setUsers(data.users || []);
      })
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.message || "Unable to load users.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const columns = [
    { key: "name", title: "Name", render: (_, user) => <Link to={`/users/${user._id}`} style={{ color: "#17364b", fontWeight: 700, textDecoration: "none" }}>{user.name}</Link> },
    { key: "email", title: "Email" },
    { key: "role", title: "Role", render: (value) => <span style={theme.badge("#edf5ff", "#2776b8")}>{value ? value.charAt(0).toUpperCase() + value.slice(1) : "N/A"}</span> },
    { key: "status", title: "Status", render: (value) => <span style={theme.badge(value === "inactive" ? "#f1f3f4" : "#edf8f1", value === "inactive" ? "#718692" : "#2f8a57")}>{value || "active"}</span> },
    { key: "actions", title: "Actions", render: (_, user) => <Link to={`/users/${user._id}`} style={theme.viewBtn} aria-label={`View ${user.name}`}><Eye size={15} /></Link> },
  ];

  const handleSearch = (event) => {
    event.preventDefault();
    load(query.trim());
  };

  return (
    <section className="container-fluid" style={theme.page}>
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-3">
        <div className="d-flex align-items-center gap-3" style={{ minWidth: 0 }}>
          <span style={theme.iconBadge} aria-hidden="true"><Users size={20} /></span>
          <div><span style={theme.eyebrow}>Accounts</span><h1 style={theme.heading}>Users</h1><p style={theme.subtitle}>Manage staff accounts and permissions.</p></div>
        </div>
        <Link to="/users/new" style={theme.primaryBtn}><Plus size={17} /> Add user</Link>
      </div>
      <div className="row g-3 mb-3">
        {[
          ["Total users", users.length, "#edf5f5", "#176b73", Users],
          ["Active", users.filter((user) => user.status !== "inactive").length, "#edf8f1", "#2f8a57", UserCheck],
          ["Inactive", users.filter((user) => user.status === "inactive").length, "#f1f3f4", "#718692", UserX],
          ["Managers", users.filter((user) => user.role === "manager").length, "#edf5ff", "#2776b8", ShieldCheck],
        ].map(([label, value, bg, color, Icon]) => (
          <div className="col-12 col-sm-6 col-xl-3" key={label}>
            <article style={theme.statCard}><span style={theme.statIcon(bg, color)}><Icon size={19} /></span><div><span style={{ display: "block", color: "#718692", fontSize: 11, fontWeight: 600 }}>{label}</span><strong style={{ display: "block", marginTop: 2, color: "#17364b", fontSize: 18, fontWeight: 800 }}>{value.toLocaleString()}</strong></div></article>
          </div>
        ))}
      </div>
      <form style={{ ...theme.toolbar, display: "flex", alignItems: "center", gap: 8 }} onSubmit={handleSearch}>
        <div style={{ position: "relative", maxWidth: 440, flex: "1 1 320px" }}>
          <Search size={16} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#718692", pointerEvents: "none" }} />
          <input style={theme.searchInput} aria-label="Search users" placeholder="Search name, email, or role" value={query} onChange={(event) => setQuery(event.target.value)} />
        </div>
        <button type="submit" style={{ ...theme.primaryBtn, minHeight: 38, padding: "0 14px" }}><Search size={15} /> Search</button>
      </form>
      {error && <div role="alert" style={{ padding: "12px 14px", marginBottom: 14, border: "1px solid #f3c5c5", borderRadius: 10, background: "#fff5f5", color: "#a63c3c", fontSize: 12 }}>{error}</div>}
      <DataTable columns={columns} data={users} rowKey="_id" loading={loading} emptyText="No users found." />
    </section>
  );
}

export default UserList;

