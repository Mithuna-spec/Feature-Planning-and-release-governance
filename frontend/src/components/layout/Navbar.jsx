import { FiMenu } from "react-icons/fi";
import EnvironmentSwitcher from "./EnvironmentSwitcher";

export default function Navbar({ onMenuClick }) {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between h-16 px-4 md:px-6 bg-white border-b border-slate-200/80 shadow-sm shadow-slate-100/40">
      <div className="flex items-center gap-3">
        {/* Mobile menu button */}
        <button
          onClick={onMenuClick}
          className="p-2 text-slate-500 rounded-lg hover:bg-slate-100 lg:hidden focus:outline-none transition-colors duration-200"
          aria-label="Open Sidebar"
        >
          <FiMenu className="w-5 h-5" />
        </button>

        {/* Brand / Context Title */}
        <div className="flex items-center gap-2">
          <span className="hidden sm:inline-block font-semibold text-slate-800 text-base">
            Feature Governance
          </span>
          <span className="hidden sm:inline-block text-slate-300">/</span>
          <span className="text-slate-500 text-sm font-medium">Console</span>
        </div>
      </div>

      {/* Right side items */}
      <div className="flex items-center gap-4">
        {/* Environment switcher container */}
        <div className="flex items-center gap-2 bg-slate-50/80 hover:bg-slate-50 border border-slate-200/60 pl-3 pr-1 py-1 rounded-xl transition-all duration-200">
          <span className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider hidden xs:inline-block">
            Env:
          </span>
          <EnvironmentSwitcher />
        </div>

        {/* User avatar placeholder */}
        <div className="flex items-center gap-2 pl-2 border-l border-slate-200/80">
          <div className="relative w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-500 to-violet-500 text-white flex items-center justify-center font-semibold text-sm shadow-sm">
            AG
            <span className="absolute bottom-0 right-0 block w-2.5 h-2.5 rounded-full bg-green-500 ring-2 ring-white" />
          </div>
        </div>
      </div>
    </header>
  );
}