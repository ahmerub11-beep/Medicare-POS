import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Package, Pencil, Trash2 } from "lucide-react";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import Loader from "../../components/common/Loader";
import api from "../../services/api";
import { formatCurrency } from "../../utils/formatCurrency";

const LOW_STOCK_THRESHOLD = 10;

function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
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

  const handleDelete = async () => {
    setDeleting(true);
    setError("");

    try {
      await api.delete(`/products/${id}`);
      navigate("/products", { replace: true });
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to delete product.");
      setConfirmOpen(false);
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <section className="purchase-page">
        <div className="purchase-panel"><div className="purchase-panel-body"><Loader label="Loading product..." /></div></div>
      </section>
    );
  }

  if (!product) {
    return (
      <section className="purchase-page">
        <div className="purchase-panel">
          <div className="purchase-panel-body text-center py-5">
            <div className="alert alert-danger d-inline-block mb-3" role="alert">{error || "Product not found."}</div>
            <div>
              <Link to="/products" className="purchase-btn-outline">
                <ArrowLeft size={15} aria-hidden="true" /> Back to products
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const stock = Number(product.stock || 0);
  const stockTone = stock <= 0
    ? "purchase-pill--danger"
    : stock <= LOW_STOCK_THRESHOLD
      ? "purchase-pill--warning"
      : "purchase-pill--success";

  return (
    <section className="purchase-page">
      <Link to="/products" className="purchase-back-link">
        <ArrowLeft size={15} aria-hidden="true" /> Back to products
      </Link>

      <div className="purchase-header">
        <div className="purchase-title">
          <span className="purchase-title-icon" aria-hidden="true">
            <Package size={20} />
          </span>
          <div>
            <span className="purchase-eyebrow">Product Details</span>
            <h1 className="d-flex align-items-center flex-wrap gap-2">
              {product.name}
              {product.prescriptionRequired && (
                <span className="purchase-pill purchase-pill--info">Rx Required</span>
              )}
            </h1>
            <p className="purchase-subtitle">{product.category?.name || "Uncategorized"}</p>
          </div>
        </div>
        <div className="d-flex flex-wrap gap-2">
          <Link to={`/products/${id}/edit`} className="purchase-btn-outline">
            <Pencil size={15} aria-hidden="true" />
            Edit
          </Link>
          <button
            type="button"
            className="btn btn-outline-danger d-inline-flex align-items-center gap-2"
            style={{ borderRadius: 8, minHeight: 36, fontSize: 12, fontWeight: 700 }}
            onClick={() => setConfirmOpen(true)}
          >
            <Trash2 size={15} aria-hidden="true" />
            Delete
          </button>
        </div>
      </div>

      {error && <div className="alert alert-danger" role="alert">{error}</div>}

      <div className="purchase-meta-grid">
        <article className="purchase-meta-card">
          <span>Price</span>
          <strong style={{ color: "#176b73", fontSize: 18 }}>{formatCurrency(product.price)}</strong>
        </article>
        <article className="purchase-meta-card">
          <span>Available Stock</span>
          <div>
            <span className={`purchase-pill ${stockTone}`}>
              {stock <= 0 ? "Out of stock" : `${stock.toLocaleString()} units`}
            </span>
          </div>
        </article>
        <article className="purchase-meta-card">
          <span>SKU</span>
          <strong>{product.sku || "—"}</strong>
        </article>
        <article className="purchase-meta-card">
          <span>Barcode</span>
          <strong>{product.barcode || "—"}</strong>
        </article>
      </div>

      <div className="purchase-panel">
        <div className="purchase-panel-body">
          <div className="purchase-section-heading">
            <h2>Product specifications</h2>
          </div>
          <dl className="row mb-0">
            <dt className="col-sm-3 py-2 text-muted">Generic name</dt>
            <dd className="col-sm-9 py-2 fw-semibold" style={{ color: "#17364b" }}>{product.genericName || "—"}</dd>
            <dt className="col-sm-3 py-2 text-muted">Brand</dt>
            <dd className="col-sm-9 py-2 fw-semibold" style={{ color: "#17364b" }}>{product.brand || "—"}</dd>
            <dt className="col-sm-3 py-2 text-muted">Category</dt>
            <dd className="col-sm-9 py-2 fw-semibold" style={{ color: "#17364b" }}>{product.category?.name || "Uncategorized"}</dd>
            <dt className="col-sm-3 py-2 text-muted">Prescription</dt>
            <dd className="col-sm-9 py-2">
              <span className={`purchase-pill ${product.prescriptionRequired ? "purchase-pill--warning" : "purchase-pill--info"}`}>
                {product.prescriptionRequired ? "Required" : "Not required"}
              </span>
            </dd>
          </dl>
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete product"
        message={`Delete ${product.name}? It will be hidden from the active product catalog but retained in records.`}
        confirmLabel="Delete product"
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
        loading={deleting}
      />
    </section>
  );
}

export default ProductDetails;
