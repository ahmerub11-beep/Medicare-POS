import { useState } from "react";
import useAuth from "../../context/useAuth";
import { formatRole } from "../../utils/roles";

function ProfileSettings() {
  const { user, updateUser } = useAuth();
  const [displayName, setDisplayName] = useState(user?.name || "");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    const name = displayName.trim();
    if (!name) {
      setError("Display name is required.");
      setMessage("");
      return;
    }
    if (!user) {
      setError("No signed-in profile is available.");
      setMessage("");
      return;
    }

    try {
      updateUser({ ...user, name });
      setError("");
      setMessage("Display name saved in this browser. Your server account has not been changed.");
    } catch (saveError) {
      setError(saveError.message || "Unable to save the profile.");
      setMessage("");
    }
  };

  return (
    <div className="card border-0 shadow-sm" style={{ border: "1px solid #edf0f2", borderRadius: 8, background: "#fff", boxShadow: "0 4px 16px rgba(30,55,75,.05)" }}>
      <form onSubmit={handleSubmit}>
        <div className="card-body">
          <h2 className="h5 fw-bold mb-1">Profile</h2>
          <p className="text-secondary mb-4">Update the display name shown in this browser. Account credentials are read-only here.</p>
          {error && <div className="alert alert-danger" role="alert">{error}</div>}
          {message && <div className="alert alert-success" role="status">{message}</div>}
          <div className="mb-3">
            <label className="form-label" htmlFor="profile-name">Display name</label>
            <input id="profile-name" className="form-control" value={displayName} maxLength={120} required onChange={(event) => setDisplayName(event.target.value)} />
          </div>
          <div className="mb-3">
            <label className="form-label" htmlFor="profile-email">Email</label>
            <input id="profile-email" className="form-control" value={user?.email || ""} readOnly />
          </div>
          <div>
            <label className="form-label" htmlFor="profile-role">Role</label>
            <input id="profile-role" className="form-control" value={user ? formatRole(user.role) : ""} readOnly />
          </div>
        </div>
        <div className="card-footer bg-white text-end"><button className="btn btn-success" type="submit" disabled={!user}>Save display name</button></div>
      </form>
    </div>
  );
}

export default ProfileSettings;

