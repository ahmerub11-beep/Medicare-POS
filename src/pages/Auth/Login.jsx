
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Eye,
  EyeOff,
  HeartPulse,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from "lucide-react";
import api from "../../services/api";
import useAuth from "../../context/useAuth";

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await api.post("/auth/login", formData);

      login(response.data.token, response.data.user);
      navigate("/");

    } catch (err) {
      setError(
        err.response?.data?.message || "Login failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page d-flex align-items-center justify-content-center p-3 p-md-4">
      <div className="auth-card card">
        <div className="row g-0">
          <aside className="col-lg-5 auth-brand-panel p-5">
            <div className="d-flex h-100 flex-column">
              <div className="d-flex align-items-center gap-3">
                <span className="auth-brand-mark">
                  <HeartPulse size={25} aria-hidden="true" />
                </span>
                <div>
                  <div className="fw-bold fs-5">Medicare</div>
                  <div className="small text-white-50">Pharmacy management</div>
                </div>
              </div>

              <div className="my-auto py-5">
                <span className="auth-eyebrow">YOUR PHARMACY, IN SYNC</span>
                <h1 className="display-6 fw-bold mt-3 mb-3">
                  Better care starts with a clearer view.
                </h1>
                <p className="text-white-50 lh-lg mb-4">
                  Manage daily pharmacy operations with secure access to the
                  information your team needs.
                </p>
                <div className="auth-feature d-flex align-items-center gap-3 p-3">
                  <ShieldCheck className="flex-shrink-0" size={23} aria-hidden="true" />
                  <span className="small">
                    Protected access for your authorized pharmacy team
                  </span>
                </div>
              </div>

              <div className="small text-white-50">
                Secure pharmacy operations, all in one place.
              </div>
            </div>
          </aside>

          <section className="col-lg-7 p-4 p-sm-5">
            <div className="mx-auto" style={{ maxWidth: 430 }}>
              <div className="d-lg-none d-flex align-items-center gap-3 mb-5">
                <span className="auth-brand-mark text-white" style={{ background: "#176b73" }}>
                  <HeartPulse size={24} aria-hidden="true" />
                </span>
                <div>
                  <div className="fw-bold fs-5 text-dark">Medicare</div>
                  <div className="small text-muted">Pharmacy management</div>
                </div>
              </div>

              <span className="auth-eyebrow">WELCOME BACK</span>
              <h2 className="auth-form-heading fw-bold mt-2 mb-2">
                Sign in to your account
              </h2>
              <p className="text-muted mb-4">
                Enter your work credentials to continue.
              </p>

              {error && (
                <div className="alert alert-danger d-flex align-items-start gap-2" role="alert">
                  <span className="fw-bold">!</span>
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label fw-semibold" htmlFor="login-email">
                    Email address
                  </label>
                  <div className="input-group auth-input-group">
                    <span className="input-group-text border-end-0">
                      <Mail size={18} aria-hidden="true" />
                    </span>
                    <input
                      id="login-email"
                      type="email"
                      name="email"
                      className="form-control border-start-0 ps-0"
                      placeholder="Enter your email"
                      autoComplete="username"
                      value={formData.email}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="mb-4">
                  <label className="form-label fw-semibold" htmlFor="login-password">
                    Password
                  </label>
                  <div className="input-group auth-input-group">
                    <span className="input-group-text border-end-0">
                      <LockKeyhole size={18} aria-hidden="true" />
                    </span>
                    <input
                      id="login-password"
                      type={showPassword ? "text" : "password"}
                      name="password"
                      className="form-control border-start-0 border-end-0 ps-0"
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      value={formData.password}
                      onChange={handleChange}
                      required
                    />
                    <button
                      type="button"
                      className="input-group-text auth-toggle border-start-0"
                      onClick={() => setShowPassword((visible) => !visible)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? (
                        <EyeOff size={18} aria-hidden="true" />
                      ) : (
                        <Eye size={18} aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                <button type="submit" className="btn auth-submit w-100 d-flex align-items-center justify-content-center gap-2" disabled={loading}>
                  {loading ? "Signing in..." : "Sign in"}
                  {!loading && <ArrowRight size={18} aria-hidden="true" />}
                </button>
              </form>

              <div className="auth-muted-note text-center mt-4">
                <span>New to Medicare?</span>
                <Link
                  to="/auth/register"
                  className="btn btn-outline-secondary w-100 mt-3"
                >
                  Create a account
                </Link>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

export default Login;
