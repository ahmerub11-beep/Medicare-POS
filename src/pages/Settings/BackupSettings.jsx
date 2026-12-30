import { useRef, useState } from "react";
import { createSettingsBackup, restoreSettingsBackup } from "./settingsStorage";

function BackupSettings() {
  const fileInput = useRef(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleExport = () => {
    setError("");
    setMessage("");
    try {
      const backup = createSettingsBackup();
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `medicare-settings-${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      URL.revokeObjectURL(url);
      setMessage("Settings backup downloaded.");
    } catch (backupError) {
      setError(backupError.message || "Unable to create the settings backup.");
    }
  };

  const handleImport = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setError("");
    setMessage("");
    if (file.size > 1024 * 1024) {
      setError("Backup file must be 1 MB or smaller.");
      return;
    }

    try {
      const backup = JSON.parse(await file.text());
      restoreSettingsBackup(backup);
      setMessage("Settings restored in this browser. Reload this page to see the restored values.");
    } catch (importError) {
      setError(importError.message || "Unable to restore the settings backup.");
    }
  };

  return (
    <div className="card border-0 shadow-sm" style={{ border: "1px solid #edf0f2", borderRadius: 8, background: "#fff", boxShadow: "0 4px 16px rgba(30,55,75,.05)" }}>
      <div className="card-body">
        <h2 className="h5 fw-bold mb-1">Settings backup</h2>
        <p className="text-secondary">Export or restore pharmacy, receipt, and tax preferences saved in this browser. This does not back up server records, user credentials, or sales data.</p>
        {error && <div className="alert alert-danger" role="alert">{error}</div>}
        {message && <div className="alert alert-success" role="status">{message}</div>}
        <div className="d-flex flex-wrap gap-2">
          <button type="button" className="btn btn-success" onClick={handleExport}>Download settings backup</button>
          <button type="button" className="btn btn-outline-success" onClick={() => fileInput.current?.click()}>Restore from file</button>
          <input ref={fileInput} className="d-none" type="file" accept="application/json,.json" onChange={handleImport} aria-label="Choose a settings backup file" />
        </div>
      </div>
    </div>
  );
}

export default BackupSettings;

