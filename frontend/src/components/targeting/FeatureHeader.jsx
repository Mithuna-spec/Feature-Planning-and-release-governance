import React from "react";
import { FiEdit2, FiCalendar, FiCpu } from "react-icons/fi";

export default function FeatureHeader({ flag, environmentName, onEditClick }) {
  // Format datetime nicely
  const formatDateTime = (dateStr) => {
    if (!dateStr) return "—";
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch (e) {
      return dateStr;
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
      {/* Name, Key, Status, Edit Button */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 border-b border-slate-100 pb-5">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">
              {flag?.name || "No Name"}
            </h2>
            <span className="font-mono text-xs font-semibold text-slate-500 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded">
              {flag?.key}
            </span>
            {flag?.enabled ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                ACTIVE
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-500 border border-slate-200">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
                INACTIVE
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 max-w-3xl leading-relaxed">
            {flag?.description || "No description provided for this feature flag."}
          </p>
        </div>

        <button
          onClick={onEditClick}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors shadow-xs shrink-0 cursor-pointer self-start"
        >
          <FiEdit2 className="w-3.5 h-3.5" />
          Edit Feature
        </button>
      </div>

      {/* Grid of properties */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-6 pt-5">
        <div className="space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            Environment
          </span>
          <span className="text-xs font-semibold text-slate-750">
            {environmentName}
          </span>
        </div>

        <div className="space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            Owner Team
          </span>
          <span className="text-xs font-semibold text-slate-750">
            {flag?.owner_team || "—"}
          </span>
        </div>

        <div className="space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            Flag Type
          </span>
          <span className="text-xs font-semibold text-slate-750 capitalize">
            {flag?.type}
          </span>
        </div>

        <div className="space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            Default Value
          </span>
          <span className="text-xs font-mono font-bold text-slate-800 bg-slate-50 border border-slate-200 px-2 py-0.5 rounded">
            {String(flag?.default_value)}
          </span>
        </div>

        <div className="space-y-1 col-span-2 md:col-span-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            Timeline
          </span>
          <div className="text-[10px] text-slate-500 space-y-0.5">
            <div className="flex items-center gap-1">
              <FiCalendar className="shrink-0" />
              <span>Created: {formatDateTime(flag?.created_at).split(",")[0]}</span>
            </div>
            <div className="flex items-center gap-1">
              <FiCalendar className="shrink-0" />
              <span>Updated: {formatDateTime(flag?.updated_at).split(",")[0]}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
