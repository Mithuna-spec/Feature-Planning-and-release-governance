import { useEffect, useState, useCallback } from "react";
import api from "../../services/api";
import { FiUsers, FiSliders, FiTrash2, FiPlus, FiAlertCircle, FiPercent } from "react-icons/fi";

export default function TargetingRulePanel({ flag, onFlagUpdated }) {
  const flagId = flag?.id;
  const [userId, setUserId] = useState("");
  const [rules, setRules] = useState([]);
  const [prevRolloutPercentage, setPrevRolloutPercentage] = useState(flag?.rollout_percentage);
  const [percentage, setPercentage] = useState(flag?.rollout_percentage ?? 0);
  const [savingRollout, setSavingRollout] = useState(false);

  if (flag?.rollout_percentage !== prevRolloutPercentage) {
    setPercentage(flag?.rollout_percentage ?? 0);
    setPrevRolloutPercentage(flag?.rollout_percentage);
  }

  const loadRules = useCallback(async () => {
    try {
      const userRes = await api.get(
        `/targeting-rules/flags/${flagId}/users`
      );
      setRules(userRes.data);
    } catch (err) {
      console.error(err);
    }
  }, [flagId]);

  useEffect(() => {
    if (flagId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      loadRules();
    }
  }, [flagId, loadRules]);

  async function addRule() {
    if (!userId.trim()) {
      alert("Enter User ID");
      return;
    }

    try {
      await api.post(
        `/targeting-rules/flags/${flagId}/users`,
        {
          rule_type: "user",
          target_value: userId,
          priority: 1,
          enabled: true,
        }
      );

      setUserId("");
      loadRules();
    } catch (err) {
      console.error(err);
      alert(
        err.response?.data?.detail ||
        "Failed to add rule"
      );
    }
  }

  async function deleteRule(id) {
    try {
      await api.delete(
        `/targeting-rules/${id}`
      );
      loadRules();
    } catch (err) {
      console.error(err);
      alert("Delete failed");
    }
  }

  async function saveRollout() {
    try {
      setSavingRollout(true);
      await api.put(`/flags/${flag.key}`, {
        rollout_percentage: Number(percentage),
      });
      if (onFlagUpdated) {
        await onFlagUpdated();
      }
    } catch (err) {
      console.error(err);
      alert("Unable to save rollout");
    } finally {
      setSavingRollout(false);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
      {/* User Targeting Rules Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm shadow-slate-100 p-6 flex flex-col justify-between space-y-6">
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3">
            <FiUsers className="text-indigo-600 w-5 h-5" />
            User Targeting Rules
          </h3>

          <p className="text-xs text-slate-400">
            Serve specific flag values to individual users by mapping their Unique IDs.
          </p>

          {/* Add User Rule Input Group */}
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="e.g. user-123"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              className="flex-1 px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-mono"
            />
            <button
              onClick={addRule}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 active:bg-indigo-800 transition-all shadow-sm cursor-pointer whitespace-nowrap"
            >
              <FiPlus className="w-4 h-4" />
              Add User
            </button>
          </div>

          {/* Rules Table */}
          <div className="pt-2">
            {rules.length === 0 ? (
              <div className="flex items-center gap-2 bg-slate-50 border border-slate-200/60 rounded-xl p-4 text-slate-500 text-sm">
                <FiAlertCircle className="w-5 h-5 text-slate-400 shrink-0" />
                <span>No user targeting rules defined. All users evaluate to default.</span>
              </div>
            ) : (
              <div className="border border-slate-150 rounded-xl overflow-hidden shadow-sm">
                <table className="w-full text-left border-collapse bg-white">
                  <thead>
                    <tr className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase border-b border-slate-100">
                      <th className="px-4 py-2.5">User ID</th>
                      <th className="px-4 py-2.5">Priority</th>
                      <th className="px-4 py-2.5">Enabled</th>
                      <th className="px-4 py-2.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {rules.map((rule) => (
                      <tr key={rule.id} className="hover:bg-slate-50/55 transition-colors">
                        <td className="px-4 py-3 font-mono text-slate-700 text-xs font-medium">
                          {rule.target_value}
                        </td>
                        <td className="px-4 py-3 text-slate-500 text-xs">
                          {rule.priority}
                        </td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-100">
                            Active
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            onClick={() => deleteRule(rule.id)}
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Remove Rule"
                          >
                            <FiTrash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Percentage Rollout Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm shadow-slate-100 p-6 flex flex-col justify-between space-y-6">
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3">
            <FiSliders className="text-indigo-600 w-5 h-5" />
            Percentage Rollout
          </h3>

          <p className="text-xs text-slate-400">
            Gradually release this feature to a randomized percentage of your user base.
          </p>

          <div className="pt-4 space-y-6">
            {/* Slider Input Group */}
            <div className="space-y-3">
              <div className="flex justify-between items-center text-sm font-semibold text-slate-700">
                <span>Rollout Percentage</span>
                <span className="text-indigo-600 font-mono bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-100">
                  {percentage}%
                </span>
              </div>

              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={percentage}
                  onChange={(e) => setPercentage(Number(e.target.value))}
                  className="flex-grow h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
                <div className="relative flex items-center">
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={percentage}
                    onChange={(e) => setPercentage(Math.min(100, Math.max(0, Number(e.target.value))))}
                    className="w-16 px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-center font-mono font-bold text-slate-700"
                  />
                  <span className="absolute right-2 text-slate-400 text-xs pointer-events-none">%</span>
                </div>
              </div>
            </div>

            {/* Current Active Rollout Alert */}
            {flag && (
              <div className="flex items-center gap-3 bg-indigo-50/50 border border-indigo-100/50 p-4 rounded-xl">
                <div className="p-2 bg-indigo-100 text-indigo-600 rounded-lg shadow-inner">
                  <FiPercent className="w-4 h-4" />
                </div>
                <div>
                  <span className="block text-xs font-semibold text-indigo-800">Current Rollout Active</span>
                  <span className="block text-xs text-slate-500 mt-0.5">
                    This flag evaluates to <strong>true</strong> for exactly <strong>{flag.rollout_percentage}%</strong> of traffic.
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 text-right">
          <button
            onClick={saveRollout}
            disabled={savingRollout}
            className="inline-flex items-center justify-center px-5 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 active:bg-indigo-800 transition-all shadow-sm disabled:opacity-50 cursor-pointer"
          >
            {savingRollout ? "Saving..." : "Save Rollout"}
          </button>
        </div>
      </div>
    </div>
  );
}