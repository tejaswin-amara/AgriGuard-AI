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
import type React from "react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { healthService } from "../services/api";
import { LogoMark, StatusPill } from "./ui";

const navGroups = [
  {
    key: "workspace",
    items: [
      { to: "/", key: "overview", icon: LayoutDashboard, end: true },
      { to: "/farm", key: "farmPlots", icon: MapIcon, end: false },
      { to: "/insights", key: "environmental", icon: CloudSun, end: false },
    ],
  },
  {
    key: "analysis",
    items: [
      { to: "/soil", key: "soilHealth", icon: FlaskConical, end: false },
      { to: "/disease", key: "cropCondition", icon: Activity, end: false },
      { to: "/history", key: "advisoryLog", icon: ClipboardClock, end: false },
    ],
  },
  {
    key: "governance",
    items: [
      {
        to: "/responsible-ai",
        key: "responsibleAI",
        icon: ShieldCheck,
        end: false,
      },
      { to: "/about", key: "aboutPlatform", icon: CircleHelp, end: false },
    ],
  },
] as const;

function isAbortError(error: unknown) {
  return error instanceof DOMException && error.name === "AbortError";
}

export const Layout: React.FC = () => {
  const { i18n, t } = useTranslation();
  const location = useLocation();
  const [apiStatus, setApiStatus] = useState<
    "loading" | "healthy" | "degraded" | "unavailable"
  >("loading");

  useEffect(() => {
    const controller = new AbortController();
    healthService
      .getHealth({ signal: controller.signal })
      .then((health) => setApiStatus(health.status))
      .catch((error) => {
        if (!isAbortError(error)) setApiStatus("unavailable");
      });
    return () => controller.abort();
  }, []);

  const statusLabel = {
    loading: t("status.checking"),
    healthy: t("status.healthy"),
    degraded: t("status.degraded"),
    unavailable: t("status.unavailable"),
  }[apiStatus];
  const statusTone =
    apiStatus === "healthy"
      ? "good"
      : apiStatus === "degraded"
        ? "warning"
        : apiStatus === "unavailable"
          ? "danger"
          : "neutral";
  const dateLabel = new Intl.DateTimeFormat(i18n.language || undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date());

  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <NavLink to="/" aria-label={t("nav.overview")}>
          <LogoMark />
        </NavLink>
        <div className="sidebar-section">
          {navGroups.map((group) => (
            <div key={group.key} className="sidebar-nav-group">
              <div className="sidebar-section__label">
                {t(`navGroups.${group.key}`)}
              </div>
              <nav
                className="sidebar-nav"
                aria-label={t(`navGroups.${group.key}`)}
              >
                {group.items.map(({ to, key, icon: Icon, end }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={end}
                    aria-label={t(`nav.${key}`)}
                    className={({ isActive }) =>
                      `sidebar-link ${isActive ? "active" : ""}`
                    }
                  >
                    <span className="sidebar-link__icon">
                      <Icon size={16} strokeWidth={1.8} aria-hidden="true" />
                    </span>
                    <span>{t(`nav.${key}`)}</span>
                  </NavLink>
                ))}
              </nav>
            </div>
          ))}
        </div>
        <div className="sidebar-footer">
          <div className="sidebar-status">
            <span className="sidebar-status__label">
              <i
                className={`sidebar-status__dot sidebar-status__dot--${statusTone}`}
              />{" "}
              {t("status.apiLabel")}
            </span>
            <StatusPill tone={statusTone}>{statusLabel}</StatusPill>
          </div>
          <div className="sidebar-version">AGRIGUARD / v2.2</div>
        </div>
      </aside>

      <div className="app-main">
        <header className="app-topbar">
          <div className="topbar-context">
            <span>{t("shell.workspace")}</span>
            <span className="topbar-context__divider" />
            <strong>
              {location.pathname === "/"
                ? t("shell.fieldOverview")
                : location.pathname.slice(1).replaceAll("-", " ")}
            </strong>
          </div>
          <div className="topbar-actions">
            <span className="topbar-date">{dateLabel}</span>
            <label>
              <span className="sr-only">{t("shell.language")}</span>
              <select
                className="language-select"
                onChange={(event) => i18n.changeLanguage(event.target.value)}
                value={i18n.language}
              >
                <option value="en">EN</option>
                <option value="hi">हिं</option>
                <option value="te">తె</option>
              </select>
            </label>
          </div>
        </header>
        <main className="app-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
