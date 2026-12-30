import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Plus, ReceiptText } from "lucide-react";
import DataTable from "../../components/Tables/DataTable";
import Loader from "../../components/common/Loader";
import api from "../../services/api";
import { formatCurrency } from "../../utils/formatCurrency";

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
  balanceBox: {
    padding: "10px 16px",
    borderRadius: 10,
    background: "#edf5f5",
    border: "1px solid #d7e8e8",
    textAlign: "right",
  },
  panel: {
    border: "1px solid #e5ecef",
    borderRadius: 12,
    background: "#fff",
    boxShadow: "0 8px 24px rgba(35, 67, 82, 0.06)",
    overflow: "hidden",
    marginBottom: 16,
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
    padding: "14px 20px",
    borderTop: "1px solid #e5ecef",
    background: "#f2f7f7",
  },
  primaryBtn: {
    minHeight: 38,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    padding: "0 16px",
    border: 0,
    borderRadius: 8,
    background: "#176b73",
    color: "#fff",
    fontSize: 13,
    fontWeight: 700,
  },
  pill: (bg, color) => ({
    display: "inline-flex",
    alignItems: "center",
    minHeight: 24,
    padding: "2px 10px",
    borderRadius: 999,
    fontSize: 11,
    fontWeight: 700,
    whiteSpace: "nowrap",
    background: bg,
    color,
  }),
};

const TYPE_PILL = {
  payment: ["#e8f7ee", "#1f6e43"],
  sale: ["#edf5ff", "#2776b8"],
  credit: ["#fff3dd", "#9a600e"],
  adjustment: ["#edf5f5", "#176b73"],
};

function CustomerLedger() {
  const { id } = useParams();
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [entry, setEntry] = useState({ type: "payment", reference: "", description: "", debit: "", credit: "" });

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get(`/customers/${id}`);
      setCustomer(data.customer);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to load customer ledger.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [id]);

  const addEntry = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const { data } = await api.post(`/customers/${id}/ledger`, {
        ...entry,
        debit: entry.debit === "" ? 0 : Number(entry.debit),
        credit: entry.credit === "" ? 0 : Number(entry.credit),
      });
      setCustomer(data.customer);
      setEntry({ type: "payment", reference: "", description: "", debit: "", credit: "" });
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to add ledger entry.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <section className="container-fluid" style={theme.page}>
        <div style={{ ...theme.panel, padding: 20 }}><Loader label="Loading ledger..." /></div>
      </section>
    );
  }

  if (!customer) {
    return (
      <section className="container-fluid" style={theme.page}>
        <div style={{ ...theme.panel, padding: "40px 20px", textAlign: "center" }}>
          <div className="alert alert-danger d-inline-block mb-0">{error || "Customer not found."}</div>
        </div>
      </section>
    );
  }

  const ledger = [...(customer.ledger || [])].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  let runningBalance = 0;
  const rows = [...ledger].reverse().map((item) => {
    runningBalance += Number(item.debit || 0) - Number(item.credit || 0);
    return { ...item, runningBalance };
  }).reverse();
  const balance = (customer.ledger || []).reduce((sum, item) => sum + Number(item.debit || 0) - Number(item.credit || 0), 0);

  const columns = [
    { key: "createdAt", title: "Date", render: (value) => (value ? new Date(value).toLocaleString() : "—") },
    {
      key: "type",
      title: "Type",
      render: (value) => {
        const key = String(value || "").toLowerCase();
        const [bg, color] = TYPE_PILL[key] || ["#edf5f5", "#176b73"];
        return (
          <span style={theme.pill(bg, color)}>
            {String(value).charAt(0).toUpperCase() + String(value).slice(1)}
          </span>
        );
      },
    },
    { key: "reference", title: "Reference", render: (value) => value || "—" },
    { key: "description", title: "Description", render: (value) => value || "—" },
    { key: "debit", title: "Debit", align: "right", render: (value) => formatCurrency(value || 0) },
    { key: "credit", title: "Credit", align: "right", render: (value) => formatCurrency(value || 0) },
    {
      key: "runningBalance",
      title: "Balance",
      align: "right",
      render: (value) => (
        <strong style={{ color: Number(value) > 0 ? "#9a600e" : "#1f6e43" }}>
          {formatCurrency(value || 0)}
        </strong>
      ),
    },
  ];

  return (
    <section className="container-fluid" style={theme.page}>
      <Link to={`/customers/${id}`} style={theme.backLink}>
        <ArrowLeft size={15} aria-hidden="true" /> Back to customer
      </Link>

      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-3">
        <div className="d-flex align-items-center gap-3" style={{ minWidth: 0 }}>
          <span style={theme.iconBadge} aria-hidden="true">
            <ReceiptText size={20} />
          </span>
          <div>
            <span style={theme.eyebrow}>Account Ledger</span>
            <h1 style={theme.heading}>{customer.name}</h1>
            <p style={theme.subtitle}>Account transactions and running balance.</p>
          </div>
        </div>
        <div style={theme.balanceBox}>
          <span style={{ display: "block", color: "#718692", fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em" }}>
            Current Balance
          </span>
          <strong style={{ color: balance > 0 ? "#9a600e" : "#176b73", fontSize: 18, fontWeight: 800 }}>
            {formatCurrency(balance)}
          </strong>
        </div>
      </div>

      {error && <div className="alert alert-danger" role="alert">{error}</div>}

      <form style={theme.panel} onSubmit={addEntry}>
        <div style={{ padding: "18px 20px" }}>
          <h2 style={theme.sectionHeading}>Add ledger entry</h2>
          <div className="row g-3">
            <div className="col-sm-6 col-md-3">
              <label className="form-label" style={theme.label} htmlFor="ledger-type">Type</label>
              <select
                id="ledger-type"
                className="form-select"
                style={theme.input}
                value={entry.type}
                onChange={(event) => setEntry((current) => ({ ...current, type: event.target.value }))}
              >
                <option value="payment">Payment</option>
                <option value="sale">Sale</option>
                <option value="credit">Credit</option>
                <option value="adjustment">Adjustment</option>
              </select>
            </div>
            <div className="col-sm-6 col-md-3">
              <label className="form-label" style={theme.label} htmlFor="ledger-reference">Reference</label>
              <input
                id="ledger-reference"
                className="form-control"
                style={theme.input}
                value={entry.reference}
                placeholder="e.g. PAY-001"
                onChange={(event) => setEntry((current) => ({ ...current, reference: event.target.value }))}
              />
            </div>
            <div className="col-sm-6 col-md-3">
              <label className="form-label" style={theme.label} htmlFor="ledger-debit">Debit</label>
              <input
                id="ledger-debit"
                type="number"
                min="0"
                step="0.01"
                className="form-control"
                style={theme.input}
                value={entry.debit}
                onChange={(event) => setEntry((current) => ({ ...current, debit: event.target.value }))}
              />
            </div>
            <div className="col-sm-6 col-md-3">
              <label className="form-label" style={theme.label} htmlFor="ledger-credit">Credit</label>
              <input
                id="ledger-credit"
                type="number"
                min="0"
                step="0.01"
                className="form-control"
                style={theme.input}
                value={entry.credit}
                onChange={(event) => setEntry((current) => ({ ...current, credit: event.target.value }))}
              />
            </div>
            <div className="col-12">
              <label className="form-label" style={theme.label} htmlFor="ledger-description">Description</label>
              <input
                id="ledger-description"
                className="form-control"
                style={theme.input}
                value={entry.description}
                placeholder="Notes about this transaction..."
                onChange={(event) => setEntry((current) => ({ ...current, description: event.target.value }))}
              />
            </div>
          </div>
        </div>
        <div style={theme.footer}>
          <button type="submit" style={{ ...theme.primaryBtn, opacity: saving ? 0.75 : 1 }} disabled={saving}>
            <Plus size={16} aria-hidden="true" /> {saving ? "Adding..." : "Add entry"}
          </button>
        </div>
      </form>

      <DataTable columns={columns} data={rows} rowKey="_id" loading={false} emptyText="No ledger entries yet." />
    </section>
  );
}

export default CustomerLedger;
