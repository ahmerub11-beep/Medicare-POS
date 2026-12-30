import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Pencil } from "lucide-react";
import Loader from "../../components/common/Loader";
import ProductForm from "./ProductForm";
import api from "../../services/api";

function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    api.get(`/products/${id}`)
      .then((response) => {
        if (active) setProduct(response.data.product);
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.response?.data?.message || "Unable to load product.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const handleSubmit = async (values) => {
    setSaving(true);
    setError("");

    try {
      await api.put(`/products/${id}`, values);
      navigate(`/products/${id}`);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to update product.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="purchase-page">
      <Link to={`/products/${id}`} className="purchase-back-link">
        <ArrowLeft size={15} aria-hidden="true" /> Back to product
      </Link>
      <div className="purchase-header">
        <div className="purchase-title">
          <span className="purchase-title-icon" aria-hidden="true">
            <Pencil size={20} />
          </span>
          <div>
            <span className="purchase-eyebrow">Update Product</span>
            <h1>Edit product</h1>
            <p className="purchase-subtitle">Modify product information, pricing, and stock.</p>
          </div>
        </div>
      </div>
      {loading ? (
        <div className="purchase-panel"><div className="purchase-panel-body"><Loader label="Loading product..." /></div></div>
      ) : product ? (
        <ProductForm
          initialValues={product}
          submitLabel="Save changes"
          onSubmit={handleSubmit}
          saving={saving}
          error={error}
        />
      ) : (
        <div className="alert alert-danger" role="alert">{error}</div>
      )}
    </section>
  );
}

export default EditProduct;
