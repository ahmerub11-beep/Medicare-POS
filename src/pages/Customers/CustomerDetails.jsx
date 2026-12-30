import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ReceiptText, UserRound } from "lucide-react";
import Loader from "../../components/common/Loader";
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
  outlineBtn: {
    minHeight: 38,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    padding: "0 14px",
    border: "1px solid #268f94",
    borderRadius: 8,
    background: "#fff",
    color: "#176b73",
    fontSize: 12,
    fontWeight: 700,
    textDecoration: "none",
  },
  primaryBtn: {
    minHeight: 38,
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
  metaCard: {
    padding: "14px 16px",
    border: "1px solid #e5ecef",
    borderRadius: 12,
    background: "#fff",
    boxShadow: "0 4px 16px rgba(35, 67, 82, 0.04)",
    height: "100%",
  },
  metaLabel: {
    display: "block",
    color: "#718692",
    fontSize: 11,
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.05em",
    marginBottom: 6,
  },
  metaValue: {
    color: "#17364b",
    fontSize: 15,
    fontWeight: 700,
  },
  panel: {
    border: "1px solid #e5ecef",
    borderRadius: 12,
    background: "#fff",
    boxShadow: "0 8px 24px rgba(35, 67, 82, 0.06)",
    overflow: "hidden",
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
};

function CustomerDetails() {
  const { user } = useAuth();
  const isStaff = normalizeRole(user?.role) === "staff";
  const { id } = useParams();
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [creditLimit, setCreditLimit] = useState("");
  const [savingLimit, setSavingLimit] = useState(false);
  const [message, setMessage] = useState("");

  const saveCreditLimit = async (event) => {
    event.preventDefault();
    setSavingLimit(true);
    setError("");
    setMessage("");
    try {
      const { data } = await api.patch(`/customers/${id}/credit-limit`, {
        creditLimit: Number(creditLimit),
      });
      setCustomer(data.customer);
      setMessage("Credit limit updated.");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to update credit limit.");
    } finally {
      setSavingLimit(false);
    }
  };

  useEffect(() => {
    let active = true;
    api.get(`/customers/${id}`)
      .then(({ data }) => {
        if (!active) return;
        setCustomer(data.customer);
        setCreditLimit(String(data.customer.creditLimit || 0));
      })
      .catch((requestError) => active && setError(requestError.response?.data?.message || "Unable to load customer."))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [id]);

  if (loading) {
    return (
      <section className="container-fluid" style={theme.page}>
        <div style={{ ...theme.panel, padding: 20 }}><Loader label="Loading customer..." /></div>
      </section>
    );
  }

  if (!customer) {
    return (
      <section className="container-fluid" style={theme.page}>
        <div style={{ ...theme.panel, padding: "40px 20px", textAlign: "center" }}>
          <div className="alert alert-danger d-inline-block mb-3">{error || "Customer not found."}</div>
          <div>
            <Link to="/customers" style={theme.outlineBtn}>
              <ArrowLeft size={15} aria-hidden="true" /> Back to customers
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const balance = (customer.ledger || []).reduce((sum, entry) => sum + Number(entry.debit || 0) - Number(entry.credit || 0), 0);

  return (
    <section className="container-fluid" style={theme.page}>
      <Link to="/customers" style={theme.backLink}>
        <ArrowLeft size={15} aria-hidden="true" /> Back to customers
      </Link>

      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-3">
        <div className="d-flex align-items-center gap-3" style={{ minWidth: 0 }}>
          <span style={theme.iconBadge} aria-hidden="true">
            <UserRound size={20} />
          </span>
          <div>
            <span style={theme.eyebrow}>Customer Account</span>
            <h1 style={theme.heading}>{customer.name}</h1>
            <p style={theme.subtitle}>{customer.phone || customer.email || "No contact info recorded."}</p>
          </div>
        </div>
        {!isStaff && (
          <Link to={`/customers/${id}/ledger`} style={theme.outlineBtn}>
            <ReceiptText size={16} aria-hidden="true" /> Customer ledger
          </Link>
        )}
      </div>

      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      {message && <div className="alert alert-success" role="status">{message}</div>}

      <div className="row g-3 mb-3">
        <div className="col-12 col-sm-6 col-xl-3">
          <article style={theme.metaCard}>
            <span style={theme.metaLabel}>Account Balance</span>
            <strong style={{ ...theme.metaValue, fontSize: 18, color: balance > 0 ? "#9a600e" : "#1f6e43" }}>
              {formatCurrency(balance)}
            </strong>
          </article>
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <article style={theme.metaCard}>
            <span style={theme.metaLabel}>Credit Limit</span>
            <strong style={{ ...theme.metaValue, fontSize: 18, color: "#176b73" }}>
              {formatCurrency(customer.creditLimit || 0)}
            </strong>
          </article>
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <article style={theme.metaCard}>
            <span style={theme.metaLabel}>Phone</span>
            <strong style={theme.metaValue}>{customer.phone || "—"}</strong>
          </article>
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <article style={theme.metaCard}>
            <span style={theme.metaLabel}>Email</span>
            <strong style={{ ...theme.metaValue, wordBreak: "break-word" }}>{customer.email || "—"}</strong>
          </article>
        </div>
      </div>

      <div style={{ ...theme.panel, marginBottom: 14 }}>
        <div style={{ padding: "18px 20px" }}>
          <h2 style={theme.sectionHeading}>Contact information</h2>
          <dl className="row mb-0">
            <dt className="col-sm-3 py-2 text-muted">Phone</dt>
            <dd className="col-sm-9 py-2 fw-semibold" style={{ color: "#17364b" }}>{customer.phone || "—"}</dd>
            <dt className="col-sm-3 py-2 text-muted">Email</dt>
            <dd className="col-sm-9 py-2 fw-semibold" style={{ color: "#17364b" }}>{customer.email || "—"}</dd>
            <dt className="col-sm-3 py-2 text-muted">Address</dt>
            <dd className="col-sm-9 py-2 fw-semibold" style={{ color: "#17364b" }}>{customer.address || "—"}</dd>
          </dl>
        </div>
      </div>

      {!isStaff && (
        <form style={theme.panel} onSubmit={saveCreditLimit}>
          <div style={{ padding: "18px 20px" }}>
            <h2 style={theme.sectionHeading}>Update credit limit</h2>
            <div className="row align-items-end g-2">
              <div className="col-sm-6 col-md-4">
                <label className="form-label" style={theme.label} htmlFor="customer-credit-limit">Credit limit</label>
                <input
                  id="customer-credit-limit"
                  type="number"
                  min="0"
                  step="0.01"
                  className="form-control"
                  style={theme.input}
                  value={creditLimit}
                  onChange={(event) => setCreditLimit(event.target.value)}
                />
              </div>
              <div className="col-auto">
                <button type="submit" style={{ ...theme.primaryBtn, opacity: savingLimit ? 0.75 : 1 }} disabled={savingLimit}>
                  {savingLimit ? "Saving..." : "Save limit"}
                </button>
              </div>
            </div>
          </div>
        </form>
      )}
    </section>
  );
}

export default CustomerDetails;
