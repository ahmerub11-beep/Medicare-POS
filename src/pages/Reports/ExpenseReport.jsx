import { useEffect, useMemo, useState } from "react";
import DataTable from "../../components/Tables/DataTable";
import api from "../../services/api";
import { DateRangeFilter, ReportHeader } from "./ReportComponents";
import { filterByDateRange, formatCurrency } from "./reportUtils";

function ExpenseReport() {
  const [expenses, setExpenses] = useState([]);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api.get("/expenses")
      .then(({ data }) => active && setExpenses(data.expenses || []))
      .catch((requestError) => active && setError(requestError.response?.data?.message || "Unable to load expense report."))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);

  const rows = useMemo(() => filterByDateRange(expenses, "expenseDate", from, to), [expenses, from, to]);
  const total = rows.reduce((sum, expense) => sum + Number(expense.amount || 0), 0);
  const byCategory = Object.values(rows.reduce((groups, expense) => {
    const name = expense.category?.name || "Uncategorized";
    if (!groups[name]) groups[name] = { name, count: 0, amount: 0 };
    groups[name].count += 1;
    groups[name].amount += Number(expense.amount || 0);
    return groups;
  }, {})).sort((a, b) => b.amount - a.amount);
  const columns = [
    { key: "name", title: "Category" },
    { key: "count", title: "Expenses" },
    { key: "amount", title: "Total", render: (value) => formatCurrency(value) },
  ];

  return (
    <section className="container-fluid p-4 p-md-5" style={{ minHeight: "calc(100vh - 56px)", padding: "16px 20px", background: "#f5f7fa" }}>
      <ReportHeader title="Expense report" description="Expense totals and category breakdown for the selected period." />
      <DateRangeFilter from={from} to={to} onFromChange={setFrom} onToChange={setTo} />
      <div className="mb-3">Total expenses: <strong>{formatCurrency(total)}</strong></div>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      <DataTable columns={columns} data={byCategory} rowKey="name" loading={loading} emptyText="No expenses in this date range." />
      {!loading && !error && <h2 className="h5 fw-bold mt-4 mb-3">Expense transactions</h2>}
      {!loading && !error && (
        <DataTable
          columns={[
            { key: "title", title: "Expense" },
            { key: "category", title: "Category", render: (value) => value?.name || "Uncategorized" },
            { key: "expenseDate", title: "Date", render: (value) => value ? new Date(value).toLocaleDateString() : "â€”" },
            { key: "amount", title: "Amount", render: (value) => formatCurrency(value) },
          ]}
          data={rows}
          rowKey="_id"
          emptyText="No expense transactions."
        />
      )}
    </section>
  );
}

export default ExpenseReport;

