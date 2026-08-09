import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useEnvironment } from "../context/EnvironmentContext";
import api from "../services/api";
import { FiFlag, FiCheckCircle, FiXCircle, FiLayers, FiArrowRight, FiCheck } from "react-icons/fi";
import PageHeader from "../components/common/PageHeader";
import StatCard from "../components/common/StatCard";
import DataTable from "../components/common/DataTable";
import CleanupSuggestions from "../components/dashboard/CleanupSuggestions";

export default function Dashboard() {
  const { t } = useTranslation();
  const { environment } = useEnvironment();
  const environmentId = typeof environment === "number" ? environment : 2;

  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  async function loadDashboardSummary() {
    try {
      setLoading(true);
      const res = await api.get(`/dashboard/summary?environment_id=${environmentId}`);
      setSummary(res.data);
    } catch (error) {
      console.error("Error loading dashboard summary:", error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboardSummary();
  }, [environmentId]);

  const recentFlagsColumns = [
    {
      key: "key",
      label: t("dashboard.tableHeaderKey"),
      className: "font-mono font-bold text-slate-800 text-xs sm:text-sm",
      render: (row) => row.key,
    },
    {
      key: "name",
      label: t("dashboard.tableHeaderName"),
      render: (row) => row.name,
    },
    {
      key: "type",
      label: t("dashboard.tableHeaderType"),
      render: (row) => (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 uppercase tracking-wider">
          {row.type}
        </span>
      ),
    },
    {
      key: "enabled",
      label: t("dashboard.tableHeaderStatus"),
      render: (row) =>
        row.enabled ? (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-100 uppercase tracking-wider">
            {t("common.enabled")}
          </span>
        ) : (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-650 border border-slate-200 uppercase tracking-wider">
            {t("common.disabled")}
          </span>
        ),
    },
    {
      key: "owner_team",
      label: t("dashboard.tableHeaderOwner"),
      render: (row) => row.owner_team || "—",
    },
    {
      key: "actions",
      label: t("dashboard.tableHeaderActions"),
      headerClassName: "text-right",
      className: "text-right",
      render: (row) => (
        <Link
          to={`/flags/${row.key}`}
          className="inline-flex items-center justify-center text-xs font-bold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-lg transition-all"
        >
          {t("dashboard.viewFlag")}
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <PageHeader
        title={t("sidebar.dashboard")}
        subtitle={t("dashboard.subtitle")}
        breadcrumb={`${t("navbar.breadcrumbs")} / ${t("sidebar.dashboard")}`}
      />

      {/* Metrics Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title={t("dashboard.totalFlags")}
          value={summary?.total_flags ?? 0}
          icon={FiFlag}
          color="indigo"
          loading={loading}
        />
        <StatCard
          title={t("dashboard.enabledFlags")}
          value={summary?.enabled ?? 0}
          icon={FiCheckCircle}
          color="emerald"
          loading={loading}
        />
        <StatCard
          title={t("dashboard.disabledFlags")}
          value={summary?.disabled ?? 0}
          icon={FiXCircle}
          color="slate"
          loading={loading}
        />
        <StatCard
          title={t("sidebar.environments")}
          value={summary?.environments ?? 0}
          icon={FiLayers}
          color="violet"
          loading={loading}
        />
      </div>

      {/* Recent Feature Flags & Sidebars Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Recent Feature Flags (Left Side) */}
        <div className="lg:col-span-2 space-y-4">
          <DataTable
            columns={recentFlagsColumns}
            data={summary?.recent_flags ?? []}
            loading={loading}
            emptyTitle={t("dashboard.noRecentFlags")}
            emptyDescription={t("dashboard.noRecentFlagsDesc")}
            emptyAction={
              <Link
                to="/flags"
                className="inline-flex items-center justify-center px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-all shadow-sm"
              >
                {t("dashboard.createFirstFlag")}
              </Link>
            }
            toolbar={
              <div className="flex items-center justify-between w-full">
                <div>
                  <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                    {t("dashboard.recentFlags")}
                  </h2>
                  <p className="text-xs font-semibold text-slate-400 mt-0.5 leading-normal">
                    {t("dashboard.recentFlagsDesc")}
                  </p>
                </div>
                <Link
                  to="/flags"
                  className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-700 transition-colors"
                >
                  {t("dashboard.manageFlags")}
                  <FiArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            }
          />
        </div>

        {/* Sidebar Cards (Right Side) */}
        <div className="space-y-6">
          {/* System Status Panel */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6">
            <div className="flex items-center justify-between mb-4 pb-4 border-b border-slate-100 select-none">
              <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                {t("dashboard.systemStatus")}
              </h2>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 tracking-wider">
                {t("dashboard.operational")}
              </span>
            </div>
            <div className="divide-y divide-slate-100">
              {[
                { name: "API Server", status: "Operational", key: "apiServer" },
                { name: "Redis Cache", status: "Operational", key: "redisCache" },
                { name: "PostgreSQL", status: "Operational", key: "postgres" },
                { name: "Background Worker", status: "Operational", key: "backgroundWorker" },
              ].map((item, idx) => (
                <div key={idx} className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
                  <span className="text-xs font-bold text-slate-600">{t(`dashboard.${item.key}`)}</span>
                  <div className="flex items-center gap-2">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                    <span className="text-xs font-bold text-emerald-600">{t("dashboard.operational")}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Integration Status Card */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6">
            <div className="flex items-center justify-between mb-4 pb-4 border-b border-slate-100 select-none">
              <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                {t("dashboard.integrationStatus")}
              </h2>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 tracking-wider">
                {t("dashboard.active")}
              </span>
            </div>
            <div className="space-y-2">
              {[
                { label: "User Targeting", key: "userTargeting" },
                { label: "Group Targeting", key: "groupTargeting" },
                { label: "Percentage Rollout", key: "percentageRollout" },
                { label: "Environment Overrides", key: "environmentOverrides" },
                { label: "Evaluation Endpoint", key: "evaluationEndpoint" },
                { label: "Redis Cache", key: "redisCache" },
              ].map((item, idx) => (
                <div key={idx} className="flex items-center gap-2.5 py-1 text-xs font-semibold text-slate-700">
                  <FiCheck className="text-emerald-500 w-4 h-4 shrink-0" />
                  <span>{t(`dashboard.${item.key}`)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Cleanup Suggestions Section */}
      <CleanupSuggestions />
    </div>
  );
}