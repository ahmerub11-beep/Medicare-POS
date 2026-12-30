
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  HeartPulse,
  LockKeyhole,
  Mail,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import api from "../../services/api";
import useAuth from "../../context/useAuth";

function Register() {
  const { token, user: currentUser, isAuthenticated, logout, refreshUser } = useAuth();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "staff",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const isAdmin =
    isAuthenticated && ["superadmin", "manager"].includes(currentUser.role);

  useEffect(() => {
    if (!token) return;

    refreshUser().catch((requestError) => {
      if (requestError.response?.status === 401) {
        logout();
        return;
      }

      setError(
        requestError.response?.data?.message || "Unable to verify your session."
      );
    });
  }, [token, refreshUser, logout]);

  if (isAuthenticated && !isAdmin) {
    return (
      <main className="auth-page d-flex align-items-center justify-content-center p-3">
        <section className="card auth-card p-4 p-md-5 text-center" style={{ maxWidth: 480 }}>
          <div className="auth-brand-mark mx-auto mb-4 text-white" style={{ background: "#176b73" }}>
            <ShieldCheck size={25} aria-hidden="true" />
          </div>
          <span className="auth-eyebrow">RESTRICTED ACCESS</span>
          <h1 className="auth-form-heading h3 fw-bold mt-2">Admin access required</h1>
          <p className="text-muted mb-4">
            This signed-in account cannot create team accounts. Ask an
            administrator to add an account for you.
          </p>
          <Link to="/dashboard" className="btn auth-submit">
            <ArrowLeft size={17} className="me-2" aria-hidden="true" />
            Back to dashboard
          </Link>
        </section>
      </main>
    );
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      await api.post("/auth/register", {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: isAdmin ? formData.role : "staff",
      });

      setSuccess(
        isAdmin
          ? "Team account created. You can add another team member."
          : "Account created. You can now sign in."
      );
      setFormData({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
        role: "staff",
      });
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
      }
      setError(err.response?.data?.message || "Registration failed. Please try again.");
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
                <span className="auth-eyebrow">
                  {isAdmin ? "TEAM ACCESS" : "STAFF SIGN UP"}
                </span>
                <h1 className="display-6 fw-bold mt-3 mb-3">
                  {isAdmin
                    ? "Build a team you can trust."
                    : "Create your pharmacy account."}
                </h1>
                <p className="text-white-50 lh-lg mb-4">
                  {isAdmin
                    ? "Add pharmacy staff with the right level of access for their day-to-day work."
                    : "Get started with a staff account for your pharmacy workspace."}
                </p>
                <div className="auth-feature d-flex align-items-center gap-3 p-3">
                  <ShieldCheck className="flex-shrink-0" size={23} aria-hidden="true" />
                  <span className="small">
                    {isAdmin
                      ? "Accounts can only be created by an authorized administrator"
                      : "Public registration is limited to staff accounts"}
                  </span>
                </div>
              </div>

              <div className="small text-white-50">
                Account access is protected and role-based.
              </div>
            </div>
          </aside>

          <section className="col-lg-7 p-4 p-sm-5">
            <div className="mx-auto" style={{ maxWidth: 460 }}>
              <Link
                to={isAdmin ? "/dashboard" : "/auth/login"}
                className="d-inline-flex align-items-center gap-2 text-decoration-none text-muted small mb-4"
              >
                <ArrowLeft size={16} aria-hidden="true" />
                {isAdmin ? "Back to dashboard" : "Back to sign in"}
              </Link>

              <div className="d-lg-none d-flex align-items-center gap-3 mb-4">
                <span className="auth-brand-mark text-white" style={{ background: "#176b73" }}>
                  <HeartPulse size={24} aria-hidden="true" />
                </span>
                <div>
                  <div className="fw-bold fs-5 text-dark">Medicare</div>
                  <div className="small text-muted">Pharmacy management</div>
                </div>
              </div>

              <span className="auth-eyebrow">
                {isAdmin ? "TEAM MANAGEMENT" : "GET STARTED"}
              </span>
              <h2 className="auth-form-heading fw-bold mt-2 mb-2">
                {isAdmin ? "Create a team account" : "Create your account"}
              </h2>
              <p className="text-muted mb-4">
                {isAdmin
                  ? "Add a staff member to your pharmacy workspace."
                  : "Register as a staff member to join your pharmacy workspace."}
              </p>

              {error && (
                <div className="alert alert-danger" role="alert">
                  {error === "Invalid or expired token"
                    ? "Your session has expired. Please sign in again."
                    : error}
                </div>
              )}
              {success && (
                <div className="alert alert-success" role="status">
                  {success}
                  {!isAdmin && (
                    <div className="mt-2">
                      <Link to="/auth/login" className="alert-link">
                        Go to sign in
                      </Link>
                    </div>
                  )}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label fw-semibold" htmlFor="register-name">
                    Full name
                  </label>
                  <div className="input-group auth-input-group">
                    <span className="input-group-text border-end-0">
                      <UserRound size={18} aria-hidden="true" />
                    </span>
                    <input
                      id="register-name"
                      type="text"
                      name="name"
                      className="form-control border-start-0 ps-0"
                      placeholder="Enter full name"
                      autoComplete="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold" htmlFor="register-email">
                    Email address
                  </label>
                  <div className="input-group auth-input-group">
                    <span className="input-group-text border-end-0">
                      <Mail size={18} aria-hidden="true" />
                    </span>
                    <input
                      id="register-email"
                      type="email"
                      name="email"
                      className="form-control border-start-0 ps-0"
                      placeholder="name@pharmacy.com"
                      autoComplete="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold" htmlFor="register-password">
                    Password
                  </label>
                  <div className="input-group auth-input-group">
                    <span className="input-group-text border-end-0">
                      <LockKeyhole size={18} aria-hidden="true" />
                    </span>
                    <input
                      id="register-password"
                      type={showPassword ? "text" : "password"}
                      name="password"
                      className="form-control border-start-0 border-end-0 ps-0"
                      placeholder="At least 6 characters"
                      autoComplete="new-password"
                      minLength={6}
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

                <div className="mb-3">
                  <label className="form-label fw-semibold" htmlFor="register-confirm-password">
                    Confirm password
                  </label>
                  <div className="input-group auth-input-group">
                    <span className="input-group-text border-end-0">
                      <LockKeyhole size={18} aria-hidden="true" />
                    </span>
                    <input
                      id="register-confirm-password"
                      type={showConfirmPassword ? "text" : "password"}
                      name="confirmPassword"
                      className="form-control border-start-0 border-end-0 ps-0"
                      placeholder="Enter password again"
                      autoComplete="new-password"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      required
                    />
                    <button
                      type="button"
                      className="input-group-text auth-toggle border-start-0"
                      onClick={() => setShowConfirmPassword((visible) => !visible)}
                      aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={18} aria-hidden="true" />
                      ) : (
                        <Eye size={18} aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                {isAdmin ? (
                  <div className="mb-4">
                    <label className="form-label fw-semibold" htmlFor="register-role">
                      Account role
                    </label>
                    <select
                      id="register-role"
                      name="role"
                      className="form-select"
                      value={formData.role}
                      onChange={handleChange}
                    >
                      {currentUser.role === "superadmin" && (
                        <option value="manager">Manager</option>
                      )}
                      <option value="staff">Staff</option>
                    </select>
                    <div className="form-text">
                      {currentUser.role === "manager"
                        ? "Managers can create staff accounts only."
                        : "Choose the access level for this team member."}
                    </div>
                  </div>
                ) : (
                  <div className="alert alert-info mb-4">
                    Your account will be created with the <strong>Staff</strong> role.
                  </div>
                )}

                <button
                  type="submit"
                  className="btn auth-submit w-100 d-flex align-items-center justify-content-center gap-2"
                  disabled={loading}
                >
                  {loading ? "Creating account..." : "Create account"}
                  {!loading && <ArrowRight size={17} aria-hidden="true" />}
                </button>
              </form>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

export default Register;
