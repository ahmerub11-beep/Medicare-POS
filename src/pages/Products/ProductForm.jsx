import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";

const emptyProduct = {
  name: "",
  sku: "",
  barcode: "",
  genericName: "",
  brand: "",
  prescriptionRequired: false,
  categoryId: "",
  price: "",
  stock: "0",
};

function ProductForm({ initialValues = emptyProduct, submitLabel, onSubmit, saving, error }) {
  const [values, setValues] = useState(() => ({
    ...emptyProduct,
    ...initialValues,
    categoryId:
      initialValues.category?._id || initialValues.category || initialValues.categoryId || "",
    price: initialValues.price ?? "",
    stock: initialValues.stock ?? "0",
  }));
  const [categories, setCategories] = useState([]);
  const [categoryError, setCategoryError] = useState("");

  useEffect(() => {
    let active = true;

    api.get("/categories")
      .then((response) => {
        if (active) setCategories(response.data.categories);
      })
      .catch((requestError) => {
        if (active) {
          setCategoryError(
            requestError.response?.data?.message || "Unable to load product categories."
          );
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit({ ...values, price: Number(values.price), stock: Number(values.stock) });
  };

  return (
    <form className="purchase-panel" onSubmit={handleSubmit}>
      <div className="purchase-panel-body">
        {error && <div className="alert alert-danger" role="alert">{error}</div>}
        {categoryError && <div className="alert alert-warning" role="alert">{categoryError}</div>}

        <div className="purchase-section-heading">
          <h2>Basic details</h2>
        </div>
        <div className="row g-3 mb-4">
          <div className="col-12">
            <label className="form-label" htmlFor="product-name">Product name</label>
            <input
              id="product-name"
              name="name"
              className="form-control"
              value={values.name}
              onChange={handleChange}
              placeholder="e.g. Paracetamol 500mg"
              required
              maxLength={120}
            />
          </div>
          <div className="col-md-6">
            <label className="form-label" htmlFor="product-sku">SKU</label>
            <input
              id="product-sku"
              name="sku"
              className="form-control"
              value={values.sku}
              onChange={handleChange}
              maxLength={80}
            />
          </div>
          <div className="col-md-6">
            <label className="form-label" htmlFor="product-barcode">Barcode</label>
            <input
              id="product-barcode"
              name="barcode"
              className="form-control"
              value={values.barcode}
              onChange={handleChange}
              maxLength={80}
            />
          </div>
          <div className="col-md-6">
            <label className="form-label" htmlFor="product-generic">Generic name</label>
            <input id="product-generic" name="genericName" className="form-control" value={values.genericName} onChange={handleChange} maxLength={120} />
          </div>
          <div className="col-md-6">
            <label className="form-label" htmlFor="product-brand">Brand</label>
            <input id="product-brand" name="brand" className="form-control" value={values.brand} onChange={handleChange} maxLength={120} />
          </div>
          <div className="col-12">
            <div className="purchase-item-row mb-0">
              <label className="form-check mb-0 d-flex align-items-center gap-2">
                <input
                  type="checkbox"
                  name="prescriptionRequired"
                  className="form-check-input mt-0"
                  checked={Boolean(values.prescriptionRequired)}
                  onChange={(event) => setValues((current) => ({ ...current, prescriptionRequired: event.target.checked }))}
                />
                <span className="fw-semibold" style={{ color: "#26384a", fontSize: 13 }}>
                  Prescription required for this medicine
                </span>
              </label>
            </div>
          </div>
        </div>

        <div className="purchase-section-heading">
          <h2>Pricing &amp; stock</h2>
        </div>
        <div className="row g-3">
          <div className="col-md-4">
            <label className="form-label" htmlFor="product-category">Category</label>
            <select
              id="product-category"
              name="categoryId"
              className="form-select"
              value={values.categoryId}
              onChange={handleChange}
            >
              <option value="">Uncategorized</option>
              {categories.map((category) => (
                <option key={category._id} value={category._id}>{category.name}</option>
              ))}
            </select>
            {categories.length === 0 && !categoryError && (
              <div className="form-text">
                No categories yet. <Link to="/categories/new" className="purchase-ref-link">Add a category</Link>.
              </div>
            )}
          </div>
          <div className="col-sm-6 col-md-4">
            <label className="form-label" htmlFor="product-price">Price</label>
            <input
              id="product-price"
              name="price"
              type="number"
              className="form-control"
              value={values.price}
              onChange={handleChange}
              min="0"
              step="0.01"
              required
            />
          </div>
          <div className="col-sm-6 col-md-4">
            <label className="form-label" htmlFor="product-stock">Stock</label>
            <input
              id="product-stock"
              name="stock"
              type="number"
              className="form-control"
              value={values.stock}
              onChange={handleChange}
              min="0"
              step="1"
              required
            />
          </div>
        </div>
      </div>
      <div className="purchase-summary-footer justify-content-end">
        <Link to="/products" className="btn btn-outline-secondary d-inline-flex align-items-center">
          Cancel
        </Link>
        <button type="submit" className="purchase-btn-primary" disabled={saving}>
          {saving ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
}

export default ProductForm;
