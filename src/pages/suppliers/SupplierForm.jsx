import { Link } from "react-router-dom";

const emptySupplier = {
  name: "",
  contactPerson: "",
  email: "",
  phone: "",
  address: "",
};

const theme = {
  panel: {
    border: "1px solid #e5ecef",
    borderRadius: 12,
    background: "#fff",
    boxShadow: "0 8px 24px rgba(35, 67, 82, 0.06)",
    overflow: "hidden",
  },
  sectionHeading: {
    marginBottom: 14,
    paddingBottom: 10,
    borderBottom: "1px solid #edf1f2",
    color: "#17364b",
    fontSize: 15,
    fontWeight: 800,
  },
  label: {
    color: "#344458",
    fontSize: 12,
    fontWeight: 700,
    marginBottom: 6,
  },
  input: {
    borderColor: "#dfe7ea",
    borderRadius: 8,
    backgroundColor: "#fbfdfe",
    color: "#26384a",
    fontSize: 13,
  },
  footer: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 10,
    padding: "16px 20px",
    borderTop: "1px solid #e5ecef",
    background: "#f2f7f7",
  },
  primaryBtn: {
    minHeight: 40,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    padding: "0 16px",
    border: 0,
    borderRadius: 8,
    background: "#176b73",
    color: "#fff",
    fontSize: 13,
    fontWeight: 700,
  },
};

function SupplierForm({ initialValues = emptySupplier, submitLabel, onSubmit, saving, error }) {
  const values = { ...emptySupplier, ...initialValues };

  const handleSubmit = (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    onSubmit({
      name: String(form.get("name") || "").trim(),
      contactPerson: String(form.get("contactPerson") || "").trim(),
      email: String(form.get("email") || "").trim(),
      phone: String(form.get("phone") || "").trim(),
      address: String(form.get("address") || "").trim(),
    });
  };

  return (
    <form style={theme.panel} onSubmit={handleSubmit}>
      <div style={{ padding: "18px 20px" }}>
        {error && <div className="alert alert-danger" role="alert">{error}</div>}
        <h2 style={theme.sectionHeading}>Vendor details</h2>
        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label" style={theme.label} htmlFor="supplier-name">Supplier name</label>
            <input id="supplier-name" name="name" className="form-control" style={theme.input} defaultValue={values.name} placeholder="Company or distributor name" maxLength={120} required />
          </div>
          <div className="col-md-6">
            <label className="form-label" style={theme.label} htmlFor="supplier-contact">Contact person</label>
            <input id="supplier-contact" name="contactPerson" className="form-control" style={theme.input} defaultValue={values.contactPerson} placeholder="Representative name" maxLength={120} />
          </div>
          <div className="col-md-6">
            <label className="form-label" style={theme.label} htmlFor="supplier-email">Email</label>
            <input id="supplier-email" name="email" type="email" className="form-control" style={theme.input} defaultValue={values.email} placeholder="vendor@example.com" maxLength={160} />
          </div>
          <div className="col-md-6">
            <label className="form-label" style={theme.label} htmlFor="supplier-phone">Phone</label>
            <input id="supplier-phone" name="phone" className="form-control" style={theme.input} defaultValue={values.phone} placeholder="e.g. 0300-1234567" maxLength={40} />
          </div>
          <div className="col-12">
            <label className="form-label" style={theme.label} htmlFor="supplier-address">Address</label>
            <textarea id="supplier-address" name="address" className="form-control" style={theme.input} defaultValue={values.address} rows={3} placeholder="Warehouse or office address..." maxLength={500} />
          </div>
        </div>
      </div>
      <div style={theme.footer}>
        <Link to="/suppliers" className="btn btn-outline-secondary d-inline-flex align-items-center" style={{ minHeight: 40, borderRadius: 8 }}>
          Cancel
        </Link>
        <button type="submit" style={{ ...theme.primaryBtn, opacity: saving ? 0.75 : 1 }} disabled={saving}>
          {saving ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
}

export default SupplierForm;
