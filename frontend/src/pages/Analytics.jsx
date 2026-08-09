import { useState, useEffect } from "react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { FiActivity, FiCpu, FiTrendingUp, FiCheckCircle, FiRefreshCw, FiAlertCircle } from "react-icons/fi";
import { useTranslation } from "react-i18next";
import api from "../services/api";
import PageHeader from "../components/common/PageHeader";
import StatCard from "../components/common/StatCard";
import DataTable from "../components/common/DataTable";

export default function Analytics() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState("all");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetchAnalytics = async (isSilent = false) => {
    try {
      if (!isSilent) setLoading(true);
      setError(false);
      const res = await api.get("/analytics/summary");
      setData(res.data);
    } catch (e) {
      console.error("Failed to load analytics summary:", e);
      setError(true);
    } finally {
      if (!isSilent) setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();

    // Auto-refresh every 30 seconds if page is visible
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") {
        fetchAnalytics(true);
      }
    }, 30000);

    // Immediate refresh on tab visibility change to visible
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        fetchAnalytics(true);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  const envColumns = [
    {
      key: "name",
      label: t("analytics.tableHeaderEnv"),
      className: "font-bold text-slate-800",
    },
    {
      key: "flags",
      label: t("analytics.activeFlagsCount"),
      className: "font-semibold text-slate-600",
    },
    {
      key: "evaluations",
      label: t("analytics.totalEvaluations"),
      className: "font-mono font-bold text-indigo-600",
      render: (row) => row.evaluations.toLocaleString(),
    },
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader title={t("sidebar.analytics")} subtitle={t("common.loading")} breadcrumb={`${t("navbar.breadcrumbs")} / ${t("sidebar.analytics")}`} />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {Array.from({ length: 4 }).map((_, i) => (
            <StatCard key={i} loading={true} />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-[350px] bg-white rounded-2xl border border-slate-200 animate-pulse" />
          <div className="h-[350px] bg-white rounded-2xl border border-slate-200 animate-pulse" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <PageHeader title={t("sidebar.analytics")} subtitle={t("analytics.subtitle")} breadcrumb={`${t("navbar.breadcrumbs")} / ${t("sidebar.analytics")}`} />
        <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center max-w-lg mx-auto space-y-4">
          <div className="p-3 bg-red-100 rounded-full inline-flex text-red-650">
            <FiAlertCircle className="w-8 h-8" />
          </div>
          <div className="space-y-1 select-none">
            <h3 className="text-sm font-bold text-red-800 uppercase tracking-wider">
              {t("common.errorOccurred")}
            </h3>
            <p className="text-xs font-semibold text-red-600">
              {t("analytics.fetchError")}
            </p>
          </div>
          <button
            onClick={() => fetchAnalytics()}
            className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer"
          >
            <FiRefreshCw className="w-3.5 h-3.5" />
            {t("analytics.retryConnection")}
          </button>
        </div>
      </div>
    );
  }

  const timelineData = data?.timeline_data || [];
  const environmentStats = data?.environment_stats || [];
  const ruleDistribution = data?.rule_distribution || [];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <PageHeader
          title={t("sidebar.analytics")}
          subtitle={t("analytics.subtitle")}
          breadcrumb={`${t("navbar.breadcrumbs")} / ${t("sidebar.analytics")}`}
        />
        <button
          onClick={() => fetchAnalytics(false)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 rounded-xl transition-all cursor-pointer shadow-xs"
        >
          <FiRefreshCw className="w-3.5 h-3.5 text-slate-400" />
          {t("common.refresh")}
        </button>
      </div>

      {/* Metrics Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title={t("analytics.evalRequests")}
          value={data?.total_evaluations?.toLocaleString() ?? "0"}
          icon={FiActivity}
          color="indigo"
          trend={{ label: t("analytics.vsYesterday"), type: "success" }}
        />
        <StatCard
          title={t("analytics.cacheHitRate")}
          value={`${data?.cache_hit_rate ?? 99.98}%`}
          icon={FiCheckCircle}
          color="emerald"
          footer={t("analytics.activeRedisCache")}
        />
        <StatCard
          title={t("analytics.avgLatency")}
          value={`${data?.average_latency ?? 1.84} ms`}
          icon={FiCpu}
          color="amber"
          footer={t("analytics.healthyLatency")}
        />
        <StatCard
          title={t("analytics.activeSdks")}
          value={data?.active_sdks ?? 0}
          icon={FiTrendingUp}
          color="violet"
          footer={t("analytics.activeClients")}
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Timeline Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200/85 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                {t("analytics.evalRequests")}
              </h2>
              <p className="text-xs font-semibold text-slate-400 mt-0.5 leading-normal">
                {t("analytics.timelineDescription")}
              </p>
            </div>
            {/* Chart toggle buttons */}
            <div className="flex bg-slate-100 p-0.5 rounded-lg text-xs font-bold shrink-0">
              <button
                onClick={() => setActiveTab("all")}
                className={`px-3 py-1.5 rounded-md transition-all duration-150 cursor-pointer ${
                  activeTab === "all" ? "bg-white text-indigo-650 shadow-xs" : "text-slate-500 hover:text-slate-700"
                }`}
              >
                {t("analytics.all")}
              </button>
              <button
                onClick={() => setActiveTab("prod")}
                className={`px-3 py-1.5 rounded-md transition-all duration-150 cursor-pointer ${
                  activeTab === "prod" ? "bg-white text-indigo-655 shadow-xs" : "text-slate-500 hover:text-slate-700"
                }`}
              >
                {t("analytics.prodOnly")}
              </button>
            </div>
          </div>

          <div className="h-80 w-full text-[10px] font-bold">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timelineData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorProd" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorStaging" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--success)" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="var(--success)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="time" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "white",
                    borderRadius: "12px",
                    border: "1px solid #e2e8f0",
                    boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.05)",
                    fontFamily: "Inter, sans-serif",
                    fontSize: "11px",
                    fontWeight: "600",
                  }}
                />
                <Legend iconType="circle" />
                {activeTab !== "prod" && (
                  <>
                    <Area
                      type="monotone"
                      dataKey="production"
                      name={t("analytics.production")}
                      stroke="var(--primary)"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#colorProd)"
                    />
                    <Area
                      type="monotone"
                      dataKey="staging"
                      name={t("analytics.staging")}
                      stroke="var(--success)"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#colorStaging)"
                    />
                  </>
                )}
                {activeTab === "prod" && (
                  <Area
                    type="monotone"
                    dataKey="production"
                    name={t("analytics.production")}
                    stroke="var(--primary)"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorProd)"
                  />
                )}
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Rule Distribution Pie Chart */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/85 shadow-xs flex flex-col justify-between">
          <div className="border-b border-slate-100 pb-3">
              <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                {t("analytics.ruleShareTitle")}
              </h2>
              <p className="text-xs font-semibold text-slate-400 mt-0.5 leading-normal">
                {t("analytics.ruleTriggerDescription")}
              </p>
          </div>

          <div className="h-48 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={ruleDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={70}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {ruleDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "white",
                    borderRadius: "12px",
                    border: "1px solid #e2e8f0",
                    fontSize: "11px",
                    fontWeight: "600",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-2 mt-4 text-xs font-bold text-slate-600">
            {ruleDistribution.map((item) => (
              <div key={item.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                  <span>{t(`analytics.rule${item.name.replace(" ", "")}`, item.name)}</span>
                </div>
                <span className="font-mono text-slate-500">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Environment Stats Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Bar Chart Visual */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200/85 shadow-xs space-y-4">
          <div className="border-b border-slate-100 pb-3">
              <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                {t("analytics.envTitle")}
              </h2>
              <p className="text-xs font-semibold text-slate-400 mt-0.5 leading-normal">
                {t("analytics.envBreakdown")}
              </p>
          </div>

          <div className="h-64 w-full text-[10px] font-bold">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={environmentStats} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "white",
                    borderRadius: "12px",
                    border: "1px solid #e2e8f0",
                    fontSize: "11px",
                    fontWeight: "600",
                  }}
                />
                <Legend iconType="circle" />
                <Bar dataKey="flags" name={t("analytics.flagsCount")} fill="var(--primary)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="evaluations" name={t("analytics.evaluationsCount")} fill="var(--success)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Tabular data */}
        <div className="w-full">
          <DataTable
            columns={envColumns}
            data={environmentStats}
            stickyHeader={false}
            emptyTitle={t("analytics.noEnvsConfigured")}
            emptyDescription={t("analytics.noEnvsConfiguredDesc")}
          />
        </div>
      </div>
    </div>
  );
}