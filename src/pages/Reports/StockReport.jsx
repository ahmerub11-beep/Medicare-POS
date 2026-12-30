import { useEffect, useMemo, useState } from "react";
import DataTable from "../../components/Tables/DataTable";
import api from "../../services/api";
import { ReportHeader } from "./ReportComponents";
import { formatCurrency } from "./reportUtils";

function StockReport() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api.get("/products")
      .then(({ data }) => active && setProducts(data.products || []))
      .catch((requestError) => active && setError(requestError.response?.data?.message || "Unable to load stock report."))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);

  const rows = useMemo(() => products.map((product) => ({
    ...product,
    stockValue: Number(product.stock || 0) * Number(product.price || 0),
  })), [products]);
  const totalUnits = rows.reduce((sum, product) => sum + Number(product.stock || 0), 0);
  const totalValue = rows.reduce((sum, product) => sum + product.stockValue, 0);
  const columns = [
    { key: "name", title: "Product" },
    { key: "sku", title: "SKU", render: (value) => value || "â€”" },
    { key: "category", title: "Category", render: (value) => value?.name || "Uncategorized" },
    { key: "stock", title: "Units" },
    { key: "price", title: "Unit price", render: (value) => formatCurrency(value) },
    { key: "stockValue", title: "Value at selling price", render: (value) => formatCurrency(value) },
  ];

  return (
    <section className="container-fluid p-4 p-md-5" style={{ minHeight: "calc(100vh - 56px)", padding: "16px 20px", background: "#f5f7fa" }}>
      <ReportHeader title="Stock report" description="Current inventory quantities and value at listed selling prices." />
      <div className="d-flex flex-wrap gap-4 mb-3"><div>Total units: <strong>{totalUnits.toLocaleString()}</strong></div><div>Value at selling price: <strong>{formatCurrency(totalValue)}</strong></div></div>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      <DataTable columns={columns} data={rows} rowKey="_id" loading={loading} emptyText="No stock records found." />
      {!loading && !error && <div className="form-text mt-2">This uses the product list available from the API; value is based on selling price, not acquisition cost.</div>}
    </section>
  );
}

export default StockReport;

