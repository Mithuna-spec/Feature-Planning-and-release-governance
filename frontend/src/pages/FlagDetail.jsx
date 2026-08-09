import { useEffect, useState, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { getFeatureFlag } from "../services/featureFlagService";
import TargetingOverview from "../components/targeting/TargetingOverview";
import { FiArrowLeft } from "react-icons/fi";

export default function FlagDetail() {
  const { t } = useTranslation();
  const { key } = useParams();

  const [flag, setFlag] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadFlag = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getFeatureFlag(key);
      setFlag(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [key]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadFlag();
  }, [loadFlag]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
        <span className="ml-3 text-slate-500 text-sm font-medium">{t("featureFlags.loadingFlagDetails")}</span>
      </div>
    );
  }

  if (!flag) {
    return (
      <div className="text-center p-12 bg-white rounded-2xl border border-slate-200 shadow-sm max-w-md mx-auto">
        <h2 className="text-xl font-bold text-slate-800 mb-2">{t("featureFlags.flagNotFound")}</h2>
        <p className="text-slate-500 mb-6">{t("featureFlags.flagNotFoundDesc", { key })}</p>
        <Link
          to="/flags"
          className="inline-flex items-center gap-2 text-sm font-semibold text-white bg-indigo-600 px-4 py-2 rounded-xl hover:bg-indigo-700 transition-all"
        >
          <FiArrowLeft className="w-4 h-4" />
          {t("featureFlags.backToFlags")}
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Back Button & Breadcrumbs */}
      <div>
        <Link
          to="/flags"
          className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-indigo-650 hover:text-indigo-700 transition-colors"
        >
          <FiArrowLeft className="w-3.5 h-3.5" />
          {t("featureFlags.backToFeatureFlags")}
        </Link>
      </div>

      {/* Redesigned Targeting Overview page */}
      <TargetingOverview flag={flag} onFlagUpdated={loadFlag} />
    </div>
  );
}