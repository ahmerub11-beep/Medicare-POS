import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";
import { openDatePicker } from "../../utils/datePicker";

function AddExpense() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api.get("/expenses/categories")
      .then(({ data }) => active && setCategories(data.categories || []))
      .catch((requestError) => active && setError(requestError.response?.data?.message || "Unable to load expense categories."))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      await api.post("/expenses", {
        title: String(form.get("title") || "").trim(),
        categoryId: String(form.get("categoryId") || ""),
        amount: Number(form.get("amount")),
        expenseDate: String(form.get("expenseDate") || ""),
        paymentMethod: String(form.get("paymentMethod") || "cash"),
        reference: String(form.get("reference") || "").trim(),
        notes: String(form.get("notes") || "").trim(),
      });
      navigate("/expenses");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to add expense.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="container-fluid p-4 p-md-5" style={{ minHeight: "calc(100vh - 56px)", padding: "16px 20px", background: "#f5f7fa" }}>
      <Link to="/expenses" className="small text-decoration-none">â† Back to expenses</Link>
      <h1 className="h3 fw-bold mt-3 mb-4">Add expense</h1>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      <form className="card border-0 shadow-sm" style={{ border: "1px solid #edf0f2", borderRadius: 8, background: "#fff", boxShadow: "0 4px 16px rgba(30,55,75,.05)" }} onSubmit={handleSubmit}>
        <div className="card-body">
          <div className="row g-3">
            <div className="col-md-6"><label className="form-label" htmlFor="expense-title">Expense title</label><input id="expense-title" name="title" className="form-control" maxLength={120} required /></div>
            <div className="col-md-6"><label className="form-label" htmlFor="expense-category">Category</label><select id="expense-category" name="categoryId" className="form-select" required disabled={loading}><option value="">Select category</option>{categories.map((category) => <option key={category._id} value={category._id}>{category.name}</option>)}</select>{categories.length === 0 && !loading && <div className="form-text"><Link to="/expenses/categories">Add an expense category</Link> first.</div>}</div>
            <div className="col-md-4"><label className="form-label" htmlFor="expense-amount">Amount</label><input id="expense-amount" name="amount" type="number" min="0" step="0.01" className="form-control" required /></div>
            <div className="col-md-4"><label className="form-label" htmlFor="expense-date">Expense date</label><input id="expense-date" name="expenseDate" type="date" className="form-control" defaultValue={new Date().toISOString().slice(0, 10)} onClick={(event) => openDatePicker(event.currentTarget)} required /></div>
            <div className="col-md-4"><label className="form-label" htmlFor="expense-payment">Payment method</label><select id="expense-payment" name="paymentMethod" className="form-select"><option value="cash">Cash</option><option value="card">Card</option><option value="transfer">Transfer</option><option value="cheque">Cheque</option><option value="other">Other</option></select></div>
            <div className="col-12"><label className="form-label" htmlFor="expense-reference">Reference <span className="text-muted">(optional)</span></label><input id="expense-reference" name="reference" className="form-control" maxLength={100} /></div>
            <div className="col-12"><label className="form-label" htmlFor="expense-notes">Notes <span className="text-muted">(optional)</span></label><textarea id="expense-notes" name="notes" className="form-control" rows={3} maxLength={500} /></div>
          </div>
        </div>
        <div className="card-footer bg-white d-flex justify-content-end gap-2"><Link to="/expenses" className="btn btn-outline-secondary">Cancel</Link><button type="submit" className="btn btn-primary" disabled={saving || loading || categories.length === 0}>{saving ? "Saving..." : "Create expense"}</button></div>
      </form>
    </section>
  );
}

export default AddExpense;


