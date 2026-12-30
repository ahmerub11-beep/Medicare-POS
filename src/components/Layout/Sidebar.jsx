import {
  Boxes,
  ChartNoAxesCombined,
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  Package,
  Receipt,
  Bell,
  RotateCcw,
  WalletCards,
  ShoppingCart,
  SlidersHorizontal,
  Truck,
  Users,
  X,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import useAuth from "../../context/useAuth";
import { normalizeRole } from "../../utils/roles";

const links = [
  { to: "/", label: "Dashboard", Icon: LayoutDashboard },
  { to: "/pos", label: "Sales", Icon: ShoppingCart },
  { to: "/purchases", label: "Purchase", Icon: Truck },
  { to: "/inventory", label: "Inventory", Icon: ClipboardList },
  { to: "/products", label: "Products", Icon: Package },
  { to: "/customers", label: "Customers", Icon: Users },
  { to: "/suppliers", label: "Suppliers", Icon: Truck },
  { to: "/payments", label: "Accounting", Icon: CreditCard },
  { to: "/reports", label: "Reports", Icon: ChartNoAxesCombined },
  { to: "/categories", label: "Master Data", Icon: Boxes },
  { to: "/users", label: "User Management", Icon: Users },
  { to: "/settings", label: "Settings", Icon: SlidersHorizontal },
];

const managerLinks = [
  { to: "/", label: "Dashboard", Icon: LayoutDashboard },
  { to: "/pos", label: "POS / Sales", Icon: ShoppingCart },
  { to: "/products", label: "Products", Icon: Package },
  { to: "/inventory", label: "Inventory", Icon: ClipboardList },
  { to: "/purchases", label: "Purchases", Icon: Truck },
  { to: "/customers", label: "Customers", Icon: Users },
  { to: "/suppliers", label: "Suppliers", Icon: Truck },
  { to: "/expenses", label: "Expenses", Icon: Receipt },
  { to: "/reports", label: "Reports", Icon: ChartNoAxesCombined },
  { to: "/users", label: "Staff Management", Icon: Users },
  { to: "/notifications", label: "Notifications", Icon: Bell },
];

function Sidebar({ onNavigate, onClose }) {
  const { user } = useAuth();
  const role = normalizeRole(user?.role);
  const staffLinks = [
    { to: "/", label: "Dashboard", Icon: LayoutDashboard },
    { to: "/pos", label: "New Sale", Icon: ShoppingCart },
    { to: "/pos/history", label: "My Sales", Icon: Receipt },
    { to: "/products", label: "Products / Stock", Icon: Package },
    { to: "/customers", label: "Customers", Icon: Users },
    { to: "/payments", label: "Customer Payments", Icon: WalletCards },
    { to: "/pos/returns", label: "Sales Returns", Icon: RotateCcw },
    { to: "/notifications", label: "Notifications", Icon: Bell },
  ];
  const allowedLinks = role === "staff"
    ? staffLinks
    : role === "manager"
      ? managerLinks
      : links;

  return (
    <aside className="pharmacy-sidebar d-flex flex-column flex-shrink-0 bg-white border-end">
      <div className="pharmacy-brand-row d-flex align-items-center justify-content-between">
        <NavLink
          to="/"
          onClick={onNavigate}
          className="pharmacy-brand d-flex align-items-center gap-2 text-decoration-none text-dark"
        >
          <span className="brand-mark" aria-hidden="true">
            <span className="brand-cross">+</span>
          </span>
          <span>
            <strong>Pharmacy</strong>
            <small>Management System</small>
          </span>
        </NavLink>
        {onClose && (
          <button
            type="button"
            className="sidebar-close-button d-lg-none"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={18} aria-hidden="true" />
          </button>
        )}
      </div>
      <nav className="sidebar-nav nav nav-pills flex-column">
        {allowedLinks.map(({ to, label, Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            className={({ isActive }) =>
              `nav-link d-flex align-items-center ${isActive ? "active" : "text-dark"}`
            }
          >
            <Icon size={18} aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-promo mt-auto">
        <div className="promo-icon">+</div>
        <strong>Pharmacy ERP</strong>
        <span>Smart, Secure, Efficient.</span>
        <small>All-in-One Solution</small>
      </div>
    </aside>
  );
}

export default Sidebar;
