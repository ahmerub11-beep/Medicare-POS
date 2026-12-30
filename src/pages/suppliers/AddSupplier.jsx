import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Truck } from "lucide-react";
import api from "../../services/api";
import SupplierForm from "./SupplierForm";

const theme = {
  page: {
    minHeight: "calc(100vh - 56px)",
    padding: "18px 20px 28px",
    background: "#f4f7f9",
  },
  backLink: {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    marginBottom: 12,
    color: "#176b73",
    fontSize: 12,
    fontWeight: 700,
    textDecoration: "none",
  },
  iconBadge: {
    width: 44,
    height: 44,
    flex: "0 0 44px",
    display: "grid",
    placeItems: "center",
    borderRadius: 12,
    color: "#fff",
    background: "linear-gradient(135deg, #176b73, #268d92)",
    boxShadow: "0 8px 18px rgba(23, 107, 115, 0.18)",
  },
  eyebrow: {
    display: "block",
    color: "#718692",
    fontSize: 10,
    fontWeight: 800,
    letterSpacing: "0.11em",
    textTransform: "uppercase",
  },
  heading: {
    margin: "2px 0 0",
    color: "#17364b",
    fontSize: 22,
    fontWeight: 800,
    letterSpacing: "-0.02em",
    lineHeight: 1.2,
  },
  subtitle: {
    margin: "2px 0 0",
    color: "#718692",
    fontSize: 12,
  },
};

function AddSupplier() {
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (supplier) => {
    setSaving(true);
    setError("");
    try {
      await api.post("/suppliers", supplier);
      navigate("/suppliers");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to add supplier.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="container-fluid" style={theme.page}>
      <Link to="/suppliers" style={theme.backLink}>
        <ArrowLeft size={15} aria-hidden="true" /> Back to suppliers
      </Link>
      <div className="d-flex align-items-center gap-3 mb-3">
        <span style={theme.iconBadge} aria-hidden="true">
          <Truck size={20} />
        </span>
        <div>
          <span style={theme.eyebrow}>New Vendor</span>
          <h1 style={theme.heading}>Add supplier</h1>
          <p style={theme.subtitle}>Register a new supplier for purchase orders.</p>
        </div>
      </div>
      <SupplierForm submitLabel="Create supplier" onSubmit={handleSubmit} saving={saving} error={error} />
    </section>
  );
}

export default AddSupplier;
