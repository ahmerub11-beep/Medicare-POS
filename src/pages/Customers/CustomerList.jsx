import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  CreditCard,
  Eye,
  Plus,
  ReceiptText,
  Search,
  UserCheck,
  Users,
  WalletCards,
} from "lucide-react";
import DataTable from "../../components/Tables/DataTable";
import api from "../../services/api";
import useAuth from "../../context/useAuth";
import { formatCurrency } from "../../utils/formatCurrency";
import { normalizeRole } from "../../utils/roles";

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
  outlineBtn: {
    minHeight: 38,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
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

function getBalance(customer) {
  return (customer.ledger || []).reduce(
    (sum, entry) => sum + Number(entry.debit || 0) - Number(entry.credit || 0),
    0
  );
}

function CustomerList() {
  const { user } = useAuth();
  const isStaff = normalizeRole(user?.role) === "staff";
  const [customers, setCustomers] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async (search = "") => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/customers", { params: search ? { search } : {} });
      setCustomers(data.customers || []);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to load customers.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const stats = useMemo(() => {
    const total = customers.length;
    const withCredit = customers.filter((item) => Number(item.creditLimit || 0) > 0).length;
    const totalLimit = customers.reduce((sum, item) => sum + Number(item.creditLimit || 0), 0);
    const totalBalance = customers.reduce((sum, item) => sum + getBalance(item), 0);
    return { total, withCredit, totalLimit, totalBalance };
  }, [customers]);

  const columns = [
    {
      key: "name",
      title: "Customer",
      render: (_, customer) => (
        <Link to={`/customers/${customer._id}`} style={theme.refLink}>
          {customer.name}
        </Link>
      ),
    },
    { key: "phone", title: "Phone", render: (value) => value || "—" },
    { key: "email", title: "Email", render: (value) => value || "—" },
    {
      key: "creditLimit",
      title: "Credit limit",
      align: "right",
      render: (value) => (
        <span style={theme.pill("#edf5f5", "#176b73")}>
          {formatCurrency(value || 0)}
        </span>
      ),
    },
    {
      key: "balance",
      title: "Balance",
      align: "right",
      render: (_, customer) => {
        const balance = getBalance(customer);
        return (
          <strong style={{ color: balance > 0 ? "#9a600e" : "#1f6e43" }}>
            {formatCurrency(balance)}
          </strong>
        );
      },
    },
    {
      key: "actions",
      title: "Actions",
      align: "right",
      render: (_, customer) => (
        <div className="d-inline-flex align-items-center gap-2">
          <Link
            to={`/customers/${customer._id}`}
            className="btn btn-sm btn-outline-secondary"
            aria-label={`View ${customer.name}`}
            title="View customer"
          >
            <Eye size={15} aria-hidden="true" />
          </Link>
          {!isStaff && (
            <Link
              to={`/customers/${customer._id}/ledger`}
              className="btn btn-sm"
              style={{
                border: "1px solid #268f94",
                background: "#fff",
                color: "#176b73",
              }}
              aria-label={`Ledger for ${customer.name}`}
              title="Customer ledger"
            >
              <ReceiptText size={15} aria-hidden="true" />
            </Link>
          )}
        </div>
      ),
    },
  ];

  const handleSearch = (event) => {
    event.preventDefault();
    load(query.trim());
  };

  return (
    <section className="container-fluid" style={theme.page}>
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-3">
        <div className="d-flex align-items-center gap-3" style={{ minWidth: 0 }}>
          <span style={theme.iconBadge} aria-hidden="true">
            <Users size={20} />
          </span>
          <div>
            <span style={theme.eyebrow}>Accounts</span>
            <h1 style={theme.heading}>Customers</h1>
            <p style={theme.subtitle}>Manage customer accounts and balances.</p>
          </div>
        </div>
        <Link to="/customers/new" style={theme.primaryBtn}>
          <Plus size={17} aria-hidden="true" /> Add customer
        </Link>
      </div>

      <div className="row g-3 mb-3">
        <div className="col-12 col-sm-6 col-xl-3">
          <article style={theme.statCard}>
            <span style={theme.statIcon("#edf5f5", "#176b73")} aria-hidden="true">
              <Users size={19} />
            </span>
            <div>
              <span style={{ display: "block", color: "#718692", fontSize: 11, fontWeight: 600 }}>Total Customers</span>
              <strong style={{ display: "block", marginTop: 2, color: "#17364b", fontSize: 18, fontWeight: 800 }}>
                {stats.total.toLocaleString()}
              </strong>
            </div>
          </article>
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <article style={theme.statCard}>
            <span style={theme.statIcon("#edf8f1", "#2f8a57")} aria-hidden="true">
              <UserCheck size={19} />
            </span>
            <div>
              <span style={{ display: "block", color: "#718692", fontSize: 11, fontWeight: 600 }}>Credit Enabled</span>
              <strong style={{ display: "block", marginTop: 2, color: "#17364b", fontSize: 18, fontWeight: 800 }}>
                {stats.withCredit.toLocaleString()}
              </strong>
            </div>
          </article>
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <article style={theme.statCard}>
            <span style={theme.statIcon("#edf5ff", "#2776b8")} aria-hidden="true">
              <CreditCard size={19} />
            </span>
            <div>
              <span style={{ display: "block", color: "#718692", fontSize: 11, fontWeight: 600 }}>Total Credit Limit</span>
              <strong style={{ display: "block", marginTop: 2, color: "#17364b", fontSize: 18, fontWeight: 800 }}>
                {formatCurrency(stats.totalLimit)}
              </strong>
            </div>
          </article>
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <article style={theme.statCard}>
            <span style={theme.statIcon("#fff4e5", "#c97f1d")} aria-hidden="true">
              <WalletCards size={19} />
            </span>
            <div>
              <span style={{ display: "block", color: "#718692", fontSize: 11, fontWeight: 600 }}>Total Balance</span>
              <strong style={{ display: "block", marginTop: 2, color: "#17364b", fontSize: 18, fontWeight: 800 }}>
                {formatCurrency(stats.totalBalance)}
              </strong>
            </div>
          </article>
        </div>
      </div>

      <form style={theme.toolbar} onSubmit={handleSearch}>
        <div className="d-flex flex-wrap align-items-center gap-2">
          <div style={{ position: "relative", flex: "1 1 240px", maxWidth: 420, minWidth: 0 }}>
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
              aria-label="Search customers"
              placeholder="Search name, phone, or email..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <button style={theme.outlineBtn} type="submit">
            Search
          </button>
          {query && (
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              style={{ minHeight: 38, borderRadius: 8, fontSize: 12, fontWeight: 600 }}
              onClick={() => {
                setQuery("");
                load("");
              }}
            >
              Clear
            </button>
          )}
        </div>
      </form>

      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      <DataTable
        columns={columns}
        data={customers}
        rowKey="_id"
        loading={loading}
        emptyText="No customers found."
      />
    </section>
  );
}

export default CustomerList;
