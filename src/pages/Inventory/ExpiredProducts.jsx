import { ArrowLeft, Info, PackageMinus } from "lucide-react";
import { Link } from "react-router-dom";
import DataTable from "../../components/Tables/DataTable";

function ExpiredProducts() {
  const columns = [
    { key: "name", title: "Product" },
    { key: "expiryDate", title: "Expiry date" },
  ];

  return (
    <section className="purchase-page">
      <Link to="/inventory" className="purchase-back-link">
        <ArrowLeft size={15} aria-hidden="true" /> Back to inventory
      </Link>

      <div className="purchase-header">
        <div className="purchase-title">
          <span className="purchase-title-icon purchase-title-icon--danger" aria-hidden="true">
            <PackageMinus size={20} />
          </span>
          <div>
            <span className="purchase-eyebrow">Expiry Tracking</span>
            <h1>Expired products</h1>
            <p className="purchase-subtitle">Products whose expiry date has passed.</p>
          </div>
        </div>
      </div>

      <div className="inventory-notice" role="status">
        <Info size={18} aria-hidden="true" />
        <span>Expiry tracking is not available because product records do not include expiry dates yet.</span>
      </div>

      <DataTable columns={columns} data={[]} rowKey="id" loading={false} emptyText="No expired-product records." />
    </section>
  );
}

export default ExpiredProducts;

