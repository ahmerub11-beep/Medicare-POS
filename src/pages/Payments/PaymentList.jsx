import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeftRight,
  Banknote,
  CreditCard,
  History,
  RotateCcw,
  Search,
  WalletCards,
} from "lucide-react";
import DataTable from "../../components/Tables/DataTable";
import api from "../../services/api";
import { formatCurrency } from "../../utils/formatCurrency";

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
  outlineBtn: {
    minHeight: 40,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    padding: "0 16px",
    border: "1px solid #268f94",
    borderRadius: 8,
    background: "#fff",
    color: "#176b73",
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
  filterPill: (active) => ({
    height: 34,
    padding: "0 12px",
    border: `1px solid ${active ? "#176b73" : "#dfe7ea"}`,
    borderRadius: 999,
    background: active ? "#176b73" : "#fff",
    color: active ? "#fff" : "#536270",
    fontSize: 11,
    fontWeight: 700,
    cursor: "pointer",
  }),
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

const formatMethod = (value) =>
  String(value || "cash").charAt(0).toUpperCase() + String(value || "cash").slice(1);

const METHOD_PILL = {
  cash: ["#e8f7ee", "#1f6e43"],
  card: ["#edf5ff", "#2776b8"],
  transfer: ["#edf5f5", "#176b73"],
  mobile: ["#f2f1ff", "#5c54b8"],
  credit: ["#fff3dd", "#9a600e"],
};

function PaymentList() {
  const [sales, setSales] = useState([]);
  const [search, setSearch] = useState("");
  const [methodFilter, setMethodFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api.get("/sales")
      .then(({ data }) => active && setSales(data.sales || []))
      .catch((requestError) => active && setError(
        requestError.response?.data?.message || "Unable to load payments."
      ))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);

  const totals = useMemo(() => {
    const completed = sales.filter((sale) => sale.status === "completed");
    return {
      cash: completed.filter((sale) => sale.paymentMethod === "cash").reduce((sum, sale) => sum + Number(sale.total || 0), 0),
      card: completed.filter((sale) => sale.paymentMethod === "card").reduce((sum, sale) => sum + Number(sale.total || 0), 0),
      transfer: completed.filter((sale) => sale.paymentMethod === "transfer").reduce((sum, sale) => sum + Number(sale.total || 0), 0),
      returned: sales.filter((sale) => sale.status === "returned").reduce((sum, sale) => sum + Number(sale.total || 0), 0),
    };
  }, [sales]);

  const filteredSales = useMemo(() => {
    const query = search.trim().toLowerCase();
    return sales.filter((sale) => {
      const matchesMethod = methodFilter === "all" || sale.paymentMethod === methodFilter;
      const matchesQuery = !query
        || String(sale.invoiceNumber || "").toLowerCase().includes(query)
        || String(sale.paymentMethod || "").toLowerCase().includes(query);
      return matchesMethod && matchesQuery;
    });
  }, [sales, search, methodFilter]);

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
      title: "Method",
      render: (value) => {
        const key = String(value || "cash").toLowerCase();
        const [bg, color] = METHOD_PILL[key] || ["#edf5f5", "#176b73"];
        return <span style={theme.pill(bg, color)}>{formatMethod(value)}</span>;
      },
    },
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

  const statCards = [
    { label: "Cash", amount: totals.cash, bg: "#edf8f1", color: "#2f8a57", Icon: Banknote },
    { label: "Card", amount: totals.card, bg: "#edf5ff", color: "#2776b8", Icon: CreditCard },
    { label: "Transfer", amount: totals.transfer, bg: "#edf5f5", color: "#176b73", Icon: ArrowLeftRight },
    { label: "Returned", amount: totals.returned, bg: "#fff4e5", color: "#c97f1d", Icon: RotateCcw },
  ];

  return (
    <section className="container-fluid" style={theme.page}>
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-3">
        <div className="d-flex align-items-center gap-3" style={{ minWidth: 0 }}>
          <span style={theme.iconBadge} aria-hidden="true">
            <WalletCards size={20} />
          </span>
          <div>
            <span style={theme.eyebrow}>Accounting</span>
            <h1 style={theme.heading}>Payments</h1>
            <p style={theme.subtitle}>Review completed sales and payment methods.</p>
          </div>
        </div>
        <Link to="/payments/history" style={theme.outlineBtn}>
          <History size={16} aria-hidden="true" /> Payment history
        </Link>
      </div>

      <div className="row g-3 mb-3">
        {statCards.map(({ label, amount, bg, color, Icon }) => (
          <div className="col-12 col-sm-6 col-xl-3" key={label}>
            <article style={theme.statCard}>
              <span style={theme.statIcon(bg, color)} aria-hidden="true">
                <Icon size={19} />
              </span>
              <div>
                <span style={{ display: "block", color: "#718692", fontSize: 11, fontWeight: 600 }}>{label}</span>
                <strong style={{ display: "block", marginTop: 2, color: "#17364b", fontSize: 18, fontWeight: 800 }}>
                  {formatCurrency(amount)}
                </strong>
              </div>
            </article>
          </div>
        ))}
      </div>

      <div style={theme.toolbar}>
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
          <div style={{ position: "relative", flex: "1 1 240px", maxWidth: 380, minWidth: 0 }}>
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
              aria-label="Search payments"
              placeholder="Search by invoice or method..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <div className="d-flex flex-wrap align-items-center gap-2" role="group" aria-label="Filter by payment method">
            {[
              { value: "all", label: "All" },
              { value: "cash", label: "Cash" },
              { value: "card", label: "Card" },
              { value: "transfer", label: "Transfer" },
            ].map((option) => (
              <button
                key={option.value}
                type="button"
                style={theme.filterPill(methodFilter === option.value)}
                onClick={() => setMethodFilter(option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      <DataTable
        columns={columns}
        data={filteredSales}
        rowKey="_id"
        loading={loading}
        emptyText={search || methodFilter !== "all" ? "No matching payments found." : "No payments found."}
      />
    </section>
  );
}

export default PaymentList;
