import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import DataTable from "../../components/Tables/DataTable";
import api from "../../services/api";
import { ReportHeader } from "./ReportComponents";
import { formatCurrency } from "./reportUtils";

function CreditReport() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api.get("/customers")
      .then(({ data }) => active && setCustomers(data.customers || []))
      .catch((requestError) => active && setError(requestError.response?.data?.message || "Unable to load customer credit report."))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);

  const rows = useMemo(() => customers.map((customer) => {
    const ledger = customer.ledger || [];
    const debit = ledger.reduce((sum, entry) => sum + Number(entry.debit || 0), 0);
    const credit = ledger.reduce((sum, entry) => sum + Number(entry.credit || 0), 0);
    return { ...customer, debit, credit, balance: debit - credit };
  }).filter((customer) => customer.balance > 0), [customers]);
  const totalOutstanding = rows.reduce((sum, customer) => sum + customer.balance, 0);
  const columns = [
    { key: "name", title: "Customer", render: (_, customer) => <Link to={`/customers/${customer._id}/ledger`} className="text-decoration-none fw-semibold">{customer.name}</Link> },
    { key: "phone", title: "Phone", render: (value) => value || "â€”" },
    { key: "debit", title: "Debits", render: (value) => formatCurrency(value) },
    { key: "credit", title: "Credits/payments", render: (value) => formatCurrency(value) },
    { key: "balance", title: "Outstanding", render: (value) => <strong>{formatCurrency(value)}</strong> },
  ];

  return (
    <section className="container-fluid p-4 p-md-5" style={{ minHeight: "calc(100vh - 56px)", padding: "16px 20px", background: "#f5f7fa" }}>
      <ReportHeader title="Credit report" description="Outstanding balances calculated from customer ledger entries." />
      <div className="mb-3">Total outstanding: <strong>{formatCurrency(totalOutstanding)}</strong></div>
      <div className="alert alert-info">This report reflects manually recorded customer ledger entries. POS sales are not yet associated with customers.</div>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      <DataTable columns={columns} data={rows} rowKey="_id" loading={loading} emptyText="No customers have an outstanding ledger balance." />
    </section>
  );
}

export default CreditReport;

