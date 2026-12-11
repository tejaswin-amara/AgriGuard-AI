import type React from "react";
import { useTranslation } from "react-i18next";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import {
  Activity,
  CircleHelp,
  ClipboardClock,
  CloudSun,
  FlaskConical,
  LayoutDashboard,
  Map as MapIcon,
  ShieldCheck,
} from "lucide-react";
import { LogoMark, StatusPill } from "./ui";

const navGroups = [
  {
    label: "Workspace",
    items: [
      { to: "/", label: "Overview", icon: LayoutDashboard, end: true },
      { to: "/farm", label: "Farm plots", icon: MapIcon },
      { to: "/insights", label: "Environmental", icon: CloudSun },
    ],
  },
  {
    label: "Analysis",
    items: [
      { to: "/soil", label: "Soil health", icon: FlaskConical },
      { to: "/disease", label: "Crop condition", icon: Activity },
      { to: "/history", label: "Advisory log", icon: ClipboardClock },
    ],
  },
  {
    label: "Governance",
    items: [
      { to: "/responsible-ai", label: "Responsible AI", icon: ShieldCheck },
      { to: "/about", label: "About platform", icon: CircleHelp },
    ],
  },
];

export const Layout: React.FC = () => {
  const { i18n } = useTranslation();
  const location = useLocation();

  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <NavLink to="/" aria-label="AgriGuard overview">
          <LogoMark />
        </NavLink>
        <div className="sidebar-section">
          {navGroups.map((group) => (
            <div key={group.label} className="sidebar-nav-group">
              <div className="sidebar-section__label">{group.label}</div>
              <nav className="sidebar-nav" aria-label={group.label}>
                {group.items.map(({ to, label, icon: Icon, end }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={end}
                    className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}
                  >
                    <span className="sidebar-link__icon"><Icon size={16} strokeWidth={1.8} /></span>
                    <span>{label}</span>
                  </NavLink>
                ))}
              </nav>
            </div>
          ))}
        </div>
        <div className="sidebar-footer">
          <div className="sidebar-status"><span className="sidebar-status__label"><i className="sidebar-status__dot" /> System status</span><StatusPill tone="ink">Online</StatusPill></div>
          <div className="sidebar-version">AGRIGUARD / v2.2</div>
        </div>
      </aside>

      <div className="app-main">
        <header className="app-topbar">
          <div className="topbar-context">
            <span>Workspace</span><span className="topbar-context__divider" /><strong>{location.pathname === "/" ? "Field overview" : location.pathname.slice(1).replaceAll("-", " ")}</strong>
          </div>
          <div className="topbar-actions">
            <span className="topbar-date">11 Dec 2026 · Local time</span>
            <label>
              <span className="sr-only">Language</span>
              <select className="language-select" onChange={(event) => i18n.changeLanguage(event.target.value)} value={i18n.language}>
                <option value="en">EN</option>
                <option value="hi">हिं</option>
                <option value="te">తె</option>
              </select>
            </label>
          </div>
        </header>
        <main className="app-content"><Outlet /></main>
      </div>
    </div>
  );
};

export default Layout;
