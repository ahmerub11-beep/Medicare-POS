import { ArrowLeft, CalendarClock, Info } from "lucide-react";
import { Link } from "react-router-dom";
import DataTable from "../../components/Tables/DataTable";

function ExpiryAlerts() {
  const columns = [
    { key: "name", title: "Product" },
    { key: "expiryDate", title: "Expiry date" },
    { key: "daysRemaining", title: "Days remaining" },
  ];

  return (
    <section className="purchase-page">
      <Link to="/inventory" className="purchase-back-link">
        <ArrowLeft size={15} aria-hidden="true" /> Back to inventory
      </Link>

      <div className="purchase-header">
        <div className="purchase-title">
          <span className="purchase-title-icon purchase-title-icon--warning" aria-hidden="true">
            <CalendarClock size={20} />
          </span>
          <div>
            <span className="purchase-eyebrow">Expiry Tracking</span>
            <h1>Expiry alerts</h1>
            <p className="purchase-subtitle">Upcoming product expiries requiring attention.</p>
          </div>
        </div>
      </div>

      <div className="inventory-notice" role="status">
        <Info size={18} aria-hidden="true" />
        <span>Expiry alerts require expiry-date fields in the product API and database model.</span>
      </div>

      <DataTable columns={columns} data={[]} rowKey="id" loading={false} emptyText="No expiry alerts." />
    </section>
  );
}

export default ExpiryAlerts;

