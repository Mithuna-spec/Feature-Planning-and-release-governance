import { useEffect, useState } from "react";
import api from "../api/api";
import {
  FiLayers,
  FiCalendar,
  FiHash,
  FiClock,
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiX,
  FiAlertCircle,
  FiLoader
} from "react-icons/fi";

export default function Environments() {
  const [environments, setEnvironments] = useState([]);
  const [flags, setFlags] = useState([]);
  const [selectedFlagId, setSelectedFlagId] = useState("");
  const [overrides, setOverrides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingOverrides, setLoadingOverrides] = useState(false);

  // Modals state
  const [showAddEnvModal, setShowAddEnvModal] = useState(false);
  const [showEditEnvModal, setShowEditEnvModal] = useState(false);
  const [selectedEnv, setSelectedEnv] = useState(null);
  
  const [showAddOverrideModal, setShowAddOverrideModal] = useState(false);
  const [showEditOverrideModal, setShowEditOverrideModal] = useState(false);
  const [selectedOverride, setSelectedOverride] = useState(null);

  // Loading/Saving states
  const [isSaving, setIsSaving] = useState(false);
  const [deletingEnvId, setDeletingEnvId] = useState(null);
  const [deletingOverrideId, setDeletingOverrideId] = useState(null);

  // Form states
  const [envNameInput, setEnvNameInput] = useState("");
  const [envDescInput, setEnvDescInput] = useState("");

  const [overrideEnvId, setOverrideEnvId] = useState("");
  const [overrideValue, setOverrideValue] = useState("true");
  const [overrideEnabled, setOverrideEnabled] = useState(true);

  useEffect(() => {
    fetchInitialData();
  }, []);

  async function fetchInitialData() {
    try {
      setLoading(true);
      const envResponse = await api.get("/environments");
      setEnvironments(envResponse.data);

      const flagResponse = await api.get("/flags");
      setFlags(flagResponse.data);
    } catch (error) {
      console.error("Error fetching initial data:", error);
    } finally {
      setLoading(false);
    }
  }

  async function fetchEnvironments() {
    try {
      const response = await api.get("/environments");
      setEnvironments(response.data);
    } catch (error) {
      console.error("Error fetching environments:", error);
    }
  }

  async function fetchOverrides(flagId) {
    if (!flagId) return;
    try {
      setLoadingOverrides(true);
      const response = await api.get(`/feature-flag-overrides/flag/${flagId}`);
      setOverrides(response.data);
    } catch (error) {
      console.error("Error fetching overrides:", error);
    } finally {
      setLoadingOverrides(false);
    }
  }

  const handleFlagChange = (flagId) => {
    setSelectedFlagId(flagId);
    if (flagId) {
      fetchOverrides(flagId);
    } else {
      setOverrides([]);
    }
  };

  // Environment Actions
  const handleAddEnvSubmit = async (e) => {
    e.preventDefault();
    if (!envNameInput.trim()) return;
    try {
      setIsSaving(true);
      await api.post("/environments/", {
        name: envNameInput.trim(),
        description: envDescInput.trim() || null,
      });
      setShowAddEnvModal(false);
      setEnvNameInput("");
      setEnvDescInput("");
      fetchEnvironments();
    } catch (error) {
      console.error("Failed to create environment:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleEditEnvSubmit = async (e) => {
    e.preventDefault();
    if (!envNameInput.trim() || !selectedEnv) return;
    try {
      setIsSaving(true);
      await api.put(`/environments/${selectedEnv.id}`, {
        name: envNameInput.trim(),
        description: envDescInput.trim() || null,
      });
      setShowEditEnvModal(false);
      setSelectedEnv(null);
      setEnvNameInput("");
      setEnvDescInput("");
      fetchEnvironments();
    } catch (error) {
      console.error("Failed to update environment:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteEnv = async (envId) => {
    if (!window.confirm("Are you sure you want to delete this environment?")) return;
    try {
      setDeletingEnvId(envId);
      await api.delete(`/environments/${envId}`);
      fetchEnvironments();
    } catch (error) {
      console.error("Failed to delete environment:", error);
    } finally {
      setDeletingEnvId(null);
    }
  };

  // Override Actions
  const handleAddOverrideSubmit = async (e) => {
    e.preventDefault();
    if (!overrideEnvId || !selectedFlagId) return;
    try {
      setIsSaving(true);
      await api.post("/feature-flag-overrides/", {
        feature_flag_id: Number(selectedFlagId),
        environment_id: Number(overrideEnvId),
        override_value: overrideValue === "true",
        enabled: true,
      });
      setShowAddOverrideModal(false);
      setOverrideEnvId("");
      setOverrideValue("true");
      fetchOverrides(selectedFlagId);
    } catch (error) {
      console.error("Failed to add override:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleEditOverrideSubmit = async (e) => {
    e.preventDefault();
    if (!selectedOverride) return;
    try {
      setIsSaving(true);
      await api.put(`/feature-flag-overrides/${selectedOverride.id}`, {
        override_value: overrideValue === "true",
        enabled: overrideEnabled,
      });
      setShowEditOverrideModal(false);
      setSelectedOverride(null);
      fetchOverrides(selectedFlagId);
    } catch (error) {
      console.error("Failed to update override:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteOverride = async (overrideId) => {
    if (!window.confirm("Are you sure you want to delete this override?")) return;
    try {
      setDeletingOverrideId(overrideId);
      await api.delete(`/feature-flag-overrides/${overrideId}`);
      fetchOverrides(selectedFlagId);
    } catch (error) {
      console.error("Failed to delete override:", error);
    } finally {
      setDeletingOverrideId(null);
    }
  };

  // Date formatting helper
  const formatDateTime = (dateStr) => {
    if (!dateStr) return "—";
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch (e) {
      return dateStr;
    }
  };

  // Map environment ID to environment name
  const getEnvName = (envId) => {
    const env = environments.find((e) => e.id === envId);
    return env ? env.name : `Environment ID ${envId}`;
  };

  // Available environments for override addition
  const overriddenEnvIds = new Set(overrides.map((o) => o.environment_id));
  const availableEnvironments = environments.filter((e) => !overriddenEnvIds.has(e.id));

  const handleOpenAddOverride = () => {
    if (availableEnvironments.length > 0) {
      setOverrideEnvId(String(availableEnvironments[0].id));
    } else {
      setOverrideEnvId("");
    }
    setOverrideValue("true");
    setShowAddOverrideModal(true);
  };

  const handleOpenEditOverride = (override) => {
    setSelectedOverride(override);
    setOverrideValue(String(override.override_value));
    setOverrideEnabled(override.enabled);
    setShowEditOverrideModal(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
        <span className="ml-3 text-slate-500 text-sm font-medium">Loading environments data...</span>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 select-none pb-4 border-b border-slate-100">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
            Environment Management
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage environments and flag overrides.
          </p>
        </div>

        <button
          onClick={() => {
            setEnvNameInput("");
            setEnvDescInput("");
            setShowAddEnvModal(true);
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-sm transition-colors cursor-pointer"
        >
          <FiPlus className="w-4 h-4" />
          New Environment
        </button>
      </div>

      {/* Environments Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="px-6 py-4 bg-slate-50/70 border-b border-slate-200 select-none">
          <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider">
            Environment list
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/30 text-[10px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200 select-none">
                <th className="px-6 py-3">ID</th>
                <th className="px-6 py-3">Name</th>
                <th className="px-6 py-3">Description</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {environments.map((env) => (
                <tr key={env.id} className="hover:bg-slate-50/40 transition-colors text-sm">
                  <td className="px-6 py-4 font-mono font-semibold text-slate-400">
                    #{env.id}
                  </td>
                  <td className="px-6 py-4 font-bold text-slate-800">
                    {env.name}
                  </td>
                  <td className="px-6 py-4 text-slate-500 leading-relaxed max-w-sm truncate">
                    {env.description || "—"}
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-250">
                      Active
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right space-x-1 whitespace-nowrap">
                    <button
                      onClick={() => {
                        setSelectedEnv(env);
                        setEnvNameInput(env.name);
                        setEnvDescInput(env.description || "");
                        setShowEditEnvModal(true);
                      }}
                      disabled={isSaving || deletingEnvId !== null}
                      className="inline-flex items-center justify-center p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all cursor-pointer border border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
                      title="Edit environment"
                    >
                      <FiEdit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteEnv(env.id)}
                      disabled={isSaving || deletingEnvId !== null}
                      className="inline-flex items-center justify-center p-1.5 text-slate-400 hover:text-red-650 hover:bg-red-50 rounded-lg transition-all cursor-pointer border border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
                      title="Delete environment"
                    >
                      {deletingEnvId === env.id ? (
                        <FiLoader className="w-4 h-4 animate-spin text-red-500" />
                      ) : (
                        <FiTrash2 className="w-4 h-4" />
                      )}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Flag Override by Environment Section */}
      <div className="space-y-4 pt-4 border-t border-slate-100">
        <div>
          <h2 className="text-lg font-bold text-slate-800">
            Flag Override by Environment
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Manage flag overrides across environments directly.
          </p>
        </div>

        {/* Dropdown selectors */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
          <div className="w-full sm:w-72 space-y-1.5">
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide select-none">
              Select Flag
            </label>
            <select
              value={selectedFlagId}
              onChange={(e) => handleFlagChange(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-semibold cursor-pointer text-slate-800"
            >
              <option value="">Select Flag</option>
              {flags.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name} ({f.key})
                </option>
              ))}
            </select>
          </div>

          {selectedFlagId && (
            <div className="sm:self-end">
              <button
                onClick={handleOpenAddOverride}
                disabled={availableEnvironments.length === 0}
                className="inline-flex items-center gap-1.5 px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold cursor-pointer disabled:opacity-50 transition-colors shadow-sm"
              >
                <FiPlus className="w-3.5 h-3.5" />
                Add Override
              </button>
            </div>
          )}
        </div>

        {/* Flag Overrides Table */}
        {selectedFlagId && (
          <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-xs animate-fade-in">
            {loadingOverrides ? (
              <div className="p-12 text-center text-xs text-slate-400 flex items-center justify-center gap-2">
                <FiLoader className="w-4 h-4 animate-spin text-indigo-600" />
                Loading flag overrides...
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/70 text-[10px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200 select-none">
                    <th className="px-5 py-3">Environment</th>
                    <th className="px-5 py-3">Override Value</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Updated At</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {overrides.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="px-5 py-10 text-center text-slate-400">
                        <div className="flex flex-col items-center justify-center gap-2 select-none">
                          <FiAlertCircle className="w-6 h-6 text-slate-300" />
                          <span className="text-xs font-medium">
                            No environment overrides configured for this flag
                          </span>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    overrides.map((override) => (
                      <tr key={override.id} className="hover:bg-slate-50/40 transition-colors text-xs">
                        <td className="px-5 py-3.5 font-bold text-slate-800">
                          {getEnvName(override.environment_id)}
                        </td>
                        <td className="px-5 py-3.5">
                          {override.override_value ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              ON
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-250">
                              OFF
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-3.5">
                          {override.enabled ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                              Using Override
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-600 border border-slate-200">
                              Using Default
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-slate-500 font-medium">
                          {formatDateTime(override.updated_at)}
                        </td>
                        <td className="px-5 py-3.5 text-right space-x-1 whitespace-nowrap">
                          <button
                            onClick={() => handleOpenEditOverride(override)}
                            disabled={isSaving || deletingOverrideId !== null}
                            className="inline-flex items-center justify-center p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all cursor-pointer border border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
                            title="Edit override"
                          >
                            <FiEdit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteOverride(override.id)}
                            disabled={isSaving || deletingOverrideId !== null}
                            className="inline-flex items-center justify-center p-1.5 text-slate-400 hover:text-red-550 hover:bg-red-50 rounded-lg transition-all cursor-pointer border border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
                            title="Delete override"
                          >
                            {deletingOverrideId === override.id ? (
                              <FiLoader className="w-4 h-4 animate-spin text-red-500" />
                            ) : (
                              <FiTrash2 className="w-4 h-4" />
                            )}
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>

      {/* MODAL: New Environment */}
      {showAddEnvModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-xl shadow-xl max-w-md w-full overflow-hidden animate-fade-in">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between select-none">
              <h3 className="text-xs font-bold uppercase text-slate-800 tracking-wider">
                Create New Environment
              </h3>
              <button
                onClick={() => setShowAddEnvModal(false)}
                className="p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <FiX className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddEnvSubmit} className="p-5 space-y-4">
              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide select-none">
                  Environment Name
                </label>
                <input
                  type="text"
                  required
                  disabled={isSaving}
                  placeholder="e.g. Production"
                  value={envNameInput}
                  onChange={(e) => setEnvNameInput(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-semibold text-slate-800 disabled:opacity-50"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide select-none">
                  Description
                </label>
                <textarea
                  rows={3}
                  disabled={isSaving}
                  placeholder="Describe this environment..."
                  value={envDescInput}
                  onChange={(e) => setEnvDescInput(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-slate-800 placeholder-slate-400 disabled:opacity-50"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 mt-5">
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => setShowAddEnvModal(false)}
                  className="px-3.5 py-2 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer bg-white disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold transition-all cursor-pointer shadow-sm disabled:opacity-50"
                >
                  {isSaving && <FiLoader className="w-3.5 h-3.5 animate-spin mr-1 text-white" />}
                  <span>{isSaving ? "Creating..." : "Create"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Edit Environment */}
      {showEditEnvModal && selectedEnv && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-xl shadow-xl max-w-md w-full overflow-hidden animate-fade-in">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between select-none">
              <h3 className="text-xs font-bold uppercase text-slate-800 tracking-wider">
                Edit Environment: {selectedEnv.name}
              </h3>
              <button
                onClick={() => setShowEditEnvModal(false)}
                className="p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <FiX className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleEditEnvSubmit} className="p-5 space-y-4">
              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide select-none">
                  Environment Name
                </label>
                <input
                  type="text"
                  required
                  disabled={isSaving}
                  placeholder="e.g. Production"
                  value={envNameInput}
                  onChange={(e) => setEnvNameInput(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-semibold text-slate-800 disabled:opacity-50"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide select-none">
                  Description
                </label>
                <textarea
                  rows={3}
                  disabled={isSaving}
                  placeholder="Describe this environment..."
                  value={envDescInput}
                  onChange={(e) => setEnvDescInput(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-slate-800 placeholder-slate-400 disabled:opacity-50"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 mt-5">
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => setShowEditEnvModal(false)}
                  className="px-3.5 py-2 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer bg-white disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold transition-all cursor-pointer shadow-sm disabled:opacity-50"
                >
                  {isSaving && <FiLoader className="w-3.5 h-3.5 animate-spin mr-1 text-white" />}
                  <span>{isSaving ? "Saving..." : "Save Changes"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Add Override */}
      {showAddOverrideModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-xl shadow-xl max-w-md w-full overflow-hidden animate-fade-in">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between select-none">
              <h3 className="text-xs font-bold uppercase text-slate-800 tracking-wider">
                Add Environment Override
              </h3>
              <button
                onClick={() => setShowAddOverrideModal(false)}
                className="p-1 rounded-md text-slate-400 hover:text-slate-655 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <FiX className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddOverrideSubmit} className="p-5 space-y-4">
              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide select-none">
                  Environment
                </label>
                <select
                  value={overrideEnvId}
                  onChange={(e) => setOverrideEnvId(e.target.value)}
                  required
                  disabled={isSaving}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-semibold cursor-pointer text-slate-800 disabled:opacity-50"
                >
                  {availableEnvironments.map((env) => (
                    <option key={env.id} value={env.id}>
                      {env.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide select-none">
                  Override Value
                </label>
                <select
                  value={overrideValue}
                  onChange={(e) => setOverrideValue(e.target.value)}
                  disabled={isSaving}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-semibold cursor-pointer text-slate-800 disabled:opacity-50"
                >
                  <option value="true">True (Enabled)</option>
                  <option value="false">False (Disabled)</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 mt-5">
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => setShowAddOverrideModal(false)}
                  className="px-3.5 py-2 border border-slate-200 rounded-lg text-xs font-semibold text-slate-655 hover:bg-slate-50 transition-colors cursor-pointer bg-white disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving || !overrideEnvId}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold transition-all cursor-pointer shadow-sm disabled:opacity-50"
                >
                  {isSaving && <FiLoader className="w-3.5 h-3.5 animate-spin mr-1 text-white" />}
                  <span>{isSaving ? "Adding..." : "Add Override"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Edit Override */}
      {showEditOverrideModal && selectedOverride && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-xl shadow-xl max-w-md w-full overflow-hidden animate-fade-in">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between select-none">
              <h3 className="text-xs font-bold uppercase text-slate-800 tracking-wider">
                Edit Override: {getEnvName(selectedOverride.environment_id)}
              </h3>
              <button
                onClick={() => setShowEditOverrideModal(false)}
                className="p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <FiX className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleEditOverrideSubmit} className="p-5 space-y-4">
              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide select-none">
                  Override Value
                </label>
                <select
                  value={overrideValue}
                  onChange={(e) => setOverrideValue(e.target.value)}
                  disabled={isSaving}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-semibold cursor-pointer text-slate-800 disabled:opacity-50"
                >
                  <option value="true">True (Enabled)</option>
                  <option value="false">False (Disabled)</option>
                </select>
              </div>

              <div className="flex items-center gap-2 select-none pt-1">
                <input
                  type="checkbox"
                  id="edit-override-enabled-page"
                  checked={overrideEnabled}
                  onChange={(e) => setOverrideEnabled(e.target.checked)}
                  disabled={isSaving}
                  className="w-4 h-4 accent-indigo-600 cursor-pointer disabled:opacity-50"
                />
                <label
                  htmlFor="edit-override-enabled-page"
                  className="text-xs font-bold text-slate-700 cursor-pointer select-none"
                >
                  Active Override Status
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 mt-5">
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => setShowEditOverrideModal(false)}
                  className="px-3.5 py-2 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer bg-white disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold transition-all cursor-pointer shadow-sm disabled:opacity-50"
                >
                  {isSaving && <FiLoader className="w-3.5 h-3.5 animate-spin mr-1 text-white" />}
                  <span>{isSaving ? "Saving..." : "Save Override"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}