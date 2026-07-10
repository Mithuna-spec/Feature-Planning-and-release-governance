import { Link, useLocation } from "react-router-dom";
import { FiGrid, FiToggleLeft, FiBarChart2, FiActivity, FiLayers } from "react-icons/fi";

const NAV_ITEMS = [
  { path: "/", label: "Dashboard", icon: FiGrid },
  { path: "/flags", label: "Feature Flags", icon: FiToggleLeft },
  { path: "/analytics", label: "Analytics", icon: FiBarChart2 },
  { path: "/audit-logs", label: "Audit Logs", icon: FiActivity },
  { path: "/environments", label: "Environments", icon: FiLayers },
];

export default function Sidebar({ isOpen, onClose }) {
  const location = useLocation();

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm lg:hidden transition-opacity duration-300"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 flex flex-col w-64 bg-slate-900 text-slate-300 border-r border-slate-800 transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand Header */}
        <div className="flex items-center h-16 px-6 border-b border-slate-800 gap-3">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-indigo-600 text-white font-bold text-lg shadow-lg shadow-indigo-600/30">
            F
          </div>
          <div>
            <h1 className="font-bold text-white text-base leading-none tracking-tight">
              FeatureGov
            </h1>
            <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">
              Governance Platform
            </span>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.path === "/"
                ? location.pathname === "/"
                : location.pathname.startsWith(item.path);

            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={`flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 group ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/10"
                    : "hover:bg-slate-800/60 hover:text-slate-100"
                }`}
              >
                <Icon
                  className={`w-5 h-5 transition-transform duration-200 group-hover:scale-110 ${
                    isActive ? "text-white" : "text-slate-400 group-hover:text-slate-200"
                  }`}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-slate-800 text-center">
          <p className="text-xs text-slate-500 font-medium font-mono">v1.2.0 Stable</p>
        </div>
      </aside>
    </>
  );
}
