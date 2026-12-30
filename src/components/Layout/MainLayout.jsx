import { useState } from "react";
import { Outlet } from "react-router-dom";
import Footer from "./Footer";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";

function MainLayout({
  children,
  notifications = [],
  onMarkRead,
  onMarkAllRead,
  onNotificationClick,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="app-shell d-flex min-vh-100 bg-light">
      <div className="sidebar-desktop d-none d-lg-block flex-shrink-0">
        <Sidebar />
      </div>
      {sidebarOpen && (
        <>
          <button
            type="button"
            className="sidebar-backdrop d-lg-none position-fixed top-0 start-0 w-100 h-100 border-0"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation"
          />
          <div className="sidebar-drawer d-lg-none position-fixed top-0 start-0 h-100">
            <Sidebar onNavigate={() => setSidebarOpen(false)} onClose={() => setSidebarOpen(false)} />
          </div>
        </>
      )}
      <div className="app-main-column d-flex flex-column flex-grow-1 min-vh-100">
        <Navbar
          onMenuClick={() => setSidebarOpen((open) => !open)}
          notifications={notifications}
          onMarkRead={onMarkRead}
          onMarkAllRead={onMarkAllRead}
          onNotificationClick={onNotificationClick}
        />
        <main className="app-main flex-grow-1">
          {children || <Outlet />}
        </main>
        <Footer />
      </div>
    </div>
  );
}

export default MainLayout;
