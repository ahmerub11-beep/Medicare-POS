import { openDatePicker } from "../../utils/datePicker";

export function DateRangeFilter({ from, to, onFromChange, onToChange }) {
  return (
    <div
      className="row g-2 mb-3"
      style={{
        border: "1px solid #edf0f2",
        borderRadius: 8,
        background: "#fff",
        margin: "0 0 12px",
        padding: 12,
        boxShadow: "0 4px 16px rgba(30,55,75,.04)",
      }}
    >
      <div className="col-sm-4 col-md-3">
        <label className="form-label small mb-1" htmlFor="report-from">From</label>
        <input
          id="report-from"
          type="date"
          className="form-control"
          value={from}
          onClick={(event) => openDatePicker(event.currentTarget)}
          onChange={(event) => onFromChange(event.target.value)}
        />
      </div>
      <div className="col-sm-4 col-md-3">
        <label className="form-label small mb-1" htmlFor="report-to">To</label>
        <input
          id="report-to"
          type="date"
          className="form-control"
          value={to}
          onClick={(event) => openDatePicker(event.currentTarget)}
          onChange={(event) => onToChange(event.target.value)}
        />
      </div>
    </div>
  );
}

export function ReportHeader({ title, description }) {
  return (
    <div
      className="mb-4"
      style={{
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "space-between",
        minHeight: 48,
      }}
    >
      <div>
        <h1 style={{ margin: 0, color: "#26384a", fontSize: 18, fontWeight: 750 }}>{title}</h1>
        <p className="text-muted mb-0" style={{ marginTop: 5, fontSize: 12 }}>{description}</p>
      </div>
    </div>
  );
}
