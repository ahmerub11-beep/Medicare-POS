import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import DataTable from "../../components/Tables/DataTable";
import api from "../../services/api";

function ExpenseCategories() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/expenses/categories");
      setCategories(data.categories || []);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to load expense categories.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await api.post("/expenses/categories", { name, description });
      setName("");
      setDescription("");
      await load();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to add expense category.");
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    { key: "name", title: "Category" },
    { key: "description", title: "Description", render: (value) => value || "â€”" },
  ];

  return (
    <section className="container-fluid p-4 p-md-5" style={{ minHeight: "calc(100vh - 56px)", padding: "16px 20px", background: "#f5f7fa" }}>
      <Link to="/expenses" className="small text-decoration-none">â† Back to expenses</Link>
      <h1 className="h3 fw-bold mt-3 mb-4">Expense categories</h1>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      <form className="card border-0 shadow-sm mb-4" onSubmit={handleSubmit}>
        <div className="card-body row g-3">
          <div className="col-md-5"><label className="form-label" htmlFor="category-name">Category name</label><input id="category-name" className="form-control" value={name} onChange={(event) => setName(event.target.value)} maxLength={80} required /></div>
          <div className="col-md-5"><label className="form-label" htmlFor="category-description">Description</label><input id="category-description" className="form-control" value={description} onChange={(event) => setDescription(event.target.value)} maxLength={500} /></div>
          <div className="col-md-2 d-flex align-items-end"><button type="submit" className="btn btn-primary w-100 d-inline-flex align-items-center justify-content-center gap-2" disabled={saving}><Plus size={16} /> Add</button></div>
        </div>
      </form>
      <DataTable columns={columns} data={categories} rowKey="_id" loading={loading} emptyText="No expense categories." />
    </section>
  );
}

export default ExpenseCategories;

