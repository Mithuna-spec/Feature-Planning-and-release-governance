import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getSummary } from "../../services/targetingSummaryService";
import {
  addUserRule,
  deleteUserRule,
  bulkAddUsers,
  addGroupRule,
  deleteGroupRule,
  getUserRules,
  getGroupRules,
} from "../../services/targetingRuleService";
import { updateFeatureFlag } from "../../services/featureFlagService";
import {
  getOverrides,
  createOverride,
  updateOverride,
  deleteOverride,
} from "../../services/environmentOverrideService";
import api from "../../services/api";

import FeatureHeader from "./FeatureHeader";
import FlagOverviewCard from "./FlagOverviewCard";
import EnvironmentOverridesCard from "./EnvironmentOverridesCard";
import TargetingRulesTabsCard from "./TargetingRulesTabsCard";
import EvaluationTestPanelCard from "./EvaluationTestPanelCard";

import {
  FiX,
  FiLoader,
  FiCheckCircle,
  FiAlertCircle,
} from "react-icons/fi";

export default function TargetingOverview({ flag, onFlagUpdated }) {
  const flagId = flag?.id;
  const queryClient = useQueryClient();

  // Dialog state for Flag details editing
  const [activeModal, setActiveModal] = useState(null); // 'edit-flag' | null

  // Tabs selection state
  const [activeTab, setActiveTab] = useState("overview");

  // Feature flag metadata edits state
  const [editName, setEditName] = useState(flag?.name || "");
  const [editDesc, setEditDesc] = useState(flag?.description || "");
  const [editTeam, setEditTeam] = useState(flag?.owner_team || "");
  const [editEnabled, setEditEnabled] = useState(flag?.enabled ?? false);

  // Spinner states for inline deletions
  const [removingUser, setRemovingUser] = useState(null);
  const [removingGroup, setRemovingGroup] = useState(null);

  // Toast notifications state
  const [toasts, setToasts] = useState([]);

  const showToast = (message, type = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  // Sync edits
  React.useEffect(() => {
    if (flag) {
      setEditName(flag.name || "");
      setEditDesc(flag.description || "");
      setEditTeam(flag.owner_team || "");
      setEditEnabled(flag.enabled ?? false);
    }
  }, [flag]);

  // -----------------------------------------------------------------
  // API FETCHES (React Query)
  // -----------------------------------------------------------------

  const {
    data: summary,
    isLoading: loadingSummary,
    isError: isErrorSummary,
    error: summaryError,
    refetch: refetchSummary,
  } = useQuery({
    queryKey: ["targetingSummary", flagId],
    queryFn: () => getSummary(flagId),
    enabled: !!flagId,
  });

  const { data: environments = [], isLoading: loadingEnvironments } = useQuery({
    queryKey: ["environments"],
    queryFn: async () => {
      const res = await api.get("/environments");
      return res.data;
    },
    staleTime: 60050,
  });

  const {
    data: userRules = [],
    isLoading: loadingUsers,
  } = useQuery({
    queryKey: ["userRules", flagId],
    queryFn: () => getUserRules(flagId),
    enabled: !!flagId,
  });

  const {
    data: groupRules = [],
    isLoading: loadingGroups,
  } = useQuery({
    queryKey: ["groupRules", flagId],
    queryFn: () => getGroupRules(flagId),
    enabled: !!flagId,
  });

  const {
    data: overrides = [],
    isLoading: loadingOverrides,
  } = useQuery({
    queryKey: ["overrides", flagId],
    queryFn: () => getOverrides(flagId),
    enabled: !!flagId,
  });

  // Available segment groups list
  const { data: availableGroupsList = [], refetch: refetchGroupsList } = useQuery({
    queryKey: ["availableGroupsListWithMembers"],
    queryFn: async () => {
      try {
        const res = await api.get("/user-groups/");
        const groupList = res.data || [];

        const groupsWithMembers = await Promise.all(
          groupList.map(async (group) => {
            try {
              const membersRes = await api.get(`/user-groups/${group.id}/members`);
              return {
                ...group,
                members: membersRes.data.map((m) => m.user_id),
              };
            } catch (e) {
              return {
                ...group,
                members: [],
              };
            }
          })
        );
        return groupsWithMembers;
      } catch (err) {
        console.error("Failed to load user groups", err);
        return [];
      }
    },
    staleTime: 10000,
  });

  const environmentName =
    environments?.find((e) => e.id === flag?.environment_id)?.name || `Environment ID ${flag?.environment_id}`;

  // -----------------------------------------------------------------
  // MUTATIONS (CRUD)
  // -----------------------------------------------------------------

  const invalidateSummary = () => {
    queryClient.invalidateQueries({ queryKey: ["targetingSummary", flagId] });
    queryClient.invalidateQueries({ queryKey: ["userRules", flagId] });
    queryClient.invalidateQueries({ queryKey: ["groupRules", flagId] });
    refetchGroupsList();
  };

  // User whitelisting mutations
  const addWhitelistMutation = useMutation({
    mutationFn: (userId) =>
      addUserRule(flagId, {
        rule_type: "user",
        target_value: userId,
        priority: 1,
        rollout_percentage: 100,
        enabled: true,
      }),
    onSuccess: (data, userId) => {
      invalidateSummary();
      showToast(`User "${userId}" whitelisted successfully`, "success");
    },
    onError: (err) => {
      showToast(err.response?.data?.detail || "Failed to whitelist user", "error");
    },
  });

  const removeWhitelistMutation = useMutation({
    mutationFn: (userId) => {
      setRemovingUser(userId);
      return deleteUserRule(flagId, userId);
    },
    onSuccess: (data, userId) => {
      invalidateSummary();
      showToast(`User "${userId}" removed from whitelist`, "success");
    },
    onError: (err) => {
      showToast(err.response?.data?.detail || "Failed to remove user from whitelist", "error");
    },
    onSettled: () => {
      setRemovingUser(null);
    },
  });

  const bulkAddMutation = useMutation({
    mutationFn: (userIds) => bulkAddUsers(flagId, userIds),
    onSuccess: (res, userIds) => {
      invalidateSummary();
      const added = res.added ?? userIds.length;
      showToast(`Successfully targeted ${added} user(s)`, "success");
    },
    onError: (err) => {
      showToast(err.response?.data?.detail || "Failed to bulk target users", "error");
    },
  });

  // Group targeting mutations
  const addGroupMutation = useMutation({
    mutationFn: (groupName) =>
      addGroupRule(flagId, {
        rule_type: "group",
        target_value: groupName,
        priority: 2,
        rollout_percentage: 100,
        enabled: true,
      }),
    onSuccess: (data, groupName) => {
      invalidateSummary();
      showToast(`Group "${groupName}" targeted successfully`, "success");
    },
    onError: (err) => {
      showToast(err.response?.data?.detail || "Failed to target cohort group", "error");
    },
  });

  const removeGroupMutation = useMutation({
    mutationFn: (groupName) => {
      setRemovingGroup(groupName);
      return deleteGroupRule(flagId, groupName);
    },
    onSuccess: (data, groupName) => {
      invalidateSummary();
      showToast(`Group "${groupName}" untargeted successfully`, "success");
    },
    onError: (err) => {
      showToast(err.response?.data?.detail || "Failed to untarget cohort group", "error");
    },
    onSettled: () => {
      setRemovingGroup(null);
    },
  });

  // Group creation mutation
  const createGroupMutation = useMutation({
    mutationFn: async (groupData) => {
      const res = await api.post("/user-groups/", groupData);
      return res.data;
    },
    onSuccess: (data) => {
      invalidateSummary();
      showToast(`Cohort group "${data.name}" created successfully`, "success");
    },
    onError: (err) => {
      showToast(err.response?.data?.detail || "Failed to create cohort group", "error");
    },
  });

  // Group member add mutation
  const addGroupMemberMutation = useMutation({
    mutationFn: async ({ groupId, userId }) => {
      const res = await api.post(`/user-groups/${groupId}/members`, { user_id: userId });
      return res.data;
    },
    onSuccess: (data) => {
      invalidateSummary();
      showToast(`User "${data.user_id}" added to cohort group`, "success");
    },
    onError: (err) => {
      showToast(err.response?.data?.detail || "Failed to add member to group", "error");
    },
  });

  // Group member delete mutation
  const deleteGroupMemberMutation = useMutation({
    mutationFn: async ({ groupId, userId }) => {
      const res = await api.delete(`/user-groups/${groupId}/members/${userId}`);
      return res.data;
    },
    onSuccess: (data, variables) => {
      invalidateSummary();
      showToast(`User "${variables.userId}" removed from cohort group`, "success");
    },
    onError: (err) => {
      showToast(err.response?.data?.detail || "Failed to remove member from group", "error");
    },
  });

  // Rollout mutation
  const updateRolloutMutation = useMutation({
    mutationFn: (newPercentage) =>
      api.put(`/flags/${flag.key}`, {
        rollout_percentage: Number(newPercentage),
      }),
    onSuccess: () => {
      invalidateSummary();
      showToast("Percentage rollout configured successfully", "success");
      if (onFlagUpdated) {
        onFlagUpdated();
      }
    },
    onError: () => {
      showToast("Failed to update percentage rollout", "error");
    },
  });

  // Environment override mutations
  const addOverrideMutation = useMutation({
    mutationFn: (overrideData) => createOverride(overrideData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["overrides", flagId] });
      showToast("Environment override created successfully", "success");
    },
    onError: (err) => {
      showToast(err.response?.data?.detail || "Failed to add environment override", "error");
    },
  });

  const updateOverrideMutation = useMutation({
    mutationFn: ({ id, data }) => updateOverride(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["overrides", flagId] });
      showToast("Environment override updated successfully", "success");
    },
    onError: (err) => {
      showToast(err.response?.data?.detail || "Failed to update environment override", "error");
    },
  });

  const deleteOverrideMutation = useMutation({
    mutationFn: (overrideId) => deleteOverride(overrideId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["overrides", flagId] });
      showToast("Environment override deleted successfully", "success");
    },
    onError: (err) => {
      showToast(err.response?.data?.detail || "Failed to delete environment override", "error");
    },
  });

  // Flag metadata edit mutation
  const updateFlagMetadataMutation = useMutation({
    mutationFn: (updatedFields) => updateFeatureFlag(flag.key, updatedFields),
    onSuccess: () => {
      showToast("Feature flag details updated successfully", "success");
      setActiveModal(null);
      if (onFlagUpdated) {
        onFlagUpdated();
      }
    },
    onError: (err) => {
      showToast(err.response?.data?.detail || "Failed to update feature flag properties", "error");
    },
  });

  // -----------------------------------------------------------------
  // HANDLERS
  // -----------------------------------------------------------------

  const handleEditFlagSubmit = (e) => {
    e.preventDefault();
    updateFlagMetadataMutation.mutate({
      name: editName,
      description: editDesc,
      owner_team: editTeam,
      enabled: editEnabled,
    });
  };

  const isBusy =
    addWhitelistMutation.isPending ||
    removeWhitelistMutation.isPending ||
    bulkAddMutation.isPending ||
    addGroupMutation.isPending ||
    removeGroupMutation.isPending ||
    updateRolloutMutation.isPending ||
    addOverrideMutation.isPending ||
    updateOverrideMutation.isPending ||
    deleteOverrideMutation.isPending ||
    updateFlagMetadataMutation.isPending ||
    createGroupMutation.isPending ||
    addGroupMemberMutation.isPending ||
    deleteGroupMemberMutation.isPending;

  if (loadingSummary || loadingUsers || loadingGroups || loadingOverrides || loadingEnvironments) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-32 bg-white border border-slate-200 rounded-xl"></div>
        <div className="h-64 bg-white border border-slate-200 rounded-xl"></div>
        <div className="h-64 bg-white border border-slate-200 rounded-xl"></div>
      </div>
    );
  }

  if (isErrorSummary) {
    return (
      <div className="text-center p-12 bg-white rounded-xl border border-slate-200 shadow-xs max-w-md mx-auto space-y-4 animate-fade-in">
        <FiAlertCircle className="w-10 h-10 text-red-500 mx-auto" />
        <h2 className="text-md font-bold text-slate-800 uppercase tracking-wide">Rules summary error</h2>
        <p className="text-xs text-slate-500 leading-relaxed">
          {summaryError?.message || "Failed to load summary rules from API."}
        </p>
        <button
          onClick={refetchSummary}
          className="inline-flex items-center px-4 py-2 border border-slate-200 rounded-lg text-xs font-semibold hover:bg-slate-50 transition-all cursor-pointer"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 relative">
      {/* 0. HEADER IDENTITY */}
      <FeatureHeader
        flag={flag}
        environmentName={environmentName}
        onEditClick={() => {
          setEditName(flag?.name || "");
          setEditDesc(flag?.description || "");
          setEditTeam(flag?.owner_team || "");
          setEditEnabled(flag?.enabled ?? false);
          setActiveModal("edit-flag");
        }}
      />

      {/* Horizontal Tabs Selection Bar */}
      <div className="flex border-b border-slate-200 select-none pb-0">
        {[
          { id: "overview", label: "Overview" },
          { id: "targeting", label: "Targeting" },
          { id: "rollout", label: "Rollout" },
          { id: "overrides", label: "Overrides" },
          { id: "evaluation", label: "Evaluation" }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-5 py-3 border-b-2 font-bold text-xs transition-all duration-150 cursor-pointer ${
              activeTab === tab.id
                ? "border-indigo-650 text-indigo-700 font-extrabold"
                : "border-transparent text-slate-500 hover:text-slate-700"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Conditional Rendering of Sections based on Active Tab */}
      <div className="space-y-6">
        {activeTab === "overview" && (
          <FlagOverviewCard
            flag={flag}
            environmentName={environmentName}
          />
        )}

        {activeTab === "overrides" && (
          <EnvironmentOverridesCard
            flag={flag}
            environments={environments}
            overrides={overrides}
            onAddOverride={(data) => addOverrideMutation.mutate(data)}
            onUpdateOverride={(id, data) => updateOverrideMutation.mutate({ id, data })}
            onDeleteOverride={(id) => deleteOverrideMutation.mutate(id)}
            isBusy={isBusy}
          />
        )}

        {activeTab === "targeting" && (
          <TargetingRulesTabsCard
            flag={flag}
            userRules={userRules}
            groupRules={groupRules}
            availableGroups={availableGroupsList}
            rolloutPercentage={summary?.rollout_percentage}
            onAddUser={(userId) => addWhitelistMutation.mutate(userId)}
            onBulkAddUsers={(userIds) => bulkAddMutation.mutate(userIds)}
            onDeleteUser={(userId) => removeWhitelistMutation.mutate(userId)}
            onAddGroup={(groupName) => addGroupMutation.mutate(groupName)}
            onDeleteGroup={(groupName) => removeGroupMutation.mutate(groupName)}
            onCreateGroup={(groupData) => createGroupMutation.mutate(groupData)}
            onAddGroupMember={(groupId, userId) => addGroupMemberMutation.mutate({ groupId, userId })}
            onDeleteGroupMember={(groupId, userId) => deleteGroupMemberMutation.mutate({ groupId, userId })}
            onSaveRollout={(pct) => updateRolloutMutation.mutate(pct)}
            isBusy={isBusy}
            removingUser={removingUser}
            removingGroup={removingGroup}
            displayMode="targeting"
          />
        )}

        {activeTab === "rollout" && (
          <TargetingRulesTabsCard
            flag={flag}
            userRules={userRules}
            groupRules={groupRules}
            availableGroups={availableGroupsList}
            rolloutPercentage={summary?.rollout_percentage}
            onAddUser={(userId) => addWhitelistMutation.mutate(userId)}
            onBulkAddUsers={(userIds) => bulkAddMutation.mutate(userIds)}
            onDeleteUser={(userId) => removeWhitelistMutation.mutate(userId)}
            onAddGroup={(groupName) => addGroupMutation.mutate(groupName)}
            onDeleteGroup={(groupName) => removeGroupMutation.mutate(groupName)}
            onCreateGroup={(groupData) => createGroupMutation.mutate(groupData)}
            onAddGroupMember={(groupId, userId) => addGroupMemberMutation.mutate({ groupId, userId })}
            onDeleteGroupMember={(groupId, userId) => deleteGroupMemberMutation.mutate({ groupId, userId })}
            onSaveRollout={(pct) => updateRolloutMutation.mutate(pct)}
            isBusy={isBusy}
            removingUser={removingUser}
            removingGroup={removingGroup}
            displayMode="rollout"
          />
        )}

        {activeTab === "evaluation" && (
          <EvaluationTestPanelCard
            flag={flag}
            environmentName={environmentName}
            showToast={showToast}
          />
        )}
      </div>

      {/* TOAST NOTIFICATION SYSTEM */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`px-4 py-2.5 rounded-lg shadow border text-xs font-semibold flex items-center gap-2 bg-white pointer-events-auto max-w-sm transition-all duration-200 ${
              t.type === "error"
                ? "border-rose-200 text-rose-800"
                : "border-slate-200 text-slate-800"
            }`}
          >
            {t.type === "error" ? (
              <FiAlertCircle className="text-rose-500 w-4 h-4 shrink-0" />
            ) : (
              <FiCheckCircle className="text-emerald-500 w-4 h-4 shrink-0" />
            )}
            <span className="leading-snug">{t.message}</span>
          </div>
        ))}
      </div>

      {/* FLAG EDIT METADATA MODAL */}
      {activeModal === "edit-flag" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-xl shadow-xl max-w-md w-full overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between select-none">
              <h3 className="text-xs font-bold uppercase text-slate-805 tracking-wider">
                Edit Feature Flag Details
              </h3>
              <button
                onClick={() => setActiveModal(null)}
                disabled={isBusy}
                className="p-1 rounded-md text-slate-400 hover:text-slate-655 hover:bg-slate-50 transition-colors cursor-pointer border border-transparent"
              >
                <FiX className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5">
              <form onSubmit={handleEditFlagSubmit} className="space-y-4">
                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wide">
                      Display Name
                    </label>
                    <input
                      type="text"
                      required
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      disabled={isBusy}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-medium"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wide">
                      Owner Team
                    </label>
                    <input
                      type="text"
                      value={editTeam}
                      onChange={(e) => setEditTeam(e.target.value)}
                      disabled={isBusy}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-medium"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wide">
                      Description
                    </label>
                    <textarea
                      rows={3}
                      value={editDesc}
                      onChange={(e) => setEditDesc(e.target.value)}
                      disabled={isBusy}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-medium"
                    />
                  </div>

                  <div className="flex items-center gap-2 pt-1.5 select-none">
                    <input
                      type="checkbox"
                      id="edit-enabled-chk-7"
                      checked={editEnabled}
                      onChange={(e) => setEditEnabled(e.target.checked)}
                      disabled={isBusy}
                      className="w-3.5 h-3.5 accent-indigo-600 cursor-pointer"
                    />
                    <label
                      htmlFor="edit-enabled-chk-7"
                      className="text-xs font-bold text-slate-700 cursor-pointer"
                    >
                      Active Override (Enabled)
                    </label>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 mt-4">
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    disabled={isBusy}
                    className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold text-slate-655 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isBusy}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold transition-all cursor-pointer"
                  >
                    {isBusy && <FiLoader className="w-3.5 h-3.5 animate-spin mr-1 text-white" />}
                    Save Details
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
