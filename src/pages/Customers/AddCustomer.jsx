import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, UserPlus } from "lucide-react";
import api from "../../services/api";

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
  panel: {
    border: "1px solid #e5ecef",
    borderRadius: 12,
    background: "#fff",
    boxShadow: "0 8px 24px rgba(35, 67, 82, 0.06)",
    overflow: "hidden",
  },
  sectionHeading: {
    marginBottom: 14,
    paddingBottom: 10,
    borderBottom: "1px solid #edf1f2",
    color: "#17364b",
    fontSize: 15,
    fontWeight: 800,
  },
  label: {
    color: "#344458",
    fontSize: 12,
    fontWeight: 700,
    marginBottom: 6,
  },
  input: {
    borderColor: "#dfe7ea",
    borderRadius: 8,
    backgroundColor: "#fbfdfe",
    color: "#26384a",
    fontSize: 13,
  },
  footer: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 10,
    padding: "16px 20px",
    borderTop: "1px solid #e5ecef",
    background: "#f2f7f7",
  },
  primaryBtn: {
    minHeight: 40,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    padding: "0 16px",
    border: 0,
    borderRadius: 8,
    background: "#176b73",
    color: "#fff",
    fontSize: 13,
    fontWeight: 700,
  },
};

function AddCustomer() {
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      const { data } = await api.post("/customers", {
        name: String(form.get("name") || "").trim(),
        phone: String(form.get("phone") || "").trim(),
        email: String(form.get("email") || "").trim(),
        address: String(form.get("address") || "").trim(),
        creditLimit: Number(form.get("creditLimit") || 0),
      });
      navigate(`/customers/${data.customer._id}`);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to add customer.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="container-fluid" style={theme.page}>
      <Link to="/customers" style={theme.backLink}>
        <ArrowLeft size={15} aria-hidden="true" /> Back to customers
      </Link>

      <div className="d-flex align-items-center gap-3 mb-3">
        <span style={theme.iconBadge} aria-hidden="true">
          <UserPlus size={20} />
        </span>
        <div>
          <span style={theme.eyebrow}>New Account</span>
          <h1 style={theme.heading}>Add customer</h1>
          <p style={theme.subtitle}>Create a customer profile with optional credit limit.</p>
        </div>
      </div>

      <form style={theme.panel} onSubmit={handleSubmit}>
        <div style={{ padding: "18px 20px" }}>
          {error && <div className="alert alert-danger" role="alert">{error}</div>}
          <h2 style={theme.sectionHeading}>Customer details</h2>
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label" style={theme.label} htmlFor="name">Customer name</label>
              <input id="name" name="name" className="form-control" style={theme.input} maxLength={120} placeholder="Full name" required />
            </div>
            <div className="col-md-6">
              <label className="form-label" style={theme.label} htmlFor="phone">Phone</label>
              <input id="phone" name="phone" className="form-control" style={theme.input} maxLength={40} placeholder="e.g. 0300-1234567" />
            </div>
            <div className="col-md-6">
              <label className="form-label" style={theme.label} htmlFor="email">Email</label>
              <input id="email" name="email" type="email" className="form-control" style={theme.input} maxLength={160} placeholder="customer@example.com" />
            </div>
            <div className="col-md-6">
              <label className="form-label" style={theme.label} htmlFor="creditLimit">Credit limit</label>
              <input id="creditLimit" name="creditLimit" type="number" min="0" step="0.01" className="form-control" style={theme.input} defaultValue="0" />
            </div>
            <div className="col-12">
              <label className="form-label" style={theme.label} htmlFor="address">Address</label>
              <textarea id="address" name="address" className="form-control" style={theme.input} rows={3} maxLength={500} placeholder="Street address, city..." />
            </div>
          </div>
        </div>
        <div style={theme.footer}>
          <Link to="/customers" className="btn btn-outline-secondary d-inline-flex align-items-center" style={{ minHeight: 40, borderRadius: 8 }}>
            Cancel
          </Link>
          <button type="submit" style={{ ...theme.primaryBtn, opacity: saving ? 0.75 : 1 }} disabled={saving}>
            {saving ? "Saving..." : "Create customer"}
          </button>
        </div>
      </form>
    </section>
  );
}

export default AddCustomer;
