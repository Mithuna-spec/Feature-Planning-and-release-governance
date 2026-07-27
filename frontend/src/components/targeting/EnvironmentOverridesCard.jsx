import React, { useState } from "react";
import { FiPlus, FiEdit2, FiTrash2, FiX, FiLoader, FiAlertCircle } from "react-icons/fi";

export default function EnvironmentOverridesCard({
  flag,
  environments = [],
  overrides = [],
  onAddOverride,
  onUpdateOverride,
  onDeleteOverride,
  isBusy,
}) {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedOverride, setSelectedOverride] = useState(null);

  // Loading / deletion states
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  // Form states
  const [addEnvId, setAddEnvId] = useState("");
  const [addValue, setAddValue] = useState("true");
  const [editValue, setEditValue] = useState("true");
  const [editEnabled, setEditEnabled] = useState(true);

  React.useEffect(() => {
    if (!isBusy) {
      setSubmitting(false);
      setDeletingId(null);
    }
  }, [isBusy]);

  React.useEffect(() => {
    if (!isBusy && submitting) {
      setIsAddModalOpen(false);
      setIsEditModalOpen(false);
    }
  }, [isBusy, submitting]);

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

  // Determine which environments can be overridden (exclude those that already have overrides)
  const overriddenEnvIds = new Set(overrides.map((o) => o.environment_id));
  const availableEnvironments = environments.filter((e) => !overriddenEnvIds.has(e.id));

  const handleOpenAddModal = () => {
    if (availableEnvironments.length > 0) {
      setAddEnvId(String(availableEnvironments[0].id));
    } else {
      setAddEnvId("");
    }
    setAddValue("true");
    setIsAddModalOpen(true);
  };

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!addEnvId) return;
    setSubmitting(true);
    onAddOverride({
      feature_flag_id: flag.id,
      environment_id: Number(addEnvId),
      override_value: addValue === "true",
      enabled: true,
    });
  };

  const handleOpenEditModal = (override) => {
    setSelectedOverride(override);
    setEditValue(String(override.override_value));
    setEditEnabled(override.enabled);
    setIsEditModalOpen(true);
  };

  const handleEditSubmit = (e) => {
    e.preventDefault();
    if (!selectedOverride) return;
    setSubmitting(true);
    onUpdateOverride(selectedOverride.id, {
      override_value: editValue === "true",
      enabled: editEnabled,
    });
  };

  const handleDeleteClick = (id) => {
    setDeletingId(id);
    onDeleteOverride(id);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-4 mb-5 select-none">
        <div>
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
            2. Environment Overrides
          </h3>
          <p className="text-xs text-slate-400 font-medium mt-1">
            Override flag value for specific environments.
          </p>
        </div>

        <button
          onClick={handleOpenAddModal}
          disabled={isBusy || availableEnvironments.length === 0}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold transition-all cursor-pointer disabled:opacity-50 shadow-sm"
        >
          <FiPlus className="w-3.5 h-3.5" />
          Add Override
        </button>
      </div>

      {/* Table listing environment overrides */}
      <div className="border border-slate-250 rounded-xl overflow-hidden bg-white shadow-xs">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/70 text-[10px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200 select-none">
              <th className="px-5 py-3">Environment</th>
              <th className="px-5 py-3">Override Value</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3">Last Updated</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {overrides.length === 0 ? (
              <tr>
                <td colSpan="5" className="px-5 py-10 text-center text-slate-400">
                  <div className="flex flex-col items-center justify-center gap-2 select-none">
                    <FiAlertCircle className="w-6 h-6 text-slate-300" />
                    <span className="text-xs font-medium">No environment overrides configured</span>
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
                  <td className="px-5 py-3.5 text-right space-x-1">
                    <button
                      onClick={() => handleOpenEditModal(override)}
                      disabled={isBusy || deletingId !== null}
                      className="inline-flex items-center justify-center p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all cursor-pointer border border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
                      title="Edit override"
                    >
                      <FiEdit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteClick(override.id)}
                      disabled={isBusy || deletingId !== null}
                      className="inline-flex items-center justify-center p-1.5 text-slate-400 hover:text-red-650 hover:bg-red-50 rounded-lg transition-all cursor-pointer border border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
                      title="Delete override"
                    >
                      {deletingId === override.id ? (
                        <FiLoader className="w-3.5 h-3.5 animate-spin text-red-500" />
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
      </div>

      {/* Add Override Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-xl shadow-xl max-w-md w-full overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between select-none">
              <h3 className="text-xs font-bold uppercase text-slate-805 tracking-wider">
                Add Environment Override
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 rounded-md text-slate-400 hover:text-slate-655 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <FiX className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="p-5 space-y-4">
              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide select-none">
                  Environment
                </label>
                <select
                  value={addEnvId}
                  onChange={(e) => setAddEnvId(e.target.value)}
                  required
                  disabled={isBusy}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-semibold cursor-pointer disabled:opacity-50"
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
                  value={addValue}
                  onChange={(e) => setAddValue(e.target.value)}
                  disabled={isBusy}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-semibold cursor-pointer disabled:opacity-50"
                >
                  <option value="true">True (Enabled)</option>
                  <option value="false">False (Disabled)</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 mt-5">
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold text-slate-655 hover:bg-slate-50 transition-colors cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isBusy || !addEnvId}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold transition-all cursor-pointer disabled:opacity-50"
                >
                  {isBusy && <FiLoader className="w-3.5 h-3.5 animate-spin mr-1 text-white" />}
                  <span>{isBusy ? "Adding..." : "Add Override"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Override Modal */}
      {isEditModalOpen && selectedOverride && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-xl shadow-xl max-w-md w-full overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between select-none">
              <h3 className="text-xs font-bold uppercase text-slate-805 tracking-wider">
                Edit Override: {getEnvName(selectedOverride.environment_id)}
              </h3>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="p-1 rounded-md text-slate-400 hover:text-slate-655 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <FiX className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="p-5 space-y-4">
              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide select-none">
                  Override Value
                </label>
                <select
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  disabled={isBusy}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-semibold cursor-pointer disabled:opacity-50"
                >
                  <option value="true">True (Enabled)</option>
                  <option value="false">False (Disabled)</option>
                </select>
              </div>

              <div className="flex items-center gap-2 select-none pt-1">
                <input
                  type="checkbox"
                  id="edit-override-enabled"
                  checked={editEnabled}
                  onChange={(e) => setEditEnabled(e.target.checked)}
                  disabled={isBusy}
                  className="w-3.5 h-3.5 accent-indigo-600 cursor-pointer disabled:opacity-50"
                />
                <label
                  htmlFor="edit-override-enabled"
                  className="text-xs font-bold text-slate-700 cursor-pointer select-none"
                >
                  Active Override Status
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 mt-5">
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold text-slate-655 hover:bg-slate-50 transition-colors cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isBusy}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold transition-all cursor-pointer disabled:opacity-50"
                >
                  {isBusy && <FiLoader className="w-3.5 h-3.5 animate-spin mr-1 text-white" />}
                  <span>{isBusy ? "Saving..." : "Save Override"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
