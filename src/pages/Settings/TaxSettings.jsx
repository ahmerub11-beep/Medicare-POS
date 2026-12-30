import { useState } from "react";
import { useBrowserSetting } from "./settingsStorage";

function TaxSettings() {
  const [settings, setSettings, save, storageError] = useBrowserSetting("tax");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const update = (field, value) => setSettings({ ...settings, [field]: value });

  const handleSubmit = (event) => {
    event.preventDefault();
    setMessage("");
    setError("");
    const rate = Number(settings.rate);
    if (!Number.isFinite(rate) || rate < 0 || rate > 100) {
      setError("Tax rate must be between 0 and 100.");
      return;
    }
    const values = { ...settings, rate };
    setMessage(save(values) ? "Tax settings saved in this browser." : "");
  };

  return (
    <div className="card border-0 shadow-sm" style={{ border: "1px solid #edf0f2", borderRadius: 8, background: "#fff", boxShadow: "0 4px 16px rgba(30,55,75,.05)" }}>
      <form onSubmit={handleSubmit}>
        <div className="card-body">
          <h2 className="h5 fw-bold mb-1">Tax configuration</h2>
          <p className="text-secondary mb-4">Save the tax settings for this browser. They are not yet applied to sales calculations.</p>
          {storageError && <div className="alert alert-danger" role="alert">{storageError}</div>}
          {error && <div className="alert alert-danger" role="alert">{error}</div>}
          {message && <div className="alert alert-success" role="status">{message}</div>}
          <div className="form-check form-switch mb-3">
            <input id="tax-enabled" className="form-check-input" type="checkbox" role="switch" checked={settings.enabled} onChange={(event) => update("enabled", event.target.checked)} />
            <label className="form-check-label" htmlFor="tax-enabled">Enable tax</label>
          </div>
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label" htmlFor="tax-name">Tax name</label>
              <input id="tax-name" className="form-control" value={settings.name} maxLength={80} required onChange={(event) => update("name", event.target.value)} />
            </div>
            <div className="col-md-6">
              <label className="form-label" htmlFor="tax-rate">Rate (%)</label>
              <input id="tax-rate" className="form-control" type="number" min="0" max="100" step="0.01" value={settings.rate} required onChange={(event) => update("rate", event.target.value)} />
            </div>
            <div className="col-md-6">
              <label className="form-label" htmlFor="tax-id">Tax registration number</label>
              <input id="tax-id" className="form-control" value={settings.taxId} maxLength={80} onChange={(event) => update("taxId", event.target.value)} />
            </div>
          </div>
        </div>
        <div className="card-footer bg-white text-end"><button className="btn btn-success" type="submit">Save tax settings</button></div>
      </form>
    </div>
  );
}

export default TaxSettings;

