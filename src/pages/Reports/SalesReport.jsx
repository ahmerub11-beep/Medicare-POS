import { useEffect, useMemo, useState } from "react";
import { CalendarDays, CircleDollarSign, FileText, ReceiptText, RotateCcw } from "lucide-react";
import DataTable from "../../components/Tables/DataTable";
import api from "../../services/api";
import { openDatePicker } from "../../utils/datePicker";
import { filterByDateRange, formatCurrency } from "./reportUtils";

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
  filterPanel: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "end",
    gap: 12,
    padding: "14px",
    marginBottom: 14,
    border: "1px solid #e5ecef",
    borderRadius: 12,
    background: "#fff",
    boxShadow: "0 4px 16px rgba(35, 67, 82, 0.04)",
  },
  dateField: {
    minWidth: 170,
    flex: "1 1 170px",
    maxWidth: 240,
  },
  label: {
    display: "block",
    marginBottom: 5,
    color: "#718692",
    fontSize: 11,
    fontWeight: 700,
  },
  dateInput: {
    width: "100%",
    height: 38,
    padding: "6px 10px",
    border: "1px solid #dfe7ea",
    borderRadius: 8,
    background: "#fbfdfe",
    color: "#26384a",
    fontSize: 12,
    outline: "none",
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
  badge: (bg, color) => ({
    display: "inline-flex",
    alignItems: "center",
    padding: "4px 8px",
    borderRadius: 999,
    background: bg,
    color,
    fontSize: 10,
    fontWeight: 700,
    textTransform: "capitalize",
  }),
};

function SalesReport() {
  const [sales, setSales] = useState([]);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api.get("/sales")
      .then(({ data }) => active && setSales(data.sales || []))
      .catch((requestError) => active && setError(requestError.response?.data?.message || "Unable to load sales report."))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);

  const rows = useMemo(() => filterByDateRange(sales, "createdAt", from, to), [sales, from, to]);
  const completedTotal = rows.filter((sale) => sale.status === "completed").reduce((sum, sale) => sum + Number(sale.total || 0), 0);
  const returnedTotal = rows.filter((sale) => sale.status === "returned").reduce((sum, sale) => sum + Number(sale.total || 0), 0);
  const columns = [
    { key: "invoiceNumber", title: "Invoice" },
    { key: "createdAt", title: "Date", render: (value) => value ? new Date(value).toLocaleString() : "N/A" },
    { key: "items", title: "Items", render: (items = []) => items.reduce((sum, item) => sum + Number(item.quantity || 0), 0) },
    {
      key: "paymentMethod",
      title: "Payment",
      render: (value) => (
        <span style={theme.badge("#edf5ff", "#2776b8")}>
          {String(value || "N/A").toUpperCase()}
        </span>
      ),
    },
    { key: "total", title: "Total", render: (value) => formatCurrency(value) },
    {
      key: "status",
      title: "Status",
      render: (value) => value === "returned"
        ? <span style={theme.badge("#fff4e5", "#c97f1d")}>Returned</span>
        : <span style={theme.badge("#edf8f1", "#2f8a57")}>Completed</span>,
    },
  ];

  return (
    <section className="container-fluid" style={theme.page}>
      <div className="d-flex align-items-center gap-3 mb-3">
        <span style={theme.iconBadge} aria-hidden="true">
          <ReceiptText size={20} />
        </span>
        <div>
          <span style={theme.eyebrow}>Reports</span>
          <h1 style={theme.heading}>Sales report</h1>
          <p style={theme.subtitle}>Sales invoices, returns, and totals by date.</p>
        </div>
      </div>

      <div style={theme.filterPanel}>
        <div style={theme.dateField}>
          <label style={theme.label} htmlFor="sales-report-from">From date</label>
          <input
            id="sales-report-from"
            type="date"
            style={theme.dateInput}
            value={from}
            onClick={(event) => openDatePicker(event.currentTarget)}
            onChange={(event) => setFrom(event.target.value)}
          />
        </div>
        <div style={theme.dateField}>
          <label style={theme.label} htmlFor="sales-report-to">To date</label>
          <input
            id="sales-report-to"
            type="date"
            style={theme.dateInput}
            value={to}
            onClick={(event) => openDatePicker(event.currentTarget)}
            onChange={(event) => setTo(event.target.value)}
          />
        </div>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "#718692", fontSize: 11 }}>
          <CalendarDays size={15} aria-hidden="true" /> Filter invoices by date
        </span>
      </div>

      <div className="row g-3 mb-3">
        <div className="col-12 col-sm-6 col-xl-4">
          <article style={theme.statCard}>
            <span style={theme.statIcon("#edf5f5", "#176b73")} aria-hidden="true">
              <CircleDollarSign size={19} />
            </span>
            <div>
              <span style={theme.statLabel}>Completed sales</span>
              <strong style={theme.statValue}>{formatCurrency(completedTotal)}</strong>
            </div>
          </article>
        </div>
        <div className="col-12 col-sm-6 col-xl-4">
          <article style={theme.statCard}>
            <span style={theme.statIcon("#fff4e5", "#c97f1d")} aria-hidden="true">
              <RotateCcw size={19} />
            </span>
            <div>
              <span style={theme.statLabel}>Returned sales</span>
              <strong style={theme.statValue}>{formatCurrency(returnedTotal)}</strong>
            </div>
          </article>
        </div>
        <div className="col-12 col-sm-6 col-xl-4">
          <article style={theme.statCard}>
            <span style={theme.statIcon("#edf5ff", "#2776b8")} aria-hidden="true">
              <FileText size={19} />
            </span>
            <div>
              <span style={theme.statLabel}>Invoices in range</span>
              <strong style={theme.statValue}>{rows.length.toLocaleString()}</strong>
            </div>
          </article>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          style={{
            padding: "12px 14px",
            marginBottom: 14,
            border: "1px solid #f3c5c5",
            borderRadius: 10,
            background: "#fff5f5",
            color: "#a63c3c",
            fontSize: 12,
          }}
        >
          {error}
        </div>
      )}
      <DataTable columns={columns} data={rows} rowKey="_id" loading={loading} emptyText="No sales in this date range." />
    </section>
  );
}

export default SalesReport;

