import { FiCheck, FiRefreshCw, FiClock, FiLayers } from "react-icons/fi";
import { useTranslation } from "react-i18next";

export default function CleanupTable({
  candidates = [],
  onReview,
  isReviewingId = null,
}) {
  const { t, i18n } = useTranslation();

  const formatDate = (dateStr) => {
    if (!dateStr) return "—";
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString(i18n.language || "en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch (e) {
      return dateStr;
    }
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-slate-100 text-xs font-semibold text-slate-400 uppercase bg-slate-50/30">
            <th className="px-6 py-4">{t("featureFlags.flagName")}</th>
            <th className="px-6 py-4">{t("dashboard.tableHeaderReason")}</th>
            <th className="px-6 py-4">{t("dashboard.tableHeaderDaysInState")}</th>
            <th className="px-6 py-4">{t("dashboard.tableHeaderEnvironment")}</th>
            <th className="px-6 py-4">{t("dashboard.tableHeaderCreatedDate")}</th>
            <th className="px-6 py-4 text-right">{t("dashboard.tableHeaderAction")}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {candidates.map((candidate) => {
            const isFullyRolledOut = candidate.reason === "FULLY_ROLLED_OUT";
            const isFullyDisabled = candidate.reason === "FULLY_DISABLED";

            return (
              <tr
                key={candidate.id}
                className="hover:bg-slate-50/50 transition-colors duration-150"
              >
                {/* Feature Flag Name & Key */}
                <td className="px-6 py-4">
                  <div className="flex flex-col">
                    <span className="font-semibold text-slate-800 text-sm">
                      {candidate.flagName || t("dashboard.unknownFlag")}
                    </span>
                    <span className="text-xs text-slate-400 font-mono mt-0.5">
                      {candidate.flagKey || `ID: ${candidate.feature_flag_id}`}
                    </span>
                  </div>
                </td>

                {/* Reason Badge */}
                <td className="px-6 py-4">
                  {isFullyRolledOut ? (
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-100">
                      {t("dashboard.fullyRolledOut")}
                    </span>
                  ) : isFullyDisabled ? (
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-100">
                      {t("dashboard.fullyDisabled")}
                    </span>
                  ) : (
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-50 text-slate-600 border border-slate-200">
                      {candidate.reason}
                    </span>
                  )}
                </td>

                {/* Days in State */}
                <td className="px-6 py-4">
                  <div className="flex items-center gap-1.5 text-slate-600 text-sm">
                    <FiClock className="w-4 h-4 text-slate-400" />
                    <span>{candidate.days_in_state} {t("dashboard.days")}</span>
                  </div>
                </td>

                {/* Environment */}
                <td className="px-6 py-4">
                  <div className="flex items-center gap-1.5 text-slate-500 text-sm">
                    <FiLayers className="w-4 h-4 text-slate-400" />
                    <span>{candidate.environmentName || "—"}</span>
                  </div>
                </td>

                {/* Created Date */}
                <td className="px-6 py-4 text-slate-500 text-sm">
                  {formatDate(candidate.created_at)}
                </td>

                {/* Action button */}
                <td className="px-6 py-4 text-right">
                  {candidate.reviewed ? (
                    <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-100 select-none">
                      <FiCheck className="w-3.5 h-3.5" />
                      {t("dashboard.reviewed")}
                    </span>
                  ) : (
                    <button
                      onClick={() => onReview(candidate.id)}
                      disabled={isReviewingId !== null}
                      className="inline-flex items-center justify-center text-xs font-bold text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-200 px-3.5 py-1.5 rounded-lg shadow-sm transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isReviewingId === candidate.id ? (
                        <FiRefreshCw className="w-3.5 h-3.5 animate-spin mr-1.5" />
                      ) : null}
                      <span>{t("dashboard.reviewButton")}</span>
                    </button>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
