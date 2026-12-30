import { useState } from "react";
import { useBrowserSetting } from "./settingsStorage";

function PharmacySettings() {
  const [settings, setSettings, save, storageError] = useBrowserSetting("pharmacy");
  const [message, setMessage] = useState("");

  const update = (field, value) => setSettings({ ...settings, [field]: value });
  const handleSubmit = (event) => {
    event.preventDefault();
    setMessage(save(settings) ? "Pharmacy settings saved in this browser." : "");
  };

  return (
    <div className="card border-0 shadow-sm" style={{ border: "1px solid #edf0f2", borderRadius: 8, background: "#fff", boxShadow: "0 4px 16px rgba(30,55,75,.05)" }}>
      <form onSubmit={handleSubmit}>
        <div className="card-body">
          <h2 className="h5 fw-bold mb-1">Pharmacy details</h2>
          <p className="text-secondary mb-4">These details are saved locally in this browser.</p>
          {storageError && <div className="alert alert-danger" role="alert">{storageError}</div>}
          {message && <div className="alert alert-success" role="status">{message}</div>}
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label" htmlFor="pharmacy-name">Pharmacy name</label>
              <input id="pharmacy-name" className="form-control" value={settings.name} maxLength={120} onChange={(event) => update("name", event.target.value)} />
            </div>
            <div className="col-md-6">
              <label className="form-label" htmlFor="pharmacy-phone">Phone</label>
              <input id="pharmacy-phone" className="form-control" value={settings.phone} maxLength={40} onChange={(event) => update("phone", event.target.value)} />
            </div>
            <div className="col-md-6">
              <label className="form-label" htmlFor="pharmacy-email">Email</label>
              <input id="pharmacy-email" type="email" className="form-control" value={settings.email} maxLength={160} onChange={(event) => update("email", event.target.value)} />
            </div>
            <div className="col-md-6">
              <label className="form-label" htmlFor="pharmacy-currency">Currency code</label>
              <input id="pharmacy-currency" className="form-control text-uppercase" value={settings.currency} maxLength={3} pattern="[A-Za-z]{3}" required onChange={(event) => update("currency", event.target.value.toUpperCase())} />
              <div className="form-text">Use a three-letter currency code, for example USD.</div>
            </div>
            <div className="col-12">
              <label className="form-label" htmlFor="pharmacy-address">Address</label>
              <textarea id="pharmacy-address" className="form-control" rows={3} maxLength={500} value={settings.address} onChange={(event) => update("address", event.target.value)} />
            </div>
          </div>
        </div>
        <div className="card-footer bg-white text-end"><button className="btn btn-success" type="submit">Save pharmacy settings</button></div>
      </form>
    </div>
  );
}

export default PharmacySettings;

