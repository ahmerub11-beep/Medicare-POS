import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FileText, FolderTree, Layers3, Plus } from "lucide-react";
import DataTable from "../../components/Tables/DataTable";
import api from "../../services/api";

const theme = {
  page: {
    minHeight: "calc(100vh - 56px)",
    padding: "18px 20px 28px",
    background: "#f4f7f9",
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
    textDecoration: "none",
  },
  statCard: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    minHeight: 78,
    padding: "14px 16px",
    border: "1px solid #e5ecef",
    borderRadius: 12,
    background: "#fff",
    boxShadow: "0 6px 20px rgba(35, 67, 82, 0.05)",
  },
  statIcon: (bg, color) => ({
    width: 40,
    height: 40,
    flex: "0 0 40px",
    display: "grid",
    placeItems: "center",
    borderRadius: 10,
    background: bg,
    color,
  }),
  statLabel: {
    display: "block",
    color: "#718692",
    fontSize: 11,
    fontWeight: 600,
  },
  statValue: {
    display: "block",
    marginTop: 2,
    color: "#17364b",
    fontSize: 18,
    fontWeight: 800,
  },
};

function CategoryList() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    api.get("/categories")
      .then((response) => {
        if (active) setCategories(response.data.categories);
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.response?.data?.message || "Unable to load categories.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const columns = [
    {
      key: "name",
      title: "Category",
      render: (value) => (
        <span style={{ display: "inline-flex", alignItems: "center", gap: 8, color: "#17364b", fontWeight: 700 }}>
          <span style={{ width: 28, height: 28, display: "grid", placeItems: "center", borderRadius: 8, background: "#edf5f5", color: "#176b73" }}>
            <FolderTree size={14} aria-hidden="true" />
          </span>
          {value}
        </span>
      ),
    },
    {
      key: "description",
      title: "Description",
      render: (value) => value || "No description",
    },
  ];

  return (
    <section className="container-fluid" style={theme.page}>
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-3">
        <div className="d-flex align-items-center gap-3" style={{ minWidth: 0 }}>
          <span style={theme.iconBadge} aria-hidden="true">
            <Layers3 size={20} />
          </span>
          <div>
            <span style={theme.eyebrow}>Catalog</span>
            <h1 style={theme.heading}>Categories</h1>
            <p style={theme.subtitle}>Group products into pharmacy categories such as OTC, Personal Care, or Surgical.</p>
          </div>
        </div>
        <Link to="/categories/new" style={theme.primaryBtn}>
          <Plus size={17} aria-hidden="true" /> Add category
        </Link>
      </div>

      <div className="row g-3 mb-3">
        <div className="col-12 col-sm-6 col-xl-4">
          <article style={theme.statCard}>
            <span style={theme.statIcon("#edf5f5", "#176b73")} aria-hidden="true">
              <Layers3 size={19} />
            </span>
            <div>
              <span style={theme.statLabel}>Total categories</span>
              <strong style={theme.statValue}>{categories.length.toLocaleString()}</strong>
            </div>
          </article>
        </div>
        <div className="col-12 col-sm-6 col-xl-4">
          <article style={theme.statCard}>
            <span style={theme.statIcon("#edf8f1", "#2f8a57")} aria-hidden="true">
              <FileText size={19} />
            </span>
            <div>
              <span style={theme.statLabel}>With description</span>
              <strong style={theme.statValue}>{categories.filter((category) => category.description?.trim()).length.toLocaleString()}</strong>
            </div>
          </article>
        </div>
        <div className="col-12 col-sm-6 col-xl-4">
          <article style={theme.statCard}>
            <span style={theme.statIcon("#edf5ff", "#2776b8")} aria-hidden="true">
              <FolderTree size={19} />
            </span>
            <div>
              <span style={theme.statLabel}>Without description</span>
              <strong style={theme.statValue}>{categories.filter((category) => !category.description?.trim()).length.toLocaleString()}</strong>
            </div>
          </article>
        </div>
      </div>

      {error && (
        <div role="alert" style={{ padding: "12px 14px", marginBottom: 14, border: "1px solid #f3c5c5", borderRadius: 10, background: "#fff5f5", color: "#a63c3c", fontSize: 12 }}>
          {error}
        </div>
      )}
      <DataTable
        columns={columns}
        data={categories}
        rowKey="_id"
        loading={loading}
        emptyText="No categories yet. Add one to organize your products."
      />
    </section>
  );
}

export default CategoryList;
