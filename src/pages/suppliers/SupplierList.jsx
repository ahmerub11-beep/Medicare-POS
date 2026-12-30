import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Mail,
  Pencil,
  Phone,
  Plus,
  Search,
  Trash2,
  Truck,
  UserRound,
} from "lucide-react";
import DataTable from "../../components/Tables/DataTable";
import ConfirmDialog from "../../components/common/ConfirmDialog";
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
    padding: "14px 16px",
    border: "1px solid #e5ecef",
    borderRadius: 12,
    background: "#fff",
    boxShadow: "0 6px 20px rgba(35, 67, 82, 0.05)",
    height: "100%",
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
  toolbar: {
    padding: "12px 14px",
    marginBottom: 14,
    border: "1px solid #e5ecef",
    borderRadius: 12,
    background: "#fff",
    boxShadow: "0 4px 16px rgba(35, 67, 82, 0.04)",
  },
  searchInput: {
    width: "100%",
    height: 38,
    padding: "6px 12px 6px 36px",
    border: "1px solid #dfe7ea",
    borderRadius: 8,
    background: "#fbfdfe",
    color: "#26384a",
    fontSize: 12,
    outline: "none",
  },
  refLink: {
    color: "#176b73",
    fontWeight: 700,
    textDecoration: "none",
  },
};

function SupplierList() {
  const [suppliers, setSuppliers] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [supplierToDelete, setSupplierToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadSuppliers = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/suppliers");
      setSuppliers(data.suppliers || []);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to load suppliers.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadSuppliers(); }, []);

  const handleDelete = async () => {
    if (!supplierToDelete) return;
    setDeleting(true);
    try {
      await api.delete(`/suppliers/${supplierToDelete._id}`);
      setSuppliers((items) => items.filter((item) => item._id !== supplierToDelete._id));
      setSupplierToDelete(null);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to delete supplier.");
    } finally {
      setDeleting(false);
    }
  };

  const stats = useMemo(() => {
    const total = suppliers.length;
    const withContact = suppliers.filter((item) => item.contactPerson?.trim()).length;
    const withPhone = suppliers.filter((item) => item.phone?.trim()).length;
    const withEmail = suppliers.filter((item) => item.email?.trim()).length;
    return { total, withContact, withPhone, withEmail };
  }, [suppliers]);

  const filteredSuppliers = useMemo(() => {
    const search = query.trim().toLowerCase();
    if (!search) return suppliers;
    return suppliers.filter((supplier) =>
      String(supplier.name || "").toLowerCase().includes(search)
      || String(supplier.contactPerson || "").toLowerCase().includes(search)
      || String(supplier.phone || "").toLowerCase().includes(search)
      || String(supplier.email || "").toLowerCase().includes(search)
    );
  }, [suppliers, query]);

  const columns = [
    {
      key: "name",
      title: "Supplier",
      render: (_, supplier) => (
        <Link to={`/suppliers/${supplier._id}/edit`} style={theme.refLink}>
          {supplier.name}
        </Link>
      ),
    },
    { key: "contactPerson", title: "Contact", render: (value) => value || "—" },
    { key: "phone", title: "Phone", render: (value) => value || "—" },
    { key: "email", title: "Email", render: (value) => value || "—" },
    {
      key: "actions",
      title: "Actions",
      align: "right",
      render: (_, supplier) => (
        <div className="d-inline-flex align-items-center gap-2">
          <Link
            to={`/suppliers/${supplier._id}/edit`}
            className="btn btn-sm"
            style={{
              border: "1px solid #268f94",
              background: "#fff",
              color: "#176b73",
            }}
            aria-label={`Edit ${supplier.name}`}
            title="Edit supplier"
          >
            <Pencil size={15} aria-hidden="true" />
          </Link>
          <button
            type="button"
            className="btn btn-sm btn-outline-danger"
            onClick={() => setSupplierToDelete(supplier)}
            aria-label={`Delete ${supplier.name}`}
            title="Delete supplier"
          >
            <Trash2 size={15} aria-hidden="true" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <section className="container-fluid" style={theme.page}>
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-3">
        <div className="d-flex align-items-center gap-3" style={{ minWidth: 0 }}>
          <span style={theme.iconBadge} aria-hidden="true">
            <Truck size={20} />
          </span>
          <div>
            <span style={theme.eyebrow}>Vendors</span>
            <h1 style={theme.heading}>Suppliers</h1>
            <p style={theme.subtitle}>Manage pharmacy vendors and contact details.</p>
          </div>
        </div>
        <Link to="/suppliers/new" style={theme.primaryBtn}>
          <Plus size={17} aria-hidden="true" /> Add supplier
        </Link>
      </div>

      <div className="row g-3 mb-3">
        <div className="col-12 col-sm-6 col-xl-3">
          <article style={theme.statCard}>
            <span style={theme.statIcon("#edf5f5", "#176b73")} aria-hidden="true">
              <Truck size={19} />
            </span>
            <div>
              <span style={{ display: "block", color: "#718692", fontSize: 11, fontWeight: 600 }}>Total Suppliers</span>
              <strong style={{ display: "block", marginTop: 2, color: "#17364b", fontSize: 18, fontWeight: 800 }}>
                {stats.total.toLocaleString()}
              </strong>
            </div>
          </article>
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <article style={theme.statCard}>
            <span style={theme.statIcon("#edf5ff", "#2776b8")} aria-hidden="true">
              <UserRound size={19} />
            </span>
            <div>
              <span style={{ display: "block", color: "#718692", fontSize: 11, fontWeight: 600 }}>With Contact</span>
              <strong style={{ display: "block", marginTop: 2, color: "#17364b", fontSize: 18, fontWeight: 800 }}>
                {stats.withContact.toLocaleString()}
              </strong>
            </div>
          </article>
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <article style={theme.statCard}>
            <span style={theme.statIcon("#edf8f1", "#2f8a57")} aria-hidden="true">
              <Phone size={19} />
            </span>
            <div>
              <span style={{ display: "block", color: "#718692", fontSize: 11, fontWeight: 600 }}>With Phone</span>
              <strong style={{ display: "block", marginTop: 2, color: "#17364b", fontSize: 18, fontWeight: 800 }}>
                {stats.withPhone.toLocaleString()}
              </strong>
            </div>
          </article>
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <article style={theme.statCard}>
            <span style={theme.statIcon("#fff4e5", "#c97f1d")} aria-hidden="true">
              <Mail size={19} />
            </span>
            <div>
              <span style={{ display: "block", color: "#718692", fontSize: 11, fontWeight: 600 }}>With Email</span>
              <strong style={{ display: "block", marginTop: 2, color: "#17364b", fontSize: 18, fontWeight: 800 }}>
                {stats.withEmail.toLocaleString()}
              </strong>
            </div>
          </article>
        </div>
      </div>

      <div style={theme.toolbar}>
        <div style={{ position: "relative", maxWidth: 420, minWidth: 0 }}>
          <Search
            size={16}
            aria-hidden="true"
            style={{
              position: "absolute",
              left: 12,
              top: "50%",
              transform: "translateY(-50%)",
              color: "#718692",
              pointerEvents: "none",
            }}
          />
          <input
            type="search"
            style={theme.searchInput}
            aria-label="Search suppliers"
            placeholder="Search name, contact, phone, or email..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
      </div>

      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      <DataTable
        columns={columns}
        data={filteredSuppliers}
        rowKey="_id"
        loading={loading}
        emptyText={query ? "No matching suppliers found." : "No suppliers found."}
      />
      <ConfirmDialog
        open={Boolean(supplierToDelete)}
        title="Delete supplier"
        message={supplierToDelete ? `Delete ${supplierToDelete.name}?` : ""}
        confirmLabel="Delete supplier"
        onConfirm={handleDelete}
        onCancel={() => setSupplierToDelete(null)}
        loading={deleting}
      />
    </section>
  );
}

export default SupplierList;
