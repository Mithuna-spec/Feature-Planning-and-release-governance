import { useEffect, useState, useCallback } from "react";
import api from "../../services/api";
import {
  getUserRules,
  addUserRule,
  deleteUserRule,
  bulkAddUsers,
  getGroupRules,
  addGroupRule,
  deleteGroupRule,
} from "../../services/targetingRuleService";
import {
  FiSliders,
  FiPlus,
  FiAlertCircle,
  FiPercent,
  FiGrid,
  FiLayers,
  FiChevronDown,
  FiX,
  FiLoader,
  FiCheckCircle,
} from "react-icons/fi";

export default function TargetingRulePanel({ flag, onFlagUpdated }) {
  const flagId = flag?.id;

  // Single User Whitelist State
  const [userId, setUserId] = useState("");
  const [whitelist, setWhitelist] = useState([]);
  const [loadingWhitelist, setLoadingWhitelist] = useState(false);
  const [addingUser, setAddingUser] = useState(false);
  const [removingUser, setRemovingUser] = useState(null); // stores user_id being removed

  // Bulk User State
  const [bulkInput, setBulkInput] = useState("");
  const [addingBulk, setAddingBulk] = useState(false);

  // Group Targeting State
  const [targetedGroups, setTargetedGroups] = useState([]);
  const [availableGroups, setAvailableGroups] = useState([
    "premium_plan",
    "beta_users",
    "internal_team",
  ]);
  const [selectedGroup, setSelectedGroup] = useState("");
  const [loadingGroups, setLoadingGroups] = useState(false);
  const [addingGroup, setAddingGroup] = useState(false);
  const [removingGroup, setRemovingGroup] = useState(null); // stores group name being removed

  // Rollout State
  const [prevRolloutPercentage, setPrevRolloutPercentage] = useState(flag?.rollout_percentage);
  const [percentage, setPercentage] = useState(flag?.rollout_percentage ?? 0);
  const [savingRollout, setSavingRollout] = useState(false);

  // Toasts State
  const [toasts, setToasts] = useState([]);

  // Sync rollout percentage when flag updates
  if (flag?.rollout_percentage !== prevRolloutPercentage) {
    setPercentage(flag?.rollout_percentage ?? 0);
    setPrevRolloutPercentage(flag?.rollout_percentage);
  }

  // Toast Helper
  const showToast = useCallback((message, type = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  // -----------------------------------------------------------------
  // API LOADERS
  // -----------------------------------------------------------------

  const loadWhitelist = useCallback(async () => {
    if (!flagId) return;
    try {
      setLoadingWhitelist(true);
      const data = await getUserRules(flagId);
      setWhitelist(data || []);
    } catch (err) {
      console.error(err);
      showToast("Failed to load user whitelist", "error");
    } finally {
      setLoadingWhitelist(false);
    }
  }, [flagId, showToast]);

  const loadTargetedGroups = useCallback(async () => {
    if (!flagId) return;
    try {
      setLoadingGroups(true);
      const data = await getGroupRules(flagId);
      setTargetedGroups(data || []);
    } catch (err) {
      console.error(err);
      showToast("Failed to load group targeting rules", "error");
    } finally {
      setLoadingGroups(false);
    }
  }, [flagId, showToast]);

  // Load available groups from backend dynamically with static fallback
  const loadAvailableGroups = useCallback(async () => {
    try {
      const res = await api.get("/user-groups");
      if (res.data && Array.isArray(res.data)) {
        const names = res.data.map((g) => (typeof g === "string" ? g : g.name));
        // Merge fetched groups with default candidates to ensure comprehensive list
        const merged = Array.from(new Set([...names, "premium_plan", "beta_users", "internal_team"]));
        setAvailableGroups(merged);
      }
    } catch (err) {
      // Fallback silently to defaults
      console.warn("Using fallback group targeting options:", err);
      setAvailableGroups(["premium_plan", "beta_users", "internal_team"]);
    }
  }, []);

  useEffect(() => {
    if (flagId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      loadWhitelist();
      loadTargetedGroups();
      loadAvailableGroups();
    }
  }, [flagId, loadWhitelist, loadTargetedGroups, loadAvailableGroups]);

  // -----------------------------------------------------------------
  // USER WHITELIST ACTIONS
  // -----------------------------------------------------------------

  async function handleAddUser() {
    const trimmedId = userId.trim();
    if (!trimmedId) {
      showToast("Please enter a User ID", "error");
      return;
    }

    // Client-side duplication check
    const isDuplicate = whitelist.some(
      (rule) => rule.target_value?.toLowerCase() === trimmedId.toLowerCase()
    );
    if (isDuplicate) {
      showToast("User is already whitelisted", "error");
      return;
    }

    try {
      setAddingUser(true);
      await addUserRule(flagId, {
        rule_type: "user",
        target_value: trimmedId,
        priority: 1,
        rollout_percentage: 100,
        enabled: true,
      });

      showToast(`User "${trimmedId}" successfully whitelisted!`, "success");
      setUserId("");
      await loadWhitelist();
    } catch (err) {
      console.error(err);
      showToast(err.response?.data?.detail || "Failed to add user to whitelist", "error");
    } finally {
      setAddingUser(false);
    }
  }

  async function handleRemoveUser(targetUserId) {
    try {
      setRemovingUser(targetUserId);
      await deleteUserRule(flagId, targetUserId);
      showToast(`User "${targetUserId}" removed from whitelist`, "success");
      await loadWhitelist();
    } catch (err) {
      console.error(err);
      showToast("Failed to remove user", "error");
    } finally {
      setRemovingUser(null);
    }
  }

  // -----------------------------------------------------------------
  // BULK USER ACTIONS
  // -----------------------------------------------------------------

  async function handleBulkAdd() {
    if (!bulkInput.trim()) {
      showToast("Please enter at least one User ID", "error");
      return;
    }

    // Parse non-empty line-by-line IDs
    const userIds = bulkInput
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.length > 0);

    if (userIds.length === 0) {
      showToast("No valid User IDs found", "error");
      return;
    }

    // Filter duplicates locally against the existing whitelist
    const existingIds = new Set(whitelist.map((r) => r.target_value?.toLowerCase()));
    const uniqueToAdd = userIds.filter((id) => !existingIds.has(id.toLowerCase()));

    if (uniqueToAdd.length === 0) {
      showToast("All input users are already whitelisted", "error");
      return;
    }

    try {
      setAddingBulk(true);
      const res = await bulkAddUsers(flagId, uniqueToAdd);
      const addedCount = res.added ?? uniqueToAdd.length;
      showToast(`Successfully whitelisted ${addedCount} user(s)`, "success");
      setBulkInput("");
      await loadWhitelist();
    } catch (err) {
      console.error(err);
      showToast(err.response?.data?.detail || "Failed to perform bulk whitelist", "error");
    } finally {
      setAddingBulk(false);
    }
  }

  // -----------------------------------------------------------------
  // GROUP TARGETING ACTIONS
  // -----------------------------------------------------------------

  async function handleAddGroup() {
    if (!selectedGroup) {
      showToast("Please select a group to target", "error");
      return;
    }

    // Prevent duplicates
    const isDuplicate = targetedGroups.some(
      (g) => g.target_value?.toLowerCase() === selectedGroup.toLowerCase()
    );
    if (isDuplicate) {
      showToast("Group is already targeted", "error");
      return;
    }

    try {
      setAddingGroup(true);
      await addGroupRule(flagId, {
        rule_type: "group",
        target_value: selectedGroup,
        priority: 2,
        rollout_percentage: 100,
        enabled: true,
      });

      showToast(`Group "${selectedGroup}" is now targeted`, "success");
      setSelectedGroup("");
      await loadTargetedGroups();
    } catch (err) {
      console.error(err);
      showToast(err.response?.data?.detail || "Failed to target group", "error");
    } finally {
      setAddingGroup(false);
    }
  }

  async function handleRemoveGroup(groupName) {
    try {
      setRemovingGroup(groupName);
      await deleteGroupRule(flagId, groupName);
      showToast(`Group "${groupName}" untargeted`, "success");
      await loadTargetedGroups();
    } catch (err) {
      console.error(err);
      showToast("Failed to untarget group", "error");
    } finally {
      setRemovingGroup(null);
    }
  }

  // -----------------------------------------------------------------
  // ROLLOUT ACTIONS
  // -----------------------------------------------------------------

  async function saveRollout() {
    try {
      setSavingRollout(true);
      await api.put(`/flags/${flag.key}`, {
        rollout_percentage: Number(percentage),
      });
      showToast("Percentage rollout updated successfully", "success");
      if (onFlagUpdated) {
        await onFlagUpdated();
      }
    } catch (err) {
      console.error(err);
      showToast("Unable to save percentage rollout", "error");
    } finally {
      setSavingRollout(false);
    }
  }

  // -----------------------------------------------------------------
  // RENDERING HELPERS
  // -----------------------------------------------------------------

  // Filter dropdown options to exclude groups that are already targeted
  const targetedGroupNames = targetedGroups.map((tg) => tg.target_value?.toLowerCase());
  const filteredDropdownOptions = availableGroups.filter(
    (g) => !targetedGroupNames.includes(g.toLowerCase())
  );

  const isBusy = addingUser || addingBulk || addingGroup || savingRollout || removingUser || removingGroup;

  return (
    <div className="space-y-6 mt-6 relative">
      {/* 1. Targeting Rules Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm shadow-slate-100 p-6 space-y-6">
        <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3">
          <FiGrid className="text-indigo-600 w-5 h-5" />
          Targeting Rules Configuration
        </h2>

        {/* User Whitelist Section */}
        <div className="space-y-4">
          <div>
            <h3 className="text-sm font-bold text-slate-800">User Whitelist</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Serve specific flag values to individual users by mapping their Unique IDs.
            </p>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Enter User ID"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              disabled={isBusy}
              onKeyDown={(e) => e.key === "Enter" && handleAddUser()}
              className="flex-1 px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-mono disabled:opacity-60"
            />
            <button
              onClick={handleAddUser}
              disabled={isBusy || !userId.trim()}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 active:bg-indigo-800 transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
            >
              {addingUser ? (
                <FiLoader className="w-4 h-4 animate-spin" />
              ) : (
                <FiPlus className="w-4 h-4" />
              )}
              Add User
            </button>
          </div>

          {/* List of Whitelisted Users */}
          <div className="pt-1">
            {loadingWhitelist ? (
              <div className="flex items-center gap-2 py-2 text-xs text-slate-400">
                <FiLoader className="w-3.5 h-3.5 animate-spin text-indigo-600" />
                Loading whitelist...
              </div>
            ) : whitelist.length === 0 ? (
              <div className="flex items-center gap-2 bg-slate-50 border border-slate-200/60 rounded-xl p-3.5 text-slate-500 text-xs">
                <FiAlertCircle className="w-4 h-4 text-slate-400 shrink-0" />
                <span>No whitelisted users configured.</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 max-h-48 overflow-y-auto pr-1">
                {whitelist.map((rule) => (
                  <div
                    key={rule.id}
                    className="flex justify-between items-center bg-slate-50/70 border border-slate-150 px-3.5 py-2 rounded-xl text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-slate-400 shrink-0 text-xs select-none">👤</span>
                      <span className="font-mono text-slate-700 font-semibold truncate">
                        {rule.target_value}
                      </span>
                    </div>
                    <button
                      onClick={() => handleRemoveUser(rule.target_value)}
                      disabled={isBusy}
                      className="text-xs font-semibold text-red-500 hover:text-red-700 transition-colors px-1 py-0.5 rounded cursor-pointer disabled:opacity-40"
                    >
                      {removingUser === rule.target_value ? "..." : "Remove"}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <hr className="border-slate-100" />

        {/* Bulk User Addition Section */}
        <div className="space-y-4">
          <div>
            <h3 className="text-sm font-bold text-slate-800">Bulk Users</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Paste or enter multiple User IDs to whitelist them simultaneously.
            </p>
          </div>

          <div className="space-y-3">
            <textarea
              rows={4}
              placeholder="Enter one User ID per line&#10;&#10;Example:&#10;101&#10;205&#10;309&#10;410"
              value={bulkInput}
              onChange={(e) => setBulkInput(e.target.value)}
              disabled={isBusy}
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-mono disabled:opacity-60 placeholder-slate-400"
            />
            <div className="text-right">
              <button
                onClick={handleBulkAdd}
                disabled={isBusy || !bulkInput.trim()}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 active:bg-indigo-800 transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {addingBulk ? (
                  <FiLoader className="w-4 h-4 animate-spin" />
                ) : (
                  <FiPlus className="w-4 h-4" />
                )}
                Bulk Add
              </button>
            </div>
          </div>
        </div>

        <hr className="border-slate-100" />

        {/* Group Targeting Section */}
        <div className="space-y-4">
          <div>
            <h3 className="text-sm font-bold text-slate-800">Target Groups</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Serve this feature to all users belonging to a specific segment or plan.
            </p>
          </div>

          <div className="flex gap-2">
            <div className="relative flex-1">
              <select
                value={selectedGroup}
                onChange={(e) => setSelectedGroup(e.target.value)}
                disabled={isBusy || filteredDropdownOptions.length === 0}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all appearance-none cursor-pointer disabled:opacity-60 text-slate-700 font-medium"
              >
                <option value="">
                  {filteredDropdownOptions.length === 0
                    ? "All available groups targeted"
                    : "Select a group..."}
                </option>
                {filteredDropdownOptions.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
              <div className="absolute inset-y-0 right-3.5 flex items-center pointer-events-none text-slate-500">
                <FiChevronDown className="w-4 h-4" />
              </div>
            </div>
            <button
              onClick={handleAddGroup}
              disabled={isBusy || !selectedGroup}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 active:bg-indigo-800 transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
            >
              {addingGroup ? (
                <FiLoader className="w-4 h-4 animate-spin" />
              ) : (
                <FiPlus className="w-4 h-4" />
              )}
              Add Group
            </button>
          </div>

          {/* Targeted Groups display */}
          <div className="pt-1">
            {loadingGroups ? (
              <div className="flex items-center gap-2 py-2 text-xs text-slate-400">
                <FiLoader className="w-3.5 h-3.5 animate-spin text-indigo-600" />
                Loading groups...
              </div>
            ) : targetedGroups.length === 0 ? (
              <div className="flex items-center gap-2 bg-slate-50 border border-slate-200/60 rounded-xl p-3.5 text-slate-500 text-xs">
                <FiAlertCircle className="w-4 h-4 text-slate-400 shrink-0" />
                <span>No target groups targeted.</span>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {targetedGroups.map((group) => (
                  <span
                    key={group.id}
                    className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-50 border border-indigo-100 rounded-full text-xs font-bold text-indigo-700"
                  >
                    {group.target_value}
                    <button
                      onClick={() => handleRemoveGroup(group.target_value)}
                      disabled={isBusy}
                      className="hover:bg-indigo-100 p-0.5 rounded-full text-indigo-500 hover:text-indigo-800 transition-all cursor-pointer disabled:opacity-40 border-0 flex items-center justify-center"
                      title={`Remove ${group.target_value}`}
                    >
                      <FiX className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 2. Percentage Rollout Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm shadow-slate-100 p-6 flex flex-col justify-between space-y-6">
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3">
            <FiSliders className="text-indigo-600 w-5 h-5" />
            Percentage Rollout
          </h3>

          <p className="text-xs text-slate-400">
            Gradually release this feature to a randomized percentage of your user base.
          </p>

          <div className="pt-2 space-y-6">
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
                  disabled={isBusy}
                  className="flex-grow h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600 disabled:opacity-60"
                />
                <div className="relative flex items-center">
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={percentage}
                    onChange={(e) =>
                      setPercentage(Math.min(100, Math.max(0, Number(e.target.value))))
                    }
                    disabled={isBusy}
                    className="w-16 px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-center font-mono font-bold text-slate-700 disabled:opacity-60"
                  />
                  <span className="absolute right-2 text-slate-400 text-xs pointer-events-none">%</span>
                </div>
              </div>
            </div>

            {/* Current Active Rollout Alert */}
            {flag && (
              <div className="flex items-center gap-3 bg-indigo-50/50 border border-indigo-100/50 p-4 rounded-xl">
                <div className="p-2 bg-indigo-100 text-indigo-600 rounded-lg shadow-inner shrink-0">
                  <FiPercent className="w-4 h-4" />
                </div>
                <div>
                  <span className="block text-xs font-bold text-indigo-850">Current Rollout Active</span>
                  <span className="block text-xs text-slate-500 mt-0.5 leading-relaxed">
                    This flag evaluates to <strong className="text-slate-800">true</strong> for exactly{" "}
                    <strong className="text-indigo-700">{flag.rollout_percentage}%</strong> of traffic.
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 text-right">
          <button
            onClick={saveRollout}
            disabled={isBusy || percentage === flag?.rollout_percentage}
            className="inline-flex items-center justify-center px-5 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 active:bg-indigo-800 transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {savingRollout ? (
              <FiLoader className="w-4 h-4 animate-spin mr-1.5" />
            ) : null}
            {savingRollout ? "Saving..." : "Save Rollout"}
          </button>
        </div>
      </div>

      {/* 3. Evaluation Order Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm shadow-slate-100 p-6 space-y-4">
        <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3">
          <FiLayers className="text-indigo-600 w-5 h-5" />
          Evaluation Order
        </h3>
        <p className="text-xs text-slate-400">
          Rules are evaluated in strict priority order. The first rule to match determines the target value returned.
        </p>
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-slate-50/50 p-4 rounded-xl border border-slate-150">
          <div className="flex items-center gap-2.5 bg-white px-3.5 py-2 rounded-xl shadow-xs border border-slate-150 text-xs font-semibold text-slate-700">
            <span className="flex items-center justify-center w-5 h-5 rounded-full bg-indigo-50 text-indigo-600 border border-indigo-100 text-[10px] font-bold">1</span>
            User Whitelist
          </div>
          <span className="text-slate-400 font-bold md:rotate-270">↓</span>
          <div className="flex items-center gap-2.5 bg-white px-3.5 py-2 rounded-xl shadow-xs border border-slate-150 text-xs font-semibold text-slate-700">
            <span className="flex items-center justify-center w-5 h-5 rounded-full bg-indigo-50 text-indigo-600 border border-indigo-100 text-[10px] font-bold">2</span>
            Group Targeting
          </div>
          <span className="text-slate-400 font-bold md:rotate-270">↓</span>
          <div className="flex items-center gap-2.5 bg-white px-3.5 py-2 rounded-xl shadow-xs border border-slate-150 text-xs font-semibold text-slate-700">
            <span className="flex items-center justify-center w-5 h-5 rounded-full bg-indigo-50 text-indigo-600 border border-indigo-100 text-[10px] font-bold">3</span>
            Percentage Rollout
          </div>
          <span className="text-slate-400 font-bold md:rotate-270">↓</span>
          <div className="flex items-center gap-2.5 bg-white px-3.5 py-2 rounded-xl shadow-xs border border-slate-150 text-xs font-semibold text-slate-700 bg-slate-100/50 text-slate-500">
            <span className="flex items-center justify-center w-5 h-5 rounded-full bg-slate-200 text-slate-600 text-[10px] font-bold">4</span>
            Default Value
          </div>
        </div>
      </div>

      {/* Floating Toast Notification Container */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`px-4 py-3 rounded-xl shadow-lg border text-sm font-semibold flex items-center gap-2.5 transition-all duration-300 transform translate-y-0 scale-100 pointer-events-auto max-w-sm bg-white ${
              t.type === "success"
                ? "border-emerald-200 text-emerald-800 bg-emerald-50/95"
                : "border-red-200 text-red-850 bg-red-50/95"
            }`}
          >
            {t.type === "success" ? (
              <FiCheckCircle className="text-emerald-500 w-5 h-5 shrink-0" />
            ) : (
              <FiAlertCircle className="text-red-550 w-5 h-5 shrink-0" />
            )}
            <span className="leading-snug">{t.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}