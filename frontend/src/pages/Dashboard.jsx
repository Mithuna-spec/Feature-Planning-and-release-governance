import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useEnvironment } from "../context/EnvironmentContext";
import { getFeatureFlags } from "../services/featureFlagService";
import api from "../api/api";
import { FiFlag, FiCheckCircle, FiXCircle, FiLayers, FiArrowRight } from "react-icons/fi";

export default function Dashboard() {
  const { environment } = useEnvironment();
  const environmentId = typeof environment === "number" ? environment : 2;

  const [flags, setFlags] = useState([]);
  const [environmentsCount, setEnvironmentsCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, [environmentId]);

  async function loadDashboardData() {
    try {
      setLoading(true);
      // Fetch flags for selected environment
      const flagData = await getFeatureFlags(environmentId);
      setFlags(flagData);

      // Fetch environments to display count
      const envRes = await api.get("/environments");
      setEnvironmentsCount(envRes.data.length);
    } catch (error) {
      console.error("Error loading dashboard data:", error);
    } finally {
      setLoading(false);
    }
  }

  const totalFlags = flags.length;
  const enabledFlags = flags.filter((f) => f.enabled).length;
  const disabledFlags = flags.filter((f) => !f.enabled).length;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
        <span className="ml-3 text-slate-500 text-sm font-medium">Loading dashboard metrics...</span>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">Dashboard</h1>
        <p className="text-sm text-slate-500 mt-1">
          Overview of feature flags, deployment status, and environments.
        </p>
      </div>

      {/* Metrics Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total Flags Card */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm shadow-slate-100 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Flags</span>
            <h3 className="text-3xl font-bold text-slate-800">{totalFlags}</h3>
          </div>
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shadow-sm">
            <FiFlag className="w-6 h-6" />
          </div>
        </div>

        {/* Enabled Flags Card */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm shadow-slate-100 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Enabled Flags</span>
            <h3 className="text-3xl font-bold text-emerald-600">{enabledFlags}</h3>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shadow-sm">
            <FiCheckCircle className="w-6 h-6" />
          </div>
        </div>

        {/* Disabled Flags Card */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm shadow-slate-100 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Disabled Flags</span>
            <h3 className="text-3xl font-bold text-slate-600">{disabledFlags}</h3>
          </div>
          <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center shadow-sm">
            <FiXCircle className="w-6 h-6" />
          </div>
        </div>

        {/* Environments Card */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm shadow-slate-100 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Environments</span>
            <h3 className="text-3xl font-bold text-violet-600">{environmentsCount}</h3>
          </div>
          <div className="w-12 h-12 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center shadow-sm">
            <FiLayers className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Recent Feature Flags Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm shadow-slate-100 overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div>
            <h2 className="text-lg font-bold text-slate-800">Recent Feature Flags</h2>
            <p className="text-xs text-slate-500 mt-0.5">Flags currently active in the selected environment</p>
          </div>
          <Link
            to="/flags"
            className="flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700 transition-colors duration-150"
          >
            Manage Flags
            <FiArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {flags.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-slate-400 text-sm">No feature flags found for this environment.</p>
            <Link
              to="/flags"
              className="mt-3 inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 transition-all shadow-sm"
            >
              Create first flag
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-xs font-semibold text-slate-400 uppercase bg-slate-50/30">
                  <th className="px-6 py-3.5">Key</th>
                  <th className="px-6 py-3.5">Name</th>
                  <th className="px-6 py-3.5">Type</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5">Owner Team</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {flags.slice(0, 5).map((flag) => (
                  <tr key={flag.id} className="hover:bg-slate-50/50 transition-colors duration-150">
                    <td className="px-6 py-4 font-semibold text-slate-800 text-sm">{flag.key}</td>
                    <td className="px-6 py-4 text-slate-600 text-sm">{flag.name}</td>
                    <td className="px-6 py-4 text-slate-500 text-sm">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
                        {flag.type}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      {flag.enabled ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-100">
                          Enabled
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 border border-slate-200">
                          Disabled
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-slate-500 text-sm">{flag.owner_team}</td>
                    <td className="px-6 py-4 text-right">
                      <Link
                        to={`/flags/${flag.key}`}
                        className="inline-flex items-center justify-center text-xs font-bold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-lg transition-all"
                      >
                        View Flag
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}