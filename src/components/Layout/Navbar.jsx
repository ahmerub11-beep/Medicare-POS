import { ChevronDown, Menu, Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { NotificationBell } from "../Notifications";
import useAuth from "../../context/useAuth";
import { formatRole } from "../../utils/roles";

function Navbar({
  onMenuClick,
  notifications = [],
  onMarkRead,
  onMarkAllRead,
  onNotificationClick,
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);

  useEffect(() => {
    if (!profileOpen) return undefined;

    const closeProfile = (event) => {
      if (!profileRef.current?.contains(event.target)) setProfileOpen(false);
    };
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setProfileOpen(false);
    };

    document.addEventListener("pointerdown", closeProfile);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeProfile);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [profileOpen]);

  const handleSearch = (event) => {
    event.preventDefault();
    const search = query.trim();
    navigate(search ? `/products?search=${encodeURIComponent(search)}` : "/products");
  };

  return (
    <header className="dashboard-navbar navbar bg-white border-bottom">
      <button
        type="button"
        className="menu-button d-lg-none"
        onClick={onMenuClick}
        aria-label="Toggle navigation"
      >
        <Menu size={19} aria-hidden="true" />
      </button>
      <form className="navbar-search ms-auto" onSubmit={handleSearch}>
        <input
          type="search"
          placeholder="Search medicine..."
          aria-label="Search products"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <button type="submit" className="navbar-search-submit" aria-label="Search products">
          <Search size={15} aria-hidden="true" />
        </button>
      </form>
      <div className="navbar-actions d-flex align-items-center flex-shrink-0">
        <NotificationBell
          notifications={notifications}
          onMarkRead={onMarkRead}
          onMarkAllRead={onMarkAllRead}
          onNotificationClick={onNotificationClick}
        />
        <div className="position-relative" ref={profileRef}>
          <button
            type="button"
            className="navbar-profile d-flex align-items-center"
            onClick={() => setProfileOpen((open) => !open)}
            aria-label="Open profile menu"
            aria-expanded={profileOpen}
          >
            <div className="profile-avatar">{(user?.name || "A").charAt(0)}</div>
            <div className="profile-copy d-none d-sm-block">
              <strong>{user?.name || "Admin"}</strong>
              <span>{formatRole(user?.role)}</span>
            </div>
            <ChevronDown size={12} aria-hidden="true" />
          </button>
          {profileOpen && (
            <div className="profile-dropdown position-absolute end-0 mt-2">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  navigate("/settings/profile");
                }}
              >
                Profile settings
              </button>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  logout();
                  navigate("/auth/login");
                }}
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;
