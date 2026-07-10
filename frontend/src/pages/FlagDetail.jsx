import { useEffect, useState, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { getFeatureFlag } from "../services/featureFlagService";
import TargetingRulePanel from "../components/ui/TargetingRulePanel";
import { FiArrowLeft, FiTag, FiCompass, FiShield, FiToggleLeft } from "react-icons/fi";

export default function FlagDetail() {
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
        <span className="ml-3 text-slate-500 text-sm font-medium">Loading flag details...</span>
      </div>
    );
  }

  if (!flag) {
    return (
      <div className="text-center p-12 bg-white rounded-2xl border border-slate-200 shadow-sm max-w-md mx-auto">
        <h2 className="text-xl font-bold text-slate-800 mb-2">Flag Not Found</h2>
        <p className="text-slate-500 mb-6">The feature flag key "{key}" could not be loaded or doesn't exist.</p>
        <Link
          to="/flags"
          className="inline-flex items-center gap-2 text-sm font-semibold text-white bg-indigo-600 px-4 py-2 rounded-xl hover:bg-indigo-700 transition-all"
        >
          <FiArrowLeft className="w-4 h-4" />
          Back to Flags
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Back Button & Breadcrumbs */}
      <div>
        <Link
          to="/flags"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700 transition-colors"
        >
          <FiArrowLeft className="w-4 h-4" />
          Back to Feature Flags
        </Link>
      </div>

      {/* Title Header with Badges */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm shadow-slate-100">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl shadow-sm">
            <FiToggleLeft className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-slate-900 font-mono tracking-tight">{flag.key}</h1>
            <p className="text-sm text-slate-500 mt-1">{flag.name || "No name configured"}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {flag.enabled ? (
            <span className="inline-flex items-center px-3.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-100">
              ● Active (Enabled)
            </span>
          ) : (
            <span className="inline-flex items-center px-3.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600 border border-slate-200">
              ○ Inactive (Disabled)
            </span>
          )}
          <span className="inline-flex items-center px-3.5 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-100 capitalize">
            Type: {flag.type}
          </span>
        </div>
      </div>

      {/* Professional Information Card Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Core Metadata Card */}
        <div className="md:col-span-2 bg-white rounded-2xl border border-slate-200/80 shadow-sm shadow-slate-100 p-6 space-y-6">
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3">
            <FiCompass className="w-5 h-5 text-indigo-600" />
            Configuration details
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
            <div>
              <span className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                Display Name
              </span>
              <span className="text-sm font-medium text-slate-800">{flag.name || "—"}</span>
            </div>

            <div>
              <span className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                Key Identifier
              </span>
              <span className="text-sm font-mono font-medium text-indigo-600 bg-indigo-50/50 px-2 py-0.5 rounded border border-indigo-100/50">
                {flag.key}
              </span>
            </div>

            <div>
              <span className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                Owner Team
              </span>
              <span className="text-sm font-medium text-slate-800">{flag.owner_team || "—"}</span>
            </div>

            <div>
              <span className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                Value Type
              </span>
              <span className="text-sm font-medium text-slate-800 capitalize">{flag.type}</span>
            </div>

            <div className="sm:col-span-2">
              <span className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                Description
              </span>
              <p className="text-sm text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                {flag.description || "No description provided for this feature flag."}
              </p>
            </div>
          </div>
        </div>

        {/* State/Fallback Card */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm shadow-slate-100 p-6 flex flex-col justify-between space-y-6">
          <div>
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3">
              <FiShield className="w-5 h-5 text-indigo-600" />
              State & Fallback
            </h2>

            <div className="space-y-4 mt-5">
              <div>
                <span className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                  Default Value
                </span>
                <div className="inline-flex items-center gap-2 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200 font-mono text-sm text-slate-700">
                  <FiTag className="w-4 h-4 text-slate-400" />
                  {String(flag.default_value)}
                </div>
              </div>

              <div>
                <span className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                  Status
                </span>
                <span
                  className={`text-sm font-semibold inline-block ${
                    flag.enabled ? "text-emerald-600" : "text-slate-500"
                  }`}
                >
                  {flag.enabled ? "Evaluating Target Rules" : "Always returning default value"}
                </span>
              </div>
            </div>
          </div>

          <div className="text-xs text-slate-400 border-t border-slate-100 pt-4">
            Created in Environment ID: {flag.environment_id}
          </div>
        </div>
      </div>

      {/* Target Panel Area (renders User Targeting and Rollout Percentage in cards) */}
      <TargetingRulePanel flag={flag} onFlagUpdated={loadFlag} />
    </div>
  );
}