import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Pencil } from "lucide-react";
import Loader from "../../components/common/Loader";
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
  panel: {
    border: "1px solid #e5ecef",
    borderRadius: 12,
    background: "#fff",
    boxShadow: "0 8px 24px rgba(35, 67, 82, 0.06)",
    padding: 20,
  },
  outlineBtn: {
    minHeight: 36,
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    padding: "0 14px",
    border: "1px solid #268f94",
    borderRadius: 8,
    background: "#fff",
    color: "#176b73",
    fontSize: 12,
    fontWeight: 700,
    textDecoration: "none",
  },
};

function EditSupplier() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [supplier, setSupplier] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api.get(`/suppliers/${id}`)
      .then(({ data }) => active && setSupplier(data.supplier))
      .catch((requestError) => active && setError(requestError.response?.data?.message || "Unable to load supplier."))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [id]);

  const handleSubmit = async (values) => {
    setSaving(true);
    setError("");
    try {
      await api.put(`/suppliers/${id}`, values);
      navigate("/suppliers");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to update supplier.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <section className="container-fluid" style={theme.page}>
        <div style={theme.panel}><Loader label="Loading supplier..." /></div>
      </section>
    );
  }

  if (!supplier) {
    return (
      <section className="container-fluid" style={theme.page}>
        <div style={{ ...theme.panel, padding: "40px 20px", textAlign: "center" }}>
          <div className="alert alert-danger d-inline-block mb-3">{error || "Supplier not found."}</div>
          <div>
            <Link to="/suppliers" style={theme.outlineBtn}>
              <ArrowLeft size={15} aria-hidden="true" /> Back to suppliers
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="container-fluid" style={theme.page}>
      <Link to="/suppliers" style={theme.backLink}>
        <ArrowLeft size={15} aria-hidden="true" /> Back to suppliers
      </Link>
      <div className="d-flex align-items-center gap-3 mb-3">
        <span style={theme.iconBadge} aria-hidden="true">
          <Pencil size={20} />
        </span>
        <div>
          <span style={theme.eyebrow}>Update Vendor</span>
          <h1 style={theme.heading}>Edit supplier</h1>
          <p style={theme.subtitle}>Update contact information for {supplier.name}.</p>
        </div>
      </div>
      <SupplierForm initialValues={supplier} submitLabel="Save changes" onSubmit={handleSubmit} saving={saving} error={error} />
    </section>
  );
}

export default EditSupplier;
