import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { FiActivity, FiTrendingUp, FiClock, FiCpu } from "react-icons/fi";
import { getFlagAnalytics } from "../../services/analyticsService";

export default function FlagMetricsTab({ flagId }) {
  const { t, i18n } = useTranslation();
  const [daysFilter, setDaysFilter] = useState(30);
  // Get current timestamp once on mount to keep render pure and avoid impure function checks
  const [now] = useState(() => Date.now());

  // Fetch flag evaluations analytics
  const {
    data: analyticsData = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["flagAnalytics", flagId],
    queryFn: () => getFlagAnalytics(flagId),
    enabled: !!flagId,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-650" />
        <span className="ml-3 text-slate-500 text-sm font-medium">{t("analytics.loadingAnalytics")}</span>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="p-6 bg-rose-50 border border-rose-250 text-rose-800 rounded-xl text-center font-semibold text-sm">
        {t("analytics.unableToLoad")}
      </div>
    );
  }

  if (analyticsData.length === 0) {
    return (
      <div className="p-12 text-center text-slate-400 font-semibold border-2 border-dashed border-slate-200 rounded-2xl bg-white select-none">
        {t("analytics.noAnalyticsYet")}
      </div>
    );
  }

  // Filter dataset client-side based on mount time
  const filteredData = analyticsData.filter((item) => {
    const bucketTime = new Date(item.hour_bucket).getTime();
    const cutoffTime = now - daysFilter * 24 * 60 * 60 * 1000;
    return bucketTime >= cutoffTime;
  });

  // Calculate statistics from the filtered dataset
  const totalEvaluations = filteredData.reduce((sum, item) => sum + item.count, 0);

  const maxEvaluationsPerHour = filteredData.length > 0
    ? Math.max(...filteredData.map((item) => item.count))
    : 0;

  const uniqueDays = new Set(
    filteredData.map((item) => new Date(item.hour_bucket).toDateString())
  );
  const avgEvaluationsPerDay = uniqueDays.size > 0
    ? (totalEvaluations / uniqueDays.size).toFixed(1)
    : "0.0";

  const latestBucket = filteredData.reduce((latest, item) => {
    if (!latest) return item.hour_bucket;
    return new Date(item.hour_bucket) > new Date(latest) ? item.hour_bucket : latest;
  }, null);

  const formattedLastHour = latestBucket
    ? new Date(latestBucket).toLocaleDateString(i18n.language || "en-US", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      })
    : "—";

  // Recharts X-axis tick date formatter
  const formatXAxis = (tickItem) => {
    if (!tickItem) return "";
    try {
      const date = new Date(tickItem);
      return date.toLocaleDateString(i18n.language || "en-US", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      });
    } catch {
      return tickItem;
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Evaluation Summary Card & Filters */}
      <div className="flex flex-col md:flex-row gap-5 items-start md:items-center justify-between bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
        <div className="space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block select-none">
            {t("analytics.evaluationCountTitle")}
          </span>
          <span className="text-xl font-bold text-slate-805 leading-snug">
            {t("analytics.evaluationCount", { count: totalEvaluations })}
          </span>
        </div>

        {/* Time Filters */}
        <div className="flex items-center gap-2 select-none">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            {t("analytics.timeRangeLabel")}
          </span>
          <div className="flex items-center gap-1.5">
            {[7, 30, 90].map((days) => (
              <button
                key={days}
                onClick={() => setDaysFilter(days)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                  daysFilter === days
                    ? "bg-indigo-50 border-indigo-200 text-indigo-700 font-extrabold shadow-sm"
                    : "bg-white border-slate-200 text-slate-500 hover:bg-slate-50"
                }`}
              >
                {days}D
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 2. Metrics Chart Card */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
        <div className="border-b border-slate-100 pb-3 mb-2">
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider select-none">
            {t("analytics.rolloutPreviewLabel")}
          </h3>
          <p className="text-[11px] text-slate-400 font-medium select-none">
            {t("analytics.rolloutTargetLabel")}
          </p>
        </div>

        {filteredData.length === 0 ? (
          <div className="h-64 flex items-center justify-center text-slate-400 font-semibold text-xs border border-dashed border-slate-150 rounded-xl select-none">
            {t("analytics.noEvaluationsInRange")}
          </div>
        ) : (
          <div className="h-72 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={filteredData}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis
                  dataKey="hour_bucket"
                  tickFormatter={formatXAxis}
                  stroke="#94a3b8"
                  fontSize={10}
                  tickLine={false}
                  axisLine={{ stroke: "#e2e8f0" }}
                />
                <YAxis
                  stroke="#94a3b8"
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                  allowDecimals={false}
                />
                <Tooltip
                  cursor={{ fill: "#f8fafc" }}
                  contentStyle={{
                    backgroundColor: "#ffffff",
                    border: "1px solid #e2e8f0",
                    borderRadius: "12px",
                    boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.05)",
                    padding: "8px 12px",
                  }}
                  labelStyle={{
                    fontWeight: "bold",
                    color: "#1e293b",
                    marginBottom: "4px",
                  }}
                  itemStyle={{
                    color: "#4f46e5",
                    fontSize: "11px",
                    fontWeight: "semibold",
                  }}
                  labelFormatter={(label) => {
                    try {
                      return new Date(label).toLocaleString(i18n.language || "en-US", {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                        hour12: false,
                      });
                    } catch {
                      return label;
                    }
                  }}
                />
                <Bar name={t("analytics.count", "count")} dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* 3. Statistics Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Average evaluations/day */}
        <div className="bg-white p-6 rounded-xl border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block select-none">
              {t("analytics.avgEvaluationsPerDay")}
            </span>
            <h3 className="text-xl font-bold text-slate-805 font-mono">{avgEvaluationsPerDay}</h3>
            <span className="text-[9px] text-slate-400 font-semibold block mt-0.5 select-none">
              {t("analytics.basedOnActiveDays")}
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <FiTrendingUp className="w-5 h-5" />
          </div>
        </div>

        {/* Maximum evaluations in one hour */}
        <div className="bg-white p-6 rounded-xl border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block select-none">
              {t("analytics.maxEvaluationsPerHour")}
            </span>
            <h3 className="text-xl font-bold text-slate-805 font-mono">{maxEvaluationsPerHour}</h3>
            <span className="text-[9px] text-slate-400 font-semibold block mt-0.5 select-none">
              {t("analytics.peakHourlyEvaluations")}
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <FiCpu className="w-5 h-5" />
          </div>
        </div>

        {/* Last evaluated hour */}
        <div className="bg-white p-6 rounded-xl border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block select-none">
              {t("analytics.lastEvaluatedHour")}
            </span>
            <h3 className="text-xs font-bold text-slate-805 leading-snug">{formattedLastHour}</h3>
            <span className="text-[9px] text-slate-400 font-semibold block mt-0.5 select-none">
              {t("analytics.latestRecordedActivity")}
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-655 flex items-center justify-center shrink-0">
            <FiClock className="w-5 h-5" />
          </div>
        </div>

        {/* Total evaluations count */}
        <div className="bg-white p-6 rounded-xl border border-slate-205 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block select-none">
              {t("analytics.totalEvaluations")}
            </span>
            <h3 className="text-xl font-bold text-slate-805 font-mono">{totalEvaluations}</h3>
            <span className="text-[9px] text-slate-400 font-semibold block mt-0.5 select-none">
              {t("analytics.sumInSelectedRange")}
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <FiActivity className="w-5 h-5" />
          </div>
        </div>
      </div>
    </div>
  );
}
