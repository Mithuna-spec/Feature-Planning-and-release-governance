import { useEffect, useState, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { FiRefreshCw, FiFlag, FiCheckCircle, FiAlertCircle } from "react-icons/fi";
import { getCleanupSuggestions, scanCleanup, markReviewed } from "../../services/cleanupService";
import api from "../../services/api";
import CleanupSummaryCards from "./CleanupSummaryCards";
import CleanupTable from "./CleanupTable";

export default function CleanupSuggestions() {
  const { t } = useTranslation();
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isScanning, setIsScanning] = useState(false);
  const [isReviewingId, setIsReviewingId] = useState(null);
  const [toasts, setToasts] = useState([]);

  // Toast notification helper
  const showToast = useCallback((message, type = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  // Fetch all necessary data and merge associations on client side
  const loadData = async (showMetricsLoading = true) => {
    if (showMetricsLoading) {
      setLoading(true);
    }
    try {
      // 1. Fetch unreviewed candidates
      const suggestions = await getCleanupSuggestions();

      // 2. Fetch all flags
      const flagsRes = await api.get("/flags/");
      const flagsList = flagsRes.data || [];

      // 3. Fetch all environments
      const envsRes = await api.get("/environments");
      const envsList = envsRes.data || [];

      // 4. Merge details
      const merged = suggestions.map((cand) => {
        const flag = flagsList.find((f) => f.id === cand.feature_flag_id);
        const env = flag ? envsList.find((e) => e.id === flag.environment_id) : null;
        return {
          ...cand,
          flagKey: flag ? flag.key : null,
          flagName: flag ? flag.name : null,
          environmentName: env ? env.name : null,
        };
      });

      setCandidates(merged);
    } catch (err) {
      console.error("Error loading cleanup data:", err);
      showToast(t("dashboard.unableToLoadCleanup"), "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData(true);
  }, []);

  // Trigger scan
  const handleScan = async () => {
    setIsScanning(true);
    try {
      await scanCleanup();
      showToast(t("dashboard.cleanupScanCompleted"), "success");
      await loadData(false);
    } catch (err) {
      console.error("Error triggering cleanup scan:", err);
      showToast(t("dashboard.cleanupScanFailed"), "error");
    } finally {
      setIsScanning(false);
    }
  };

  // Review a candidate
  const handleReview = async (candidateId) => {
    setIsReviewingId(candidateId);
    try {
      await markReviewed(candidateId);
      showToast(t("dashboard.cleanupMarkedReviewed"), "success");
      
      // Update candidate state locally to show 'Reviewed' state instantly
      setCandidates((prev) =>
        prev.map((c) => (c.id === candidateId ? { ...c, reviewed: true } : c))
      );
    } catch (err) {
      console.error("Error reviewing cleanup suggestion:", err);
      showToast(t("dashboard.cleanupMarkReviewedFailed"), "error");
    } finally {
      setIsReviewingId(null);
    }
  };

  // Skeleton Loader View
  if (loading) {
    return (
      <div className="space-y-6 pt-2">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">{t("dashboard.cleanupSuggestions")}</h2>
            <p className="text-sm text-slate-500">{t("dashboard.cleanupSuggestionsDesc")}</p>
          </div>
          <div className="w-28 h-10 bg-slate-200 rounded-xl animate-pulse"></div>
        </div>

        {/* Cards skeleton */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm animate-pulse flex items-center justify-between"
            >
              <div className="space-y-2 flex-grow pr-4">
                <div className="h-3 bg-slate-200 rounded w-24"></div>
                <div className="h-8 bg-slate-200 rounded w-12"></div>
              </div>
              <div className="w-12 h-12 rounded-xl bg-slate-200"></div>
            </div>
          ))}
        </div>

        {/* Table skeleton */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden animate-pulse">
          <div className="h-12 bg-slate-50/50 border-b border-slate-100 px-6 py-4"></div>
          <div className="p-6 space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex justify-between items-center py-2">
                <div className="space-y-2">
                  <div className="h-4 bg-slate-200 rounded w-36"></div>
                  <div className="h-3 bg-slate-200 rounded w-24"></div>
                </div>
                <div className="h-6 bg-slate-200 rounded w-20"></div>
                <div className="h-4 bg-slate-200 rounded w-16"></div>
                <div className="h-8 bg-slate-200 rounded w-16"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pt-2">
      {/* Header with scan button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">{t("dashboard.cleanupSuggestions")}</h2>
          <p className="text-sm text-slate-500 mt-0.5">
            {t("dashboard.cleanupSuggestionsDesc")}
          </p>
        </div>
        <div>
          <button
            onClick={handleScan}
            disabled={isScanning}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-850 rounded-xl transition-all shadow-sm cursor-pointer disabled:opacity-50"
          >
            <FiRefreshCw className={`w-4 h-4 ${isScanning ? "animate-spin" : ""}`} />
            <span>{t("dashboard.scanFlags")}</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <CleanupSummaryCards candidates={candidates} />

      {/* Suggestion list */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm shadow-slate-100 overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/50">
          <h3 className="text-base font-bold text-slate-800">{t("dashboard.unreviewedCandidates")}</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {t("dashboard.unreviewedCandidatesDesc")}
          </p>
        </div>

        {candidates.length === 0 ? (
          /* Empty state */
          <div className="p-12 text-center flex flex-col items-center justify-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-slate-50 text-slate-400 flex items-center justify-center border border-slate-100">
              <FiFlag className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-slate-800">{t("dashboard.noCleanupSuggestions")}</h4>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                {t("dashboard.noCleanupSuggestionsDesc")}
              </p>
            </div>
          </div>
        ) : (
          /* Suggestions Table */
          <CleanupTable
            candidates={candidates}
            onReview={handleReview}
            isReviewingId={isReviewingId}
          />
        )}
      </div>

      {/* Floating Toast Notification Container */}
      <div className="fixed bottom-5 right-5 z-55 flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`px-4 py-3 rounded-xl shadow-lg border text-sm font-semibold flex items-center gap-2.5 transition-all duration-300 transform translate-y-0 scale-100 pointer-events-auto max-w-sm bg-white ${
              t.type === "success"
                ? "border-emerald-200 text-emerald-800 bg-emerald-50/95"
                : "border-red-200 text-red-800 bg-red-50/95"
            }`}
          >
            {t.type === "success" ? (
              <FiCheckCircle className="text-emerald-500 w-5 h-5 shrink-0" />
            ) : (
              <FiAlertCircle className="text-red-500 w-5 h-5 shrink-0" />
            )}
            <span className="leading-snug">{t.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
