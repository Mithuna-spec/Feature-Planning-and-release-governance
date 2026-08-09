import { Link } from "react-router-dom";
import LanguageSwitcher from "../common/LanguageSwitcher";

export default function AuthHeader() {
  return (
    <div className="absolute top-6 left-6 right-6 flex items-center justify-between z-50 select-none">
      {/* Top Header Logo */}
      <Link to="/" className="flex items-center space-x-3 group">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/25 ring-1 ring-white/10 group-hover:scale-105 transition-transform duration-200">
          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>
        <span className="text-2xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-100 to-indigo-200">
          Feature<span className="text-indigo-400">Flow</span>
        </span>
      </Link>

      <LanguageSwitcher />
    </div>
  );
}
