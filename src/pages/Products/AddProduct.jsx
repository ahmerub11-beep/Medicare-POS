import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, PackagePlus } from "lucide-react";
import ProductForm from "./ProductForm";
import api from "../../services/api";

function AddProduct() {
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (product) => {
    setSaving(true);
    setError("");

    try {
      const response = await api.post("/products", product);
      navigate(`/products/${response.data.product._id}`);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to create product.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="purchase-page">
      <Link to="/products" className="purchase-back-link">
        <ArrowLeft size={15} aria-hidden="true" /> Back to products
      </Link>
      <div className="purchase-header">
        <div className="purchase-title">
          <span className="purchase-title-icon" aria-hidden="true">
            <PackagePlus size={20} />
          </span>
          <div>
            <span className="purchase-eyebrow">New Product</span>
            <h1>Add product</h1>
            <p className="purchase-subtitle">Add a new medicine or item to your catalog.</p>
          </div>
        </div>
      </div>
      <ProductForm
        submitLabel="Create product"
        onSubmit={handleSubmit}
        saving={saving}
        error={error}
      />
    </section>
  );
}

export default AddProduct;
