import { useEffect, useMemo, useState } from "react";
import api from "../../services/api";
import { DateRangeFilter, ReportHeader } from "./ReportComponents";
import { filterByDateRange, formatCurrency } from "./reportUtils";

function ProfitLossReport() {
  const [sales, setSales] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([api.get("/sales"), api.get("/expenses")])
      .then(([salesResponse, expenseResponse]) => {
        if (!active) return;
        setSales(salesResponse.data.sales || []);
        setExpenses(expenseResponse.data.expenses || []);
      })
      .catch((requestError) => active && setError(requestError.response?.data?.message || "Unable to load profit and loss data."))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);

  const filteredSales = useMemo(() => filterByDateRange(sales, "createdAt", from, to), [sales, from, to]);
  const filteredExpenses = useMemo(() => filterByDateRange(expenses, "expenseDate", from, to), [expenses, from, to]);
  const completed = filteredSales.filter((sale) => sale.status === "completed").reduce((sum, sale) => sum + Number(sale.total || 0), 0);
  const returns = filteredSales.filter((sale) => sale.status === "returned").reduce((sum, sale) => sum + Number(sale.total || 0), 0);
  const netSales = completed - returns;
  const expenseTotal = filteredExpenses.reduce((sum, expense) => sum + Number(expense.amount || 0), 0);

  return (
    <section className="container-fluid p-4 p-md-5" style={{ minHeight: "calc(100vh - 56px)", padding: "16px 20px", background: "#f5f7fa" }}>
      <ReportHeader title="Profit & loss report" description="Sales less recorded returns and operating expenses." />
      <DateRangeFilter from={from} to={to} onFromChange={setFrom} onToChange={setTo} />
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      {loading ? <div className="text-muted py-4">Loading report...</div> : (
        <>
          <div className="alert alert-warning">This is an operating margin estimate: product purchase costs are not linked to sales, so cost of goods sold is not included.</div>
          <div className="card border-0 shadow-sm" style={{ border: "1px solid #edf0f2", borderRadius: 8, background: "#fff", boxShadow: "0 4px 16px rgba(30,55,75,.05)" }}>
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <tbody>
                  <tr><th>Completed sales</th><td className="text-end">{formatCurrency(completed)}</td></tr>
                  <tr><th>Returned sales</th><td className="text-end">({formatCurrency(returns)})</td></tr>
                  <tr><th>Net sales</th><td className="text-end fw-semibold">{formatCurrency(netSales)}</td></tr>
                  <tr><th>Recorded expenses</th><td className="text-end">({formatCurrency(expenseTotal)})</td></tr>
                  <tr className="table-light"><th>Operating result before cost of goods sold</th><td className="text-end fw-bold">{formatCurrency(netSales - expenseTotal)}</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </section>
  );
}

export default ProfitLossReport;


