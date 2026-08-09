import { FiTrendingUp, FiTrendingDown } from "react-icons/fi";

export default function StatCard({
  title,
  value,
  icon: Icon,
  color = "indigo",
  loading = false,
  trend = null,
  footer = null,
}) {
  const colorClasses = {
    indigo: {
      bg: "bg-indigo-50 text-indigo-600 border-indigo-100",
      text: "text-indigo-600",
    },
    emerald: {
      bg: "bg-emerald-50 text-emerald-600 border-emerald-100",
      text: "text-emerald-600",
    },
    amber: {
      bg: "bg-amber-50 text-amber-600 border-amber-100",
      text: "text-amber-600",
    },
    rose: {
      bg: "bg-rose-50 text-rose-600 border-rose-100",
      text: "text-rose-600",
    },
    violet: {
      bg: "bg-violet-50 text-violet-600 border-violet-100",
      text: "text-violet-600",
    },
    slate: {
      bg: "bg-slate-50 text-slate-600 border-slate-100",
      text: "text-slate-600",
    },
  };

  const scheme = colorClasses[color] || colorClasses.slate;

  if (loading) {
    return (
      <div className="bg-white p-6 rounded-2xl border border-slate-200/85 shadow-xs flex flex-col justify-between h-[110px] w-full animate-pulse select-none">
        <div className="flex justify-between items-start">
          <div className="space-y-2">
            <div className="h-3 w-20 bg-slate-200 rounded" />
            <div className="h-6 w-16 bg-slate-200 rounded" />
          </div>
          <div className="w-10 h-10 bg-slate-200 rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200/85 shadow-xs hover:shadow-md transition-all duration-200 flex items-center justify-between h-[110px] w-full group">
      <div className="space-y-1">
        <span className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider block">
          {title}
        </span>
        <div className="flex items-baseline gap-2">
          <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight leading-none">
            {value}
          </h3>
          {trend && (
            <span
              className={`inline-flex items-center gap-0.5 text-[10px] font-bold ${
                trend.type === "success" ? "text-emerald-600" : "text-rose-600"
              }`}
            >
              {trend.type === "success" ? (
                <FiTrendingUp className="w-3 h-3" />
              ) : (
                <FiTrendingDown className="w-3 h-3" />
              )}
              {trend.label}
            </span>
          )}
        </div>
        {footer && <div className="text-[10px] text-slate-400 font-medium">{footer}</div>}
      </div>
      {Icon && (
        <div
          className={`w-12 h-12 rounded-xl border flex items-center justify-center shrink-0 shadow-xs transition-transform duration-200 group-hover:scale-105 ${scheme.bg}`}
        >
          <Icon className="w-6 h-6" />
        </div>
      )}
    </div>
  );
}
