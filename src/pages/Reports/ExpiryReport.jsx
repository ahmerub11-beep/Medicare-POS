import { Link } from "react-router-dom";
import DataTable from "../../components/Tables/DataTable";
import { ReportHeader } from "./ReportComponents";

function ExpiryReport() {
  const columns = [
    { key: "name", title: "Product" },
    { key: "expiryDate", title: "Expiry date" },
    { key: "stock", title: "Stock" },
  ];

  return (
    <section className="container-fluid p-4 p-md-5" style={{ minHeight: "calc(100vh - 56px)", padding: "16px 20px", background: "#f5f7fa" }}>
      <ReportHeader title="Expiry report" description="Expired and soon-to-expire product batches." />
      <div className="alert alert-warning">
        Expiry reporting is unavailable: product records currently have no expiry-date or batch fields.
        <Link to="/inventory/expiry-alerts" className="alert-link ms-1">View inventory expiry alerts</Link>
      </div>
      <DataTable columns={columns} data={[]} rowKey="id" emptyText="No expiry data is recorded." />
    </section>
  );
}

export default ExpiryReport;

