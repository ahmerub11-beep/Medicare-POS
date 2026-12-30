import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Settings, Trash2 } from "lucide-react";
import DataTable from "../../components/Tables/DataTable";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import api from "../../services/api";

function ExpenseList() {
  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [categoryId, setCategoryId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expenseToDelete, setExpenseToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = async (selectedCategory = "") => {
    setLoading(true);
    setError("");
    try {
      const params = selectedCategory ? { categoryId: selectedCategory } : {};
      const [expenseResponse, categoryResponse] = await Promise.all([
        api.get("/expenses", { params }),
        api.get("/expenses/categories"),
      ]);
      setExpenses(expenseResponse.data.expenses || []);
      setCategories(categoryResponse.data.categories || []);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to load expenses.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async () => {
    if (!expenseToDelete) return;
    setDeleting(true);
    setError("");
    try {
      await api.delete(`/expenses/${expenseToDelete._id}`);
      setExpenses((items) => items.filter((item) => item._id !== expenseToDelete._id));
      setExpenseToDelete(null);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to delete expense.");
    } finally {
      setDeleting(false);
    }
  };

  const total = expenses.reduce((sum, expense) => sum + Number(expense.amount || 0), 0);

  const columns = [
    { key: "title", title: "Expense" },
    { key: "category", title: "Category", render: (value) => value?.name || "Uncategorized" },
    { key: "expenseDate", title: "Date", render: (value) => value ? new Date(value).toLocaleDateString() : "â€”" },
    { key: "paymentMethod", title: "Payment", render: (value) => String(value || "cash").charAt(0).toUpperCase() + String(value || "cash").slice(1) },
    { key: "reference", title: "Reference", render: (value) => value || "â€”" },
    { key: "amount", title: "Amount", render: (value) => Number(value || 0).toLocaleString(undefined, { style: "currency", currency: "USD" }) },
    {
      key: "actions",
      title: "Actions",
      render: (_, expense) => (
        <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => setExpenseToDelete(expense)} aria-label={`Delete ${expense.title}`}>
          <Trash2 size={16} />
        </button>
      ),
    },
  ];

  return (
    <section className="container-fluid p-4 p-md-5" style={{ minHeight: "calc(100vh - 56px)", padding: "16px 20px", background: "#f5f7fa" }}>
      <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 mb-4">
        <div><h1 className="h3 fw-bold mb-1">Expenses</h1><p className="text-muted mb-0">Track pharmacy operating costs.</p></div>
        <div className="d-flex flex-wrap gap-2">
          <Link to="/expenses/categories" className="btn btn-outline-secondary d-inline-flex align-items-center gap-2"><Settings size={17} /> Categories</Link>
          <Link to="/expenses/new" className="btn btn-primary d-inline-flex align-items-center gap-2"><Plus size={18} /> Add expense</Link>
        </div>
      </div>
      <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3 mb-3">
        <select className="form-select" style={{ maxWidth: 280 }} aria-label="Filter by expense category" value={categoryId} onChange={(event) => { setCategoryId(event.target.value); load(event.target.value); }}>
          <option value="">All categories</option>
          {categories.map((category) => <option key={category._id} value={category._id}>{category.name}</option>)}
        </select>
        <strong className="text-nowrap">Total: {total.toLocaleString(undefined, { style: "currency", currency: "USD" })}</strong>
      </div>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      <DataTable columns={columns} data={expenses} rowKey="_id" loading={loading} emptyText="No expenses recorded." />
      <ConfirmDialog open={Boolean(expenseToDelete)} title="Delete expense" message={expenseToDelete ? `Delete ${expenseToDelete.title}?` : ""} confirmLabel="Delete expense" onConfirm={handleDelete} onCancel={() => setExpenseToDelete(null)} loading={deleting} />
    </section>
  );
}

export default ExpenseList;

