import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  CheckCircle2,
  Eye,
  Package,
  Plus,
  RotateCcw,
  Search,
  Truck,
  WalletCards,
} from "lucide-react";
import DataTable from "../../components/Tables/DataTable";
import { formatCurrency } from "../../utils/formatCurrency";
import { getPurchases } from "./purchaseStorage";

const PAYMENT_PILL = {
  Paid: "purchase-pill--success",
  "Partially paid": "purchase-pill--warning",
  Unpaid: "purchase-pill--danger",
};

function PurchaseList() {
  const [purchases] = useState(() => getPurchases());
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const stats = useMemo(() => {
    const totalOrders = purchases.length;
    const totalSpend = purchases.reduce((sum, item) => sum + Number(item.total || 0), 0);
    const receivedCount = purchases.filter((item) => item.status !== "Returned").length;
    const returnedCount = purchases.filter((item) => item.status === "Returned").length;
    return { totalOrders, totalSpend, receivedCount, returnedCount };
  }, [purchases]);

  const filteredPurchases = useMemo(() => {
    const query = search.trim().toLowerCase();
    return purchases.filter((purchase) => {
      const status = purchase.status || "Received";
      const matchesStatus = statusFilter === "all" || status.toLowerCase() === statusFilter;
      const matchesQuery = !query
        || String(purchase.reference || "").toLowerCase().includes(query)
        || String(purchase.supplier || "").toLowerCase().includes(query);
      return matchesStatus && matchesQuery;
    });
  }, [purchases, search, statusFilter]);

  const columns = [
    {
      key: "reference",
      title: "Reference",
      render: (_, purchase) => (
        <Link to={`/purchases/${purchase.id}`} className="purchase-ref-link">
          {purchase.reference}
        </Link>
      ),
    },
    { key: "supplier", title: "Supplier" },
    {
      key: "purchaseDate",
      title: "Date",
      render: (value) => (value ? new Date(`${value}T00:00:00`).toLocaleDateString() : "—"),
    },
    {
      key: "paymentStatus",
      title: "Payment",
      render: (value) => {
        const label = value || "Paid";
        const tone = PAYMENT_PILL[label] || "purchase-pill--info";
        return <span className={`purchase-pill ${tone}`}>{label}</span>;
      },
    },
    {
      key: "total",
      title: "Total",
      align: "right",
      render: (value) => <strong>{formatCurrency(value)}</strong>,
    },
    {
      key: "status",
      title: "Status",
      render: (value) => {
        const isReturned = value === "Returned";
        return (
          <span className={`purchase-pill ${isReturned ? "purchase-pill--warning" : "purchase-pill--success"}`}>
            {value || "Received"}
          </span>
        );
      },
    },
    {
      key: "actions",
      title: "Actions",
      align: "right",
      render: (_, purchase) => (
        <div className="d-inline-flex align-items-center gap-2">
          <Link
            to={`/purchases/${purchase.id}`}
            className="btn btn-sm btn-outline-secondary"
            aria-label={`View ${purchase.reference}`}
            title="View details"
          >
            <Eye size={15} aria-hidden="true" />
          </Link>
          {purchase.status !== "Returned" && (
            <Link
              to={`/purchases/${purchase.id}/return`}
              className="btn btn-sm btn-outline-warning"
              aria-label={`Return ${purchase.reference}`}
              title="Return purchase"
            >
              <RotateCcw size={15} aria-hidden="true" />
            </Link>
          )}
        </div>
      ),
    },
  ];

  return (
    <section className="purchase-page">
      <div className="purchase-header">
        <div className="purchase-title">
          <span className="purchase-title-icon" aria-hidden="true">
            <Truck size={20} />
          </span>
          <div>
            <span className="purchase-eyebrow">Procurement</span>
            <h1>Purchases</h1>
            <p className="purchase-subtitle">Create and review pharmacy purchase orders.</p>
          </div>
        </div>
        <Link to="/purchases/new" className="purchase-btn-primary">
          <Plus size={17} aria-hidden="true" /> Add purchase
        </Link>
      </div>

      <div className="purchase-stats-grid">
        <article className="purchase-stat-card">
          <span className="purchase-stat-icon purchase-stat-icon--teal" aria-hidden="true">
            <Package size={19} />
          </span>
          <div>
            <span className="purchase-stat-label">Total Orders</span>
            <strong className="purchase-stat-value">{stats.totalOrders.toLocaleString()}</strong>
          </div>
        </article>
        <article className="purchase-stat-card">
          <span className="purchase-stat-icon purchase-stat-icon--blue" aria-hidden="true">
            <WalletCards size={19} />
          </span>
          <div>
            <span className="purchase-stat-label">Total Spend</span>
            <strong className="purchase-stat-value">{formatCurrency(stats.totalSpend)}</strong>
          </div>
        </article>
        <article className="purchase-stat-card">
          <span className="purchase-stat-icon purchase-stat-icon--green" aria-hidden="true">
            <CheckCircle2 size={19} />
          </span>
          <div>
            <span className="purchase-stat-label">Received</span>
            <strong className="purchase-stat-value">{stats.receivedCount.toLocaleString()}</strong>
          </div>
        </article>
        <article className="purchase-stat-card">
          <span className="purchase-stat-icon purchase-stat-icon--amber" aria-hidden="true">
            <RotateCcw size={19} />
          </span>
          <div>
            <span className="purchase-stat-label">Returned</span>
            <strong className="purchase-stat-value">{stats.returnedCount.toLocaleString()}</strong>
          </div>
        </article>
      </div>

      <div className="purchase-toolbar">
        <div className="purchase-search">
          <Search size={16} aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by reference or supplier..."
            aria-label="Search purchases"
          />
        </div>
        <div className="purchase-filter-pills" role="group" aria-label="Filter purchases by status">
          {[
            { value: "all", label: `All (${purchases.length})` },
            { value: "received", label: `Received (${stats.receivedCount})` },
            { value: "returned", label: `Returned (${stats.returnedCount})` },
          ].map((option) => (
            <button
              key={option.value}
              type="button"
              className={`purchase-filter-pill${statusFilter === option.value ? " active" : ""}`}
              onClick={() => setStatusFilter(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <DataTable
        columns={columns}
        data={filteredPurchases}
        rowKey="id"
        emptyText={search || statusFilter !== "all" ? "No matching purchases found." : "No purchases recorded."}
      />
    </section>
  );
}

export default PurchaseList;

