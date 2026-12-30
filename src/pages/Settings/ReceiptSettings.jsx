import { useState } from "react";
import { useBrowserSetting } from "./settingsStorage";

function ReceiptSettings() {
  const [settings, setSettings, save, storageError] = useBrowserSetting("receipt");
  const [message, setMessage] = useState("");
  const update = (field, value) => setSettings({ ...settings, [field]: value });

  const handleSubmit = (event) => {
    event.preventDefault();
    setMessage(save(settings) ? "Receipt settings saved in this browser." : "");
  };

  return (
    <div className="card border-0 shadow-sm" style={{ border: "1px solid #edf0f2", borderRadius: 8, background: "#fff", boxShadow: "0 4px 16px rgba(30,55,75,.05)" }}>
      <form onSubmit={handleSubmit}>
        <div className="card-body">
          <h2 className="h5 fw-bold mb-1">Receipt preferences</h2>
          <p className="text-secondary mb-4">Configure receipt text and optional details. These preferences are stored locally.</p>
          {storageError && <div className="alert alert-danger" role="alert">{storageError}</div>}
          {message && <div className="alert alert-success" role="status">{message}</div>}
          <div className="mb-3">
            <label className="form-label" htmlFor="receipt-heading">Receipt heading</label>
            <input id="receipt-heading" className="form-control" value={settings.heading} maxLength={120} onChange={(event) => update("heading", event.target.value)} />
          </div>
          <div className="mb-3">
            <label className="form-label" htmlFor="receipt-footer">Footer message</label>
            <textarea id="receipt-footer" className="form-control" rows={3} maxLength={300} value={settings.footer} onChange={(event) => update("footer", event.target.value)} />
          </div>
          <div className="form-check mb-2">
            <input id="receipt-contact" className="form-check-input" type="checkbox" checked={settings.showContact} onChange={(event) => update("showContact", event.target.checked)} />
            <label className="form-check-label" htmlFor="receipt-contact">Show pharmacy contact details</label>
          </div>
          <div className="form-check">
            <input id="receipt-tax" className="form-check-input" type="checkbox" checked={settings.showTax} onChange={(event) => update("showTax", event.target.checked)} />
            <label className="form-check-label" htmlFor="receipt-tax">Show tax details</label>
          </div>
        </div>
        <div className="card-footer bg-white text-end"><button className="btn btn-success" type="submit">Save receipt settings</button></div>
      </form>
    </div>
  );
}

export default ReceiptSettings;

