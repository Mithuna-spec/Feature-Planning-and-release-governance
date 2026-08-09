import { FiFlag, FiCheckCircle, FiXCircle, FiCheck } from "react-icons/fi";
import { useTranslation } from "react-i18next";

export default function CleanupSummaryCards({ candidates = [] }) {
  const { t } = useTranslation();
  const totalCandidates = candidates.length;
  const fullyRolledOut = candidates.filter((c) => c.reason === "FULLY_ROLLED_OUT").length;
  const fullyDisabled = candidates.filter((c) => c.reason === "FULLY_DISABLED").length;
  const reviewed = candidates.filter((c) => c.reviewed).length;

  const cards = [
    {
      label: t("dashboard.totalCandidates"),
      value: totalCandidates,
      colorClass: "text-slate-800",
      iconClass: "bg-indigo-50 text-indigo-600",
      icon: FiFlag,
    },
    {
      label: t("dashboard.fullyRolledOut"),
      value: fullyRolledOut,
      colorClass: "text-emerald-600",
      iconClass: "bg-emerald-50 text-emerald-600",
      icon: FiCheckCircle,
    },
    {
      label: t("dashboard.fullyDisabled"),
      value: fullyDisabled,
      colorClass: "text-rose-600",
      iconClass: "bg-rose-50 text-rose-600",
      icon: FiXCircle,
    },
    {
      label: t("dashboard.reviewed"),
      value: reviewed,
      colorClass: "text-violet-600",
      iconClass: "bg-violet-50 text-violet-600",
      icon: FiCheck,
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {cards.map((card, index) => {
        const Icon = card.icon;
        return (
          <div
            key={index}
            className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm shadow-slate-100 flex items-center justify-between transition-all duration-150"
          >
            <div className="space-y-1">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                {card.label}
              </span>
              <h3 className={`text-3xl font-bold ${card.colorClass}`}>{card.value}</h3>
            </div>
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-sm ${card.iconClass}`}>
              <Icon className="w-6 h-6" />
            </div>
          </div>
        );
      })}
    </div>
  );
}
