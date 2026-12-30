function Loader({ label = "Loading...", fullScreen = false }) {
  return (
    <div
      className={`d-flex align-items-center justify-content-center gap-2 ${
        fullScreen ? "min-vh-100" : "py-4"
      }`}
      role="status"
      aria-live="polite"
    >
      <span className="spinner-border spinner-border-sm text-primary" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

export default Loader;
