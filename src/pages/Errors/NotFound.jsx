import { Link } from "react-router-dom";
import { ArrowLeft, House } from "lucide-react";
import AuthLayout from "../../components/Layout/AuthLayout";

function NotFound() {
  return (
    <AuthLayout>
      <section className="card border-0 shadow-sm text-center p-4 p-md-5" style={{ maxWidth: 520 }}>
        <div className="display-1 fw-bold" style={{ color: "#176b73" }}>404</div>
        <h1 className="h3 fw-bold mt-2">Page not found</h1>
        <p className="text-secondary mb-4">The page may have moved or the address may be incorrect.</p>
        <div className="d-flex flex-column flex-sm-row justify-content-center gap-2">
          <button type="button" className="btn btn-outline-secondary" onClick={() => window.history.back()}>
            <ArrowLeft size={17} className="me-2" aria-hidden="true" />
            Go back
          </button>
          <Link to="/" className="btn btn-primary">
            <House size={17} className="me-2" aria-hidden="true" />
            Go to dashboard
          </Link>
        </div>
      </section>
    </AuthLayout>
  );
}

export default NotFound;
