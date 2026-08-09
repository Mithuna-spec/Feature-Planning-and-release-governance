import { useState, useRef, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { FiMenu, FiLogOut, FiShield } from "react-icons/fi";
import EnvironmentSwitcher from "./EnvironmentSwitcher";
import useAuth from "../../hooks/useAuth";
import LanguageSwitcher from "../common/LanguageSwitcher";

export default function Navbar({ onMenuClick }) {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const location = useLocation();

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getInitials = (name) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((word) => word[0])
      .join("")
      .toUpperCase()
      .substring(0, 2);
  };

  const getBreadcrumbContext = () => {
    const path = location.pathname;
    if (path.startsWith("/dashboard")) return t("sidebar.dashboard");
    if (path.startsWith("/analytics")) return t("sidebar.analytics");
    if (path.startsWith("/flags") || path.startsWith("/feature-flags")) {
      const parts = path.split("/").filter(Boolean);
      if (parts.length > 1) {
        return `${t("sidebar.featureFlags")} / ${parts[parts.length - 1]}`;
      }
      return t("sidebar.featureFlags");
    }
    if (path.startsWith("/audit-logs")) return t("sidebar.auditLogs");
    if (path.startsWith("/environments")) return t("sidebar.environments");
    if (path.startsWith("/targeting")) return t("featureFlags.targetingRules");
    return t("navbar.breadcrumbs");
  };

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between h-16 px-4 md:px-6 bg-white border-b border-slate-200/80 shadow-xs shrink-0 select-none">
      {/* Left side items */}
      <div className="flex items-center gap-3">
        {/* Mobile menu button */}
        <button
          onClick={onMenuClick}
          className="p-2 text-slate-500 rounded-lg hover:bg-slate-100 lg:hidden focus:outline-none transition-colors duration-150 cursor-pointer"
          aria-label="Open Sidebar"
        >
          <FiMenu className="w-5 h-5" />
        </button>

        {/* Brand / Dynamic Page Breadcrumbs */}
        <div className="flex items-center gap-2">
          <span className="hidden sm:inline-block font-extrabold text-slate-800 text-sm tracking-tight">
            {t("navbar.breadcrumbs")}
          </span>
          <span className="hidden sm:inline-block text-slate-300 text-xs">/</span>
          <span className="text-indigo-600 text-xs sm:text-sm font-bold tracking-wide transition-all">
            {getBreadcrumbContext()}
          </span>
        </div>
      </div>

      {/* Right side items (Environment Selector and User profile) */}
      <div className="flex items-center gap-4">
        {/* Environment switcher container */}
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider hidden xs:inline-block">
            {t("auditLogs.tableHeaderEnv")}:
          </span>
          <EnvironmentSwitcher />
        </div>

        {/* Language Switcher */}
        <LanguageSwitcher />

        {/* User avatar dropdown */}
        <div className="relative flex items-center pl-4 border-l border-slate-200" ref={dropdownRef}>
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center focus:outline-none cursor-pointer"
            aria-label={t("navbar.userProfile")}
          >
            <div className="relative w-8.5 h-8.5 rounded-full bg-gradient-to-tr from-indigo-500 to-violet-500 text-white flex items-center justify-center font-bold text-xs shadow-xs hover:scale-[1.03] transition-transform duration-150">
              {getInitials(user?.name)}
              <span className="absolute bottom-0 right-0 block w-2 h-2 rounded-full bg-green-500 ring-2 ring-white" />
            </div>
          </button>

          {/* User Profile dropdown panel */}
          {dropdownOpen && (
            <div className="absolute right-0 top-11 mt-2 w-64 bg-white border border-slate-200/80 rounded-xl shadow-lg py-3 z-50 divide-y divide-slate-100 animate-fade-in">
              {/* User details section */}
              <div className="px-4 pb-3 select-none">
                <div className="font-bold text-slate-800 text-sm truncate">{user?.name || t("navbar.user")}</div>
                <div className="text-slate-500 text-xs truncate mb-2">{user?.email || "user@example.com"}</div>
                <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[10px] font-bold border border-indigo-100 capitalize">
                  <FiShield className="w-3 h-3" />
                  {user?.role || t("navbar.admin")}
                </div>
              </div>

              {/* Actions section */}
              <div className="pt-2 px-2">
                <button
                  onClick={() => {
                    setDropdownOpen(false);
                    logout();
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs sm:text-sm font-bold text-red-650 hover:bg-red-50/50 rounded-lg transition-colors cursor-pointer"
                >
                  <FiLogOut className="w-4 h-4" />
                  {t("sidebar.logout")}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}