import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useEnvironment } from "../context/EnvironmentContext";
import {
  getFeatureFlags,
  createFeatureFlag,
  updateFeatureFlag,
} from "../services/featureFlagService";
import FeatureFlagForm from "../components/ui/FeatureFlagForm";
import api from "../api/api";
import { FiSearch, FiEdit2, FiEye, FiPlus, FiAlertCircle, FiLoader } from "react-icons/fi";

export default function FeatureFlags() {
  const { environment } = useEnvironment();
  const environmentId = typeof environment === "number" ? environment : 2;

  const [flags, setFlags] = useState([]);
  const [environments, setEnvironments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [editingFlag, setEditingFlag] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  function timeAgo(dateString) {
    if (!dateString) return "—";
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffMs = now - date;
      const diffSec = Math.floor(diffMs / 1000);
      const diffMin = Math.floor(diffSec / 60);
      const diffHr = Math.floor(diffMin / 60);
      const diffDays = Math.floor(diffHr / 24);

      if (diffSec < 10) return "Just now";
      if (diffSec < 60) return `${diffSec} secs ago`;
      if (diffMin === 1) return "1 min ago";
      if (diffMin < 60) return `${diffMin} mins ago`;
      if (diffHr === 1) return "1 hour ago";
      if (diffHr < 24) return `${diffHr} hours ago`;
      if (diffDays === 1) return "1 day ago";
      if (diffDays < 7) return `${diffDays} days ago`;

      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
      });
    } catch (e) {
      return dateString;
    }
  }

  const getEnvBadgeStyles = (name) => {
    const lowercaseName = name?.toLowerCase() || "";
    if (lowercaseName.includes("dev")) {
      return "bg-blue-50 text-blue-700 border-blue-250";
    }
    if (lowercaseName.includes("stag")) {
      return "bg-amber-50 text-amber-700 border-amber-250";
    }
    if (lowercaseName.includes("prod")) {
      return "bg-purple-50 text-purple-700 border-purple-250";
    }
    return "bg-slate-50 text-slate-700 border-slate-250";
  };

  async function loadFlags() {
    try {
      setLoading(true);
      const data = await getFeatureFlags(environmentId);
      setFlags(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadFlags();
  }, [environmentId]);

  useEffect(() => {
    async function fetchEnvironments() {
      try {
        const response = await api.get("/environments");
        setEnvironments(response.data);
      } catch (error) {
        console.error("Error loading environments:", error);
      }
    }
    fetchEnvironments();
  }, []);

  async function handleUpdate(flag) {
    try {
      setIsSaving(true);
      await updateFeatureFlag(editingFlag.key, flag);
      setEditingFlag(null);
      await loadFlags();
    } catch (error) {
      console.error(error);
      alert(
        error.response?.data?.detail ||
        error.message ||
        "Failed to update feature flag."
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleCreate(flag) {
    try {
      setIsSaving(true);
      await createFeatureFlag(flag);
      await loadFlags();
    } catch (error) {
      console.error(error);
      alert(
        error.response?.data?.detail ||
        error.message ||
        "Failed to create feature flag."
      );
    } finally {
      setIsSaving(false);
    }
  }

  // Filter flags client-side based on search term
  const filteredFlags = flags.filter((flag) => {
    const term = searchTerm.toLowerCase();
    return (
      flag.key?.toLowerCase().includes(term) ||
      flag.name?.toLowerCase().includes(term) ||
      flag.description?.toLowerCase().includes(term) ||
      flag.owner_team?.toLowerCase().includes(term) ||
      flag.type?.toLowerCase().includes(term)
    );
  });

  if (loading && flags.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
        <span className="ml-3 text-slate-500 text-sm font-medium">Loading feature flags...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Area */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">Feature Flags</h1>
          <p className="text-sm text-slate-500 mt-1">
            Create and govern rules for feature routing and target rollouts.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Flags List Panel (Left Side - occupies 2 columns on large screen) */}
        <div className="lg:col-span-2 space-y-4 order-2 lg:order-1">
          {/* Search Box */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <FiSearch className="w-5 h-5" />
            </div>
            <input
              type="text"
              placeholder="Search by key, name, team, type..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200/80 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-200 shadow-sm"
            />
          </div>

          {/* Table Container */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm shadow-slate-100 overflow-hidden">
            <div className="max-h-[600px] overflow-y-auto relative">
              <table className="w-full text-left border-collapse">
                <thead className="sticky top-0 z-10 bg-slate-50 border-b border-slate-100 shadow-[0_1px_0_0_rgba(226,232,240,1)]">
                  <tr className="text-xs font-semibold text-slate-400 uppercase">
                    <th className="px-6 py-4">Key</th>
                    <th className="px-6 py-4">Environment</th>
                    <th className="px-6 py-4">Source</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Last Updated</th>
                    <th className="px-6 py-4">Owner Team</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {filteredFlags.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="px-6 py-12 text-center text-slate-400">
                        <div className="flex flex-col items-center justify-center gap-2">
                          <FiAlertCircle className="w-8 h-8 text-slate-300" />
                          <span className="text-sm">No feature flags match your criteria.</span>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredFlags.map((flag) => {
                      const envObj = environments.find((e) => e.id === flag.environment_id);
                      const envName = envObj ? envObj.name : `Env #${flag.environment_id}`;
                      const isCached = flag.source === "cached" || flag.cached;

                      return (
                        <tr key={flag.id} className="hover:bg-slate-50/40 transition-colors duration-150">
                          <td className="px-6 py-4">
                            <div className="font-semibold text-slate-800 text-sm font-mono">{flag.key}</div>
                            {flag.name && <div className="text-xs text-slate-400 mt-0.5">{flag.name}</div>}
                          </td>
                          <td className="px-6 py-4 text-sm">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getEnvBadgeStyles(envName)}`}>
                              {envName}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm">
                            {isCached ? (
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-755 border border-indigo-200">
                                Cached ⚡
                              </span>
                            ) : (
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-250">
                                Live
                              </span>
                            )}
                          </td>
                          <td className="px-6 py-4 text-sm">
                            {flag.enabled ? (
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-805 border border-emerald-300/40">
                                Enabled
                              </span>
                            ) : (
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-105 text-slate-655 border border-slate-205">
                                Disabled
                              </span>
                            )}
                          </td>
                          <td className="px-6 py-4 text-slate-500 text-sm font-medium">
                            {timeAgo(flag.updated_at || flag.created_at)}
                          </td>
                          <td className="px-6 py-4 text-slate-500 text-sm">{flag.owner_team || "—"}</td>
                          <td className="px-6 py-4 text-right">
                            <div className="inline-flex items-center gap-2">
                              <button
                                onClick={() => {
                                  setEditingFlag(flag);
                                  window.scrollTo({ top: 0, behavior: "smooth" });
                                }}
                                className="inline-flex items-center justify-center p-2 text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 rounded-lg transition-all"
                                title="Edit Flag"
                              >
                                <FiEdit2 className="w-4 h-4" />
                              </button>
                              <Link
                                to={`/flags/${flag.key}`}
                                className="inline-flex items-center justify-center p-2 text-slate-600 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-all"
                                title="View Targeting"
                              >
                                <FiEye className="w-4 h-4" />
                              </Link>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Create/Update Form Panel (Right Side - occupies 1 column) */}
        <div className="order-1 lg:order-2">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm shadow-slate-100 p-6">
            <div className="flex items-center justify-between mb-4 pb-4 border-b border-slate-100">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <FiPlus className="w-5 h-5 text-indigo-600" />
                {editingFlag ? "Edit Feature Flag" : "New Feature Flag"}
              </h2>
              {editingFlag && (
                <button
                  onClick={() => setEditingFlag(null)}
                  className="text-xs text-slate-400 hover:text-slate-600 font-semibold"
                >
                  Cancel Edit
                </button>
              )}
            </div>
            <FeatureFlagForm
              onCreate={handleCreate}
              onUpdate={handleUpdate}
              editingFlag={editingFlag}
              environmentId={environmentId}
              isSaving={isSaving}
            />
          </div>
        </div>
      </div>
    </div>
  );
}