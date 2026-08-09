import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  FiGrid,
  FiToggleLeft,
  FiBarChart2,
  FiActivity,
  FiLayers,
  FiChevronLeft,
  FiChevronRight,
} from "react-icons/fi";

const NAV_ITEMS = [
  { path: "/dashboard", labelKey: "sidebar.dashboard", icon: FiGrid },
  { path: "/feature-flags", labelKey: "sidebar.featureFlags", icon: FiToggleLeft },
  { path: "/analytics", labelKey: "sidebar.analytics", icon: FiBarChart2 },
  { path: "/audit-logs", labelKey: "sidebar.auditLogs", icon: FiActivity },
  { path: "/environments", labelKey: "sidebar.environments", icon: FiLayers },
];

export default function Sidebar({ isOpen, onClose }) {
  const { t } = useTranslation();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  // Load collapsible state from LocalStorage on mount
  useEffect(() => {
    const savedState = localStorage.getItem("featuregov-sidebar");
    if (savedState === "true") {
      setCollapsed(true);
    }
  }, []);

  const toggleCollapse = () => {
    const nextState = !collapsed;
    setCollapsed(nextState);
    localStorage.setItem("featuregov-sidebar", String(nextState));
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs lg:hidden transition-opacity duration-300"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 flex flex-col bg-slate-900 text-slate-300 border-r border-slate-800 transition-all duration-200 ease-in-out lg:translate-x-0 lg:static ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        } ${collapsed ? "w-20" : "w-64"}`}
      >
        {/* Brand Header */}
        <div
          className={`flex items-center h-16 border-b border-slate-800 gap-3 shrink-0 relative ${
            collapsed ? "justify-center px-2" : "px-6"
          }`}
        >
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-indigo-600 text-white font-black text-lg shadow-lg shadow-indigo-600/35 shrink-0 select-none">
            F
          </div>
          {!collapsed && (
            <div className="animate-fade-in select-none">
              <h1 className="font-extrabold text-white text-base leading-none tracking-tight">
                FeatureGov
              </h1>
              <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block mt-0.5">
                {t("sidebar.governancePlatform")}
              </span>
            </div>
          )}

          {/* Toggle button on desktop */}
          <button
            onClick={toggleCollapse}
            className="hidden lg:flex absolute -right-3.5 top-1/2 -translate-y-1/2 items-center justify-center w-7 h-7 bg-slate-850 hover:bg-slate-800 border border-slate-700 text-slate-400 hover:text-white rounded-full transition-all cursor-pointer shadow-md select-none"
            aria-label="Collapse Sidebar"
          >
            {collapsed ? <FiChevronRight className="w-4 h-4" /> : <FiChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-3 py-6 space-y-2 overflow-y-auto scrollbar-none">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.path === "/dashboard"
                ? location.pathname === "/dashboard"
                : location.pathname.startsWith(item.path) ||
                  (item.path === "/feature-flags" && location.pathname.startsWith("/flags"));

            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={`flex items-center gap-3 px-3 py-3 text-sm font-semibold rounded-xl transition-all duration-150 relative group ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/10"
                    : "hover:bg-slate-800/40 hover:text-slate-100 text-slate-400"
                } ${collapsed ? "justify-center" : ""}`}
              >
                {/* Active indicator bar */}
                {isActive && (
                  <span className="absolute left-0 top-3 bottom-3 w-1 bg-white rounded-r-full" />
                )}

                <Icon
                  className={`w-5 h-5 shrink-0 transition-transform duration-150 group-hover:scale-105 ${
                    isActive ? "text-white" : "text-slate-400 group-hover:text-slate-200"
                  }`}
                />

                {!collapsed && <span className="truncate animate-fade-in">{t(item.labelKey)}</span>}

                {/* Collapsed Tooltip */}
                {collapsed && (
                  <div className="absolute left-20 bg-slate-950 border border-slate-800 text-[10px] font-bold text-white px-2.5 py-1.5 rounded-lg shadow-lg pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 z-50 whitespace-nowrap uppercase tracking-wider select-none">
                    {t(item.labelKey)}
                  </div>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-slate-800 text-center shrink-0">
          <p className="text-[10px] text-slate-500 font-bold font-mono tracking-wider">
            {collapsed ? "V1.2" : t("sidebar.stableVersion")}
          </p>
        </div>
      </aside>
    </>
  );
}
