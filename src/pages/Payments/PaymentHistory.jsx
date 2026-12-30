import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, History } from "lucide-react";
import DataTable from "../../components/Tables/DataTable";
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
  toolbar: {
    padding: "14px 16px",
    marginBottom: 14,
    border: "1px solid #e5ecef",
    borderRadius: 12,
    background: "#fff",
    boxShadow: "0 4px 16px rgba(35, 67, 82, 0.04)",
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
  refLink: {
    color: "#176b73",
    fontWeight: 700,
    textDecoration: "none",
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

const METHOD_PILL = {
  cash: ["#e8f7ee", "#1f6e43"],
  card: ["#edf5ff", "#2776b8"],
  transfer: ["#edf5f5", "#176b73"],
  mobile: ["#f2f1ff", "#5c54b8"],
  credit: ["#fff3dd", "#9a600e"],
};

function PaymentHistory() {
  const [sales, setSales] = useState([]);
  const [method, setMethod] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api.get("/sales")
      .then(({ data }) => active && setSales(data.sales || []))
      .catch((requestError) => active && setError(
        requestError.response?.data?.message || "Unable to load payment history."
      ))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);

  const filtered = sales.filter((sale) => {
    const matchesMethod = !method || sale.paymentMethod === method;
    const matchesStatus = !status || sale.status === status;
    return matchesMethod && matchesStatus;
  });

  const filteredTotal = filtered.reduce((sum, sale) => sum + Number(sale.total || 0), 0);

  const columns = [
    {
      key: "invoiceNumber",
      title: "Invoice",
      render: (_, sale) => (
        <Link to={`/pos/invoice/${sale._id}`} style={theme.refLink}>
          {sale.invoiceNumber}
        </Link>
      ),
    },
    {
      key: "createdAt",
      title: "Date",
      render: (value) => (value ? new Date(value).toLocaleString() : "—"),
    },
    {
      key: "paymentMethod",
      title: "Payment method",
      render: (value) => {
        const key = String(value || "cash").toLowerCase();
        const [bg, color] = METHOD_PILL[key] || ["#edf5f5", "#176b73"];
        const label = String(value || "cash").charAt(0).toUpperCase() + String(value || "cash").slice(1);
        return <span style={theme.pill(bg, color)}>{label}</span>;
      },
    },
    { key: "cashier", title: "Cashier", render: (value) => value?.name || "—" },
    {
      key: "total",
      title: "Amount",
      align: "right",
      render: (value) => <strong style={{ color: "#17364b" }}>{formatCurrency(value)}</strong>,
    },
    {
      key: "status",
      title: "Status",
      render: (value) => {
        const isReturned = value === "returned";
        return (
          <span style={theme.pill(isReturned ? "#fff3dd" : "#e8f7ee", isReturned ? "#9a600e" : "#1f6e43")}>
            {isReturned ? "Returned" : "Completed"}
          </span>
        );
      },
    },
  ];

  return (
    <section className="container-fluid" style={theme.page}>
      <Link to="/payments" style={theme.backLink}>
        <ArrowLeft size={15} aria-hidden="true" /> Back to payments
      </Link>

      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-3">
        <div className="d-flex align-items-center gap-3" style={{ minWidth: 0 }}>
          <span style={theme.iconBadge} aria-hidden="true">
            <History size={20} />
          </span>
          <div>
            <span style={theme.eyebrow}>Transaction Log</span>
            <h1 style={theme.heading}>Payment history</h1>
            <p style={theme.subtitle}>Filter payments by method and status.</p>
          </div>
        </div>
        <div style={{ padding: "10px 16px", borderRadius: 10, background: "#edf5f5", border: "1px solid #d7e8e8", textAlign: "right" }}>
          <span style={{ display: "block", color: "#718692", fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em" }}>
            Filtered Total ({filtered.length})
          </span>
          <strong style={{ color: "#176b73", fontSize: 18, fontWeight: 800 }}>
            {formatCurrency(filteredTotal)}
          </strong>
        </div>
      </div>

      <div style={theme.toolbar}>
        <div className="row g-3 align-items-end">
          <div className="col-sm-6 col-md-4">
            <label className="form-label" style={theme.label} htmlFor="payment-method-filter">Payment method</label>
            <select
              id="payment-method-filter"
              className="form-select"
              style={theme.input}
              aria-label="Payment method"
              value={method}
              onChange={(event) => setMethod(event.target.value)}
            >
              <option value="">All methods</option>
              <option value="cash">Cash</option>
              <option value="card">Card</option>
              <option value="transfer">Transfer</option>
            </select>
          </div>
          <div className="col-sm-6 col-md-4">
            <label className="form-label" style={theme.label} htmlFor="payment-status-filter">Status</label>
            <select
              id="payment-status-filter"
              className="form-select"
              style={theme.input}
              aria-label="Payment status"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              <option value="">All statuses</option>
              <option value="completed">Completed</option>
              <option value="returned">Returned</option>
            </select>
          </div>
          {(method || status) && (
            <div className="col-auto">
              <button
                type="button"
                className="btn btn-outline-secondary"
                style={{ minHeight: 38, borderRadius: 8, fontSize: 12, fontWeight: 600 }}
                onClick={() => {
                  setMethod("");
                  setStatus("");
                }}
              >
                Clear filters
              </button>
            </div>
          )}
        </div>
      </div>

      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      <DataTable columns={columns} data={filtered} rowKey="_id" loading={loading} emptyText="No payment records match these filters." />
    </section>
  );
}

export default PaymentHistory;
