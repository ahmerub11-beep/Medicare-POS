import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Layers3, Save, Tag } from "lucide-react";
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
    marginBottom: 14,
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
    maxWidth: 760,
    border: "1px solid #e5ecef",
    borderRadius: 12,
    background: "#fff",
    boxShadow: "0 6px 20px rgba(35, 67, 82, 0.05)",
    overflow: "hidden",
  },
  panelHeader: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    padding: "14px 18px",
    borderBottom: "1px solid #edf0f2",
    background: "#fbfdfe",
  },
  sectionHeading: {
    margin: 0,
    color: "#17364b",
    fontSize: 14,
    fontWeight: 800,
  },
  label: {
    display: "block",
    marginBottom: 6,
    color: "#4f6070",
    fontSize: 12,
    fontWeight: 700,
  },
  input: {
    width: "100%",
    minHeight: 40,
    padding: "8px 12px",
    border: "1px solid #dfe7ea",
    borderRadius: 8,
    background: "#fbfdfe",
    color: "#26384a",
    fontSize: 12,
    outline: "none",
  },
  footer: {
    display: "flex",
    justifyContent: "flex-end",
    gap: 8,
    padding: "14px 18px",
    borderTop: "1px solid #edf0f2",
    background: "#fbfdfe",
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
  outlineBtn: {
    minHeight: 40,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "0 16px",
    border: "1px solid #dfe7ea",
    borderRadius: 8,
    background: "#fff",
    color: "#4f6070",
    fontSize: 13,
    fontWeight: 700,
    textDecoration: "none",
  },
};

function AddCategory() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      await api.post("/categories", { name, description });
      navigate("/categories");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to add category.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="container-fluid" style={theme.page}>
      <Link to="/categories" style={theme.backLink}>
        <ArrowLeft size={15} aria-hidden="true" /> Back to categories
      </Link>
      <div className="d-flex align-items-center gap-3 mb-3">
        <span style={theme.iconBadge} aria-hidden="true">
          <Layers3 size={20} />
        </span>
        <div>
          <span style={theme.eyebrow}>Catalog</span>
          <h1 style={theme.heading}>Add pharmacy category</h1>
          <p style={theme.subtitle}>Create a category to organize products in the pharmacy catalog.</p>
        </div>
      </div>

      <form style={theme.panel} onSubmit={handleSubmit}>
        <div style={theme.panelHeader}>
          <Tag size={17} color="#176b73" aria-hidden="true" />
          <h2 style={theme.sectionHeading}>Category details</h2>
        </div>
        <div style={{ padding: "18px" }}>
          {error && (
            <div role="alert" style={{ padding: "12px 14px", marginBottom: 14, border: "1px solid #f3c5c5", borderRadius: 10, background: "#fff5f5", color: "#a63c3c", fontSize: 12 }}>
              {error}
            </div>
          )}
          <div className="mb-3">
            <label htmlFor="category-name" style={theme.label}>Category name</label>
            <input
              id="category-name"
              style={theme.input}
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. OTC, Personal Care, Surgical"
              maxLength={80}
              required
            />
          </div>
          <div>
            <label htmlFor="category-description" style={theme.label}>
              Description <span style={{ color: "#718692", fontWeight: 500 }}>(optional)</span>
            </label>
            <textarea
              id="category-description"
              style={{ ...theme.input, minHeight: 92, resize: "vertical" }}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={3}
              maxLength={500}
              placeholder="What kind of products belong in this category?"
            />
          </div>
        </div>
        <div style={theme.footer}>
          <Link to="/categories" style={theme.outlineBtn}>Cancel</Link>
          <button type="submit" style={{ ...theme.primaryBtn, opacity: saving ? 0.75 : 1 }} disabled={saving}>
            <Save size={16} aria-hidden="true" />
            {saving ? "Saving..." : "Add category"}
          </button>
        </div>
      </form>
    </section>
  );
}

export default AddCategory;

