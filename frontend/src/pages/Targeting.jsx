import { Link } from "react-router-dom";
import { FiArrowRight } from "react-icons/fi";

export default function Targeting() {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-8 text-center max-w-md mx-auto mt-12 space-y-4 animate-fade-in">
      <h2 className="text-xl font-bold text-slate-800">Targeting Configurations</h2>
      <p className="text-sm text-slate-500 leading-relaxed">
        Targeting rules and percentage rollouts are configured on a per-flag basis. Please choose a feature flag from the flags directory to manage its rules.
      </p>
      <div className="pt-2">
        <Link
          to="/flags"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 active:bg-indigo-800 transition-all shadow-sm cursor-pointer"
        >
          View Feature Flags
          <FiArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}