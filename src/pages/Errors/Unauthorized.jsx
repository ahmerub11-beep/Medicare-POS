import { Link } from "react-router-dom";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import AuthLayout from "../../components/Layout/AuthLayout";
import useAuth from "../../context/useAuth";

function Unauthorized() {
  const { isAuthenticated } = useAuth();

  return (
    <AuthLayout>
      <section className="card border-0 shadow-sm text-center p-4 p-md-5" style={{ maxWidth: 520 }}>
        <div className="d-inline-flex align-self-center align-items-center justify-content-center rounded-circle mb-3" style={{ width: 64, height: 64, color: "#176b73", backgroundColor: "#e7f2f3" }}>
          <ShieldAlert size={32} aria-hidden="true" />
        </div>
        <h1 className="h3 fw-bold">Access denied</h1>
        <p className="text-secondary mb-4">
          You do not have permission to view this page. Contact an administrator if you believe you should have access.
        </p>
        <div className="d-flex flex-column flex-sm-row justify-content-center gap-2">
          {isAuthenticated ? (
            <Link to="/" className="btn btn-primary">
              <ArrowLeft size={17} className="me-2" aria-hidden="true" />
              Return to dashboard
            </Link>
          ) : (
            <Link to="/auth/login" className="btn btn-primary">Sign in</Link>
          )}
          <Link to="/" className="btn btn-outline-secondary">Home</Link>
        </div>
      </section>
    </AuthLayout>
  );
}

export default Unauthorized;
