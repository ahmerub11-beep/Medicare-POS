import { useMemo, useState } from "react";
import DataTable from "../../components/Tables/DataTable";
import { getPurchases } from "../Purchases/purchaseStorage";
import { DateRangeFilter, ReportHeader } from "./ReportComponents";
import { filterByDateRange, formatCurrency } from "./reportUtils";

function PurchaseReport() {
  const [purchases] = useState(() => getPurchases());
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const rows = useMemo(() => filterByDateRange(purchases, "purchaseDate", from, to), [purchases, from, to]);
  const total = rows.filter((purchase) => purchase.status !== "Returned").reduce((sum, purchase) => sum + Number(purchase.total || 0), 0);
  const columns = [
    { key: "reference", title: "Reference" },
    { key: "supplier", title: "Supplier" },
    { key: "purchaseDate", title: "Date", render: (value) => value ? new Date(`${value}T00:00:00`).toLocaleDateString() : "â€”" },
    { key: "items", title: "Products", render: (items = []) => items.length },
    { key: "paymentStatus", title: "Payment status" },
    { key: "total", title: "Total", render: (value) => formatCurrency(value) },
    { key: "status", title: "Status" },
  ];

  return (
    <section className="container-fluid p-4 p-md-5" style={{ minHeight: "calc(100vh - 56px)", padding: "16px 20px", background: "#f5f7fa" }}>
      <ReportHeader title="Purchase report" description="Recorded purchases and purchase totals by date." />
      <div className="alert alert-info">Purchase records are currently saved in this browser, so this report only includes purchases stored on this device.</div>
      <DateRangeFilter from={from} to={to} onFromChange={setFrom} onToChange={setTo} />
      <div className="mb-3">Purchase total (excluding returned): <strong>{formatCurrency(total)}</strong></div>
      <DataTable columns={columns} data={rows} rowKey="id" emptyText="No purchases in this date range." />
    </section>
  );
}

export default PurchaseReport;

