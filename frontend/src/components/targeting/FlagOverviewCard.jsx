import { useTranslation } from "react-i18next";

export default function FlagOverviewCard({ flag, environmentName }) {
  const { t } = useTranslation();

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
      {/* Title & Header */}
      <div className="border-b border-slate-100 pb-4 mb-5 select-none">
        <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
          {t("featureFlags.flagOverview")}
        </h3>
        <p className="text-xs text-slate-400 font-medium mt-1">
          {t("featureFlags.flagOverviewDesc")}
        </p>
      </div>

      {/* Grid of properties */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-6">
        <div className="space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            {t("common.name")}
          </span>
          <span className="text-xs font-semibold text-slate-800">
            {flag?.name || "—"}
          </span>
        </div>

        <div className="space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            {t("common.key")}
          </span>
          <span className="text-xs font-mono font-semibold text-slate-700 bg-slate-50 border border-slate-200 px-1.5 py-0.5 rounded">
            {flag?.key || "—"}
          </span>
        </div>

        <div className="space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            {t("common.type")}
          </span>
          <div>
            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-150 capitalize">
              {flag?.type || "—"}
            </span>
          </div>
        </div>

        <div className="space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            {t("common.status")}
          </span>
          <div>
            {flag?.enabled ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-150">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                {t("common.enabled")}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-150">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                {t("common.disabled")}
              </span>
            )}
          </div>
        </div>

        <div className="space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            {t("featureFlags.defaultValue")}
          </span>
          <div>
            <span className="font-mono text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-150 px-1.5 py-0.5 rounded">
              {String(flag?.default_value)}
            </span>
          </div>
        </div>

        <div className="space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            {t("featureFlags.rolloutPercentage")}
          </span>
          <span className="text-xs font-semibold text-slate-800">
            {flag?.rollout_percentage ?? 0}%
          </span>
        </div>

        <div className="space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            {t("common.owner")}
          </span>
          <span className="text-xs font-semibold text-slate-800">
            {flag?.owner_team || "—"}
          </span>
        </div>

        <div className="space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            {t("analytics.tableHeaderEnv")}
          </span>
          <span className="text-xs font-semibold text-slate-850">
            {environmentName}
          </span>
        </div>
      </div>
    </div>
  );
}
