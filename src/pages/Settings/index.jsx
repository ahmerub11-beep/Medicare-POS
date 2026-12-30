import { Link, Navigate, NavLink, Route, Routes } from "react-router-dom";
import { Archive, Building2, ChevronRight, ReceiptText, Settings2, UserRound, WalletCards } from "lucide-react";
import MainLayout from "../../components/Layout/MainLayout";
import PharmacySettings from "./PharmacySettings";
import ProfileSettings from "./ProfileSettings";
import ReceiptSettings from "./ReceiptSettings";
import TaxSettings from "./TaxSettings";
import BackupSettings from "./BackupSettings";
import useAuth from "../../context/useAuth";
import { normalizeRole } from "../../utils/roles";

const sections = [
  { path: "pharmacy", label: "Pharmacy", Icon: Building2, description: "Business details, contact information, and currency." },
  { path: "profile", label: "Profile", Icon: UserRound, description: "Display name and signed-in account details." },
  { path: "receipt", label: "Receipt", Icon: ReceiptText, description: "Receipt heading, footer, contact, and tax options." },
  { path: "tax", label: "Tax", Icon: WalletCards, description: "Tax name, rate, registration number, and enablement." },
  { path: "backup", label: "Backup", Icon: Archive, description: "Export or restore locally saved settings." },
];

const theme = {
  page: { minHeight: "calc(100vh - 56px)", padding: "18px 20px 28px", background: "#f4f7f9" },
  iconBadge: { width: 44, height: 44, flex: "0 0 44px", display: "grid", placeItems: "center", borderRadius: 12, color: "#fff", background: "linear-gradient(135deg, #176b73, #268d92)", boxShadow: "0 8px 18px rgba(23, 107, 115, 0.18)" },
  eyebrow: { display: "block", color: "#718692", fontSize: 10, fontWeight: 800, letterSpacing: "0.11em", textTransform: "uppercase" },
  heading: { margin: "2px 0 0", color: "#17364b", fontSize: 22, fontWeight: 800, letterSpacing: "-0.02em", lineHeight: 1.2 },
  subtitle: { margin: "2px 0 0", color: "#718692", fontSize: 12 },
  tabs: { display: "flex", flexWrap: "wrap", gap: 6, padding: "8px", marginBottom: 14, border: "1px solid #e5ecef", borderRadius: 12, background: "#fff", boxShadow: "0 4px 16px rgba(35, 67, 82, 0.04)" },
  tab: (active) => ({ display: "inline-flex", alignItems: "center", minHeight: 34, padding: "0 13px", borderRadius: 8, background: active ? "#176b73" : "transparent", color: active ? "#fff" : "#718692", fontSize: 12, fontWeight: 700, textDecoration: "none" }),
  card: { display: "flex", alignItems: "center", gap: 14, minHeight: 112, padding: "16px", border: "1px solid #e5ecef", borderRadius: 12, background: "#fff", boxShadow: "0 6px 20px rgba(35, 67, 82, 0.05)", color: "#17364b", textDecoration: "none" },
  cardIcon: { width: 42, height: 42, flex: "0 0 42px", display: "grid", placeItems: "center", borderRadius: 10, background: "#edf5f5", color: "#176b73" },
};

function SettingsHome({ sections: availableSections }) {
  return (
    <div className="row g-3" style={{ alignItems: "stretch" }}>
      {availableSections.map(({ path, label, Icon, description }) => (
        <div className="col-md-6 col-xl-4" key={path}>
          <Link
            to={`/settings/${path}`}
            style={theme.card}
          >
            <span style={theme.cardIcon}><Icon size={20} /></span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <h2 style={{ color: "#17364b", fontSize: 14, fontWeight: 800, margin: "0 0 5px" }}>{label} settings</h2>
              <p style={{ color: "#718692", fontSize: 12, margin: 0 }}>{description}</p>
            </div>
            <ChevronRight size={18} color="#718692" />
          </Link>
        </div>
      ))}
    </div>
  );
}

function Settings() {
  const { user } = useAuth();
  const role = normalizeRole(user?.role);
  const visibleSections = role === "manager"
    ? sections.filter(({ path }) => ["pharmacy", "profile", "receipt"].includes(path))
    : sections;

  const allowed = (path) => role === "superadmin"
    || (role === "manager" && ["pharmacy", "profile", "receipt"].includes(path));

  return (
    <MainLayout>
      <section className="container-fluid" style={theme.page}>
        <div className="d-flex align-items-center gap-3 mb-3">
          <span style={theme.iconBadge}><Settings2 size={20} /></span>
          <div><span style={theme.eyebrow}>Configuration</span><h1 style={theme.heading}>Settings</h1><p style={theme.subtitle}>Manage pharmacy preferences and local configuration.</p></div>
        </div>
        <nav
          style={theme.tabs}
          aria-label="Settings sections"
          style={{ borderBottom: "1px solid #e6ebef", gap: 4 }}
        >
          <NavLink to="/settings" end style={({ isActive }) => theme.tab(isActive)}>Overview</NavLink>
          {visibleSections.map(({ path, label }) => (
            <NavLink key={path} to={`/settings/${path}`} style={({ isActive }) => theme.tab(isActive)}>
              {label}
            </NavLink>
          ))}
        </nav>
        <Routes>
          <Route index element={<SettingsHome sections={visibleSections} />} />
          <Route path="pharmacy" element={allowed("pharmacy") ? <PharmacySettings /> : <Navigate to="/errors/unauthorized" replace />} />
          <Route path="profile" element={allowed("profile") ? <ProfileSettings /> : <Navigate to="/errors/unauthorized" replace />} />
          <Route path="receipt" element={allowed("receipt") ? <ReceiptSettings /> : <Navigate to="/errors/unauthorized" replace />} />
          <Route path="tax" element={allowed("tax") ? <TaxSettings /> : <Navigate to="/errors/unauthorized" replace />} />
          <Route path="backup" element={allowed("backup") ? <BackupSettings /> : <Navigate to="/errors/unauthorized" replace />} />
          <Route path="*" element={<Navigate to="/settings" replace />} />
        </Routes>
      </section>
    </MainLayout>
  );
}

export default Settings;

