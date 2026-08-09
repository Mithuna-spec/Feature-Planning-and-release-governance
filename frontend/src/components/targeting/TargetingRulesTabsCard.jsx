import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import SelectDropdown from "../common/SelectDropdown";
import {
  FiUserCheck,
  FiUsers,
  FiSliders,
  FiSearch,
  FiTrash2,
  FiLoader,
  FiAlertCircle,
  FiPlus,
} from "react-icons/fi";

export default function TargetingRulesTabsCard({
  ...props
}) {
  const { t } = useTranslation();
  const {
    userRules = [],
    groupRules = [],
    availableGroups = [],
    rolloutPercentage = 0,
    onAddUser,
    onBulkAddUsers,
    onDeleteUser,
    onAddGroup,
    onDeleteGroup,
    onCreateGroup,
    onAddGroupMember,
    onDeleteGroupMember,
    onSaveRollout,
    isBusy,
    removingUser,
    removingGroup,
    displayMode = null,
  } = props;
  const [activeTab, setActiveTab] = useState("users"); // "users" | "groups" | "rollout"

  // User tab states
  const [userIdInput, setUserIdInput] = useState("");
  const [bulkUsersInput, setBulkUsersInput] = useState("");
  const [userSearchTerm, setUserSearchTerm] = useState("");
  const [userPage, setUserPage] = useState(1);
  const itemsPerPage = 5;

  // Group tab states
  const [selectedGroup, setSelectedGroup] = useState("");
  const [createGroupName, setCreateGroupName] = useState("");
  const [createGroupDesc, setCreateGroupDesc] = useState("");
  const [managingGroupId, setManagingGroupId] = useState(null);
  const [newMemberId, setNewMemberId] = useState("");

  // Rollout tab states
  const [rolloutVal, setRolloutVal] = useState(rolloutPercentage);

  // Sync rollout percentage when prop changes
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRolloutVal(rolloutPercentage);
  }, [rolloutPercentage]);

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
    } catch {
      return dateStr;
    }
  };

  // Group name formatting helper
  const formatGroupName = (name) => {
    if (!name) return "";
    return name
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  // ==========================================
  // USERS TAB LOGIC
  // ==========================================
  const handleAddUserSubmit = (e) => {
    e.preventDefault();
    const val = userIdInput.trim();
    if (!val) return;
    onAddUser(val);
    setUserIdInput("");
  };

  const handleBulkAddSubmit = (e) => {
    e.preventDefault();
    if (!bulkUsersInput.trim()) return;
    const userIds = bulkUsersInput
      .split(/[\n,]+/)
      .map((u) => u.trim())
      .filter((u) => u.length > 0);
    if (userIds.length === 0) return;
    onBulkAddUsers(userIds);
    setBulkUsersInput("");
  };

  const filteredUserRules = userRules.filter((rule) => {
    return rule.target_value?.toLowerCase().includes(userSearchTerm.trim().toLowerCase());
  });

  const userTotalPages = Math.ceil(filteredUserRules.length / itemsPerPage);
  const userStartIndex = (userPage - 1) * itemsPerPage;
  const paginatedUserRules = filteredUserRules.slice(userStartIndex, userStartIndex + itemsPerPage);

  // ==========================================
  // GROUPS TAB LOGIC
  // ==========================================
  const handleAddGroupSubmit = (e) => {
    e.preventDefault();
    if (!selectedGroup) return;
    onAddGroup(selectedGroup);
    setSelectedGroup("");
  };

  const handleCreateGroupSubmit = (e) => {
    e.preventDefault();
    const name = createGroupName.trim();
    if (!name) return;
    onCreateGroup({
      name,
      description: createGroupDesc.trim() || undefined,
    });
    setCreateGroupName("");
    setCreateGroupDesc("");
  };

  const getMemberCount = (groupName) => {
    const groupObj = availableGroups.find(
      (g) => g.name.toLowerCase() === groupName.toLowerCase()
    );
    return groupObj ? (groupObj.members?.length ?? 0) : 0;
  };

  // Filter out segment options that are already targeted
  const targetedGroupNames = new Set(groupRules.map((r) => r.target_value?.toLowerCase()));
  const availableGroupOptions = availableGroups.filter((g) => !targetedGroupNames.has(g.name?.toLowerCase()));  // ==========================================
  // RENDER HELPERS
  // ==========================================
  const renderUsersContent = () => (
    <div className="space-y-6">
      {/* Single user form */}
      <form onSubmit={handleAddUserSubmit} className="space-y-2">
        <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider select-none">
          {t("featureFlags.addUserHeader")}
        </h4>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            placeholder={t("featureFlags.userIdInputPlaceholder")}
            value={userIdInput}
            onChange={(e) => setUserIdInput(e.target.value)}
            disabled={isBusy}
            className="flex-grow bg-white border border-slate-200 rounded-lg px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-mono text-slate-800 h-[38px]"
          />
          <button
            type="submit"
            disabled={isBusy || !userIdInput.trim()}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold cursor-pointer disabled:opacity-50 transition-colors shrink-0 h-[38px]"
          >
            {t("featureFlags.addUser")}
          </button>
        </div>
      </form>

      {/* Search Input */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
          <FiSearch className="w-4 h-4" />
        </div>
        <input
          type="text"
          placeholder={t("featureFlags.searchWhitelistedUser")}
          value={userSearchTerm}
          onChange={(e) => {
            setUserSearchTerm(e.target.value);
            setUserPage(1);
          }}
          className="w-full pl-10 pr-3 py-2 bg-white border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-mono text-slate-800"
        />
      </div>

      {/* Whitelist table */}
      <div className="border border-slate-200 rounded-xl overflow-x-auto shadow-xs bg-white">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/70 text-[10px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200 select-none">
              <th className="px-5 py-3">{t("featureFlags.tableHeaderUserId")}</th>
              <th className="px-5 py-3">{t("featureFlags.tableHeaderAddedAt")}</th>
              <th className="px-5 py-3 text-right">{t("common.actions")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {paginatedUserRules.length === 0 ? (
              <tr>
                <td colSpan="3" className="px-5 py-8 text-center text-slate-400">
                  <div className="flex flex-col items-center justify-center gap-1.5 select-none">
                    <FiAlertCircle className="w-5 h-5 text-slate-300" />
                    <span className="text-xs font-medium">
                      {userSearchTerm.trim() ? t("featureFlags.noMatchingUsers") : t("featureFlags.noUserWhitelisted")}
                    </span>
                  </div>
                </td>
              </tr>
            ) : (
              paginatedUserRules.map((rule) => {
                const isRemoving = removingUser === rule.target_value;
                return (
                  <tr key={rule.id} className="hover:bg-slate-50/40 transition-colors text-xs">
                    <td className="px-5 py-3 font-mono font-bold text-slate-800">
                      {rule.target_value}
                    </td>
                    <td className="px-5 py-3 text-slate-500 font-medium">
                      {formatDateTime(rule.created_at)}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <button
                        onClick={() => onDeleteUser(rule.target_value)}
                        disabled={isBusy || isRemoving}
                        className="inline-flex items-center justify-center p-1.5 text-slate-400 hover:text-red-650 hover:bg-red-50 rounded-lg transition-all cursor-pointer border border-transparent disabled:opacity-50"
                        title={t("common.delete")}
                      >
                        {isRemoving ? (
                          <FiLoader className="w-3.5 h-3.5 animate-spin text-red-500" />
                        ) : (
                          <FiTrash2 className="w-4 h-4" />
                        )}
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Whitelist Pagination */}
      {userTotalPages > 1 && (
        <div className="flex items-center justify-between pt-2 select-none">
          <span className="text-[10px] text-slate-400 font-medium">
            {t("featureFlags.showingWhitelistedUsers", {
              from: userStartIndex + 1,
              to: Math.min(userStartIndex + itemsPerPage, filteredUserRules.length),
              total: filteredUserRules.length
            })}
          </span>

          <div className="inline-flex items-center gap-1">
            <button
              onClick={() => setUserPage((p) => Math.max(1, p - 1))}
              disabled={userPage === 1 || isBusy}
              className="px-2.5 py-1 text-[10px] font-semibold border border-slate-200 rounded hover:bg-slate-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer bg-white"
            >
              {t("featureFlags.previous")}
            </button>
            <span className="text-[10px] font-semibold text-slate-500 px-2 font-mono">
              {userPage} / {userTotalPages}
            </span>
            <button
              onClick={() => setUserPage((p) => Math.min(userTotalPages, p + 1))}
              disabled={userPage === userTotalPages || isBusy}
              className="px-2 py-1 text-[10px] font-semibold border border-slate-200 rounded hover:bg-slate-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer bg-white"
            >
              {t("featureFlags.next")}
            </button>
          </div>
        </div>
      )}

      {/* Bulk Add Users Card stacked below */}
      <div className="border border-slate-200 rounded-xl p-5 bg-slate-50/50 flex flex-col justify-between shadow-sm mt-6">
        <form onSubmit={handleBulkAddSubmit} className="space-y-3">
          <div>
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider select-none">
              {t("featureFlags.bulkAddUsersHeader")}
            </h4>
            <p className="text-[11px] text-slate-400 font-medium mt-1 select-none">
              {t("featureFlags.bulkAddUsersDesc")}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <textarea
              rows={1}
              placeholder={t("featureFlags.bulkUsersInputPlaceholder")}
              value={bulkUsersInput}
              onChange={(e) => setBulkUsersInput(e.target.value)}
              disabled={isBusy}
              className="flex-grow bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-mono text-slate-800 placeholder-slate-400 min-h-[38px] resize-none h-[38px] leading-normal"
            />
            <button
              type="submit"
              disabled={isBusy || !bulkUsersInput.trim()}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold cursor-pointer disabled:opacity-50 transition-colors shrink-0 h-[38px] flex items-center justify-center self-end sm:self-center"
            >
              {t("featureFlags.addUsers")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  const renderGroupsContent = () => (
    <div className="space-y-6">
      {/* Section 2: Assign Existing Groups */}
      <div className="border border-slate-200 rounded-xl p-5 bg-slate-50/50 shadow-sm">
        <form onSubmit={handleAddGroupSubmit} className="space-y-3">
          <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider select-none">
            {t("featureFlags.assignExistingGroups")}
          </h4>
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="flex-grow">
              <SelectDropdown
                value={selectedGroup}
                onChange={(val) => setSelectedGroup(val)}
                disabled={isBusy}
                placeholder={t("featureFlags.selectGroupPlaceholder")}
                options={availableGroupOptions.map((g) => ({
                  value: g.name,
                  label: formatGroupName(g.name),
                }))}
              />
            </div>
            <button
              type="submit"
              disabled={isBusy || !selectedGroup}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold cursor-pointer disabled:opacity-50 transition-colors shrink-0 h-[38px] self-end sm:self-center"
            >
              {t("featureFlags.addGroupBtn")}
            </button>
          </div>
        </form>
      </div>

      {/* Target Groups Heading and Table */}
      <div className="space-y-3">
        <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider select-none">
          {t("featureFlags.targetGroups")}
        </h4>
        <div className="border border-slate-200 rounded-xl overflow-x-auto shadow-xs bg-white">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/70 text-[10px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200 select-none">
                <th className="px-5 py-3">{t("featureFlags.tableHeaderGroupName")}</th>
                <th className="px-5 py-3">{t("featureFlags.tableHeaderMembers")}</th>
                <th className="px-5 py-3">{t("featureFlags.tableHeaderAddedAt")}</th>
                <th className="px-5 py-3 text-right">{t("common.actions")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {groupRules.length === 0 ? (
                <tr>
                  <td colSpan="4" className="px-5 py-8 text-center text-slate-400">
                    <div className="flex flex-col items-center justify-center gap-1.5 select-none">
                      <FiAlertCircle className="w-5 h-5 text-slate-300" />
                      <span className="text-xs font-medium">{t("featureFlags.noCohortGroupsTargeted")}</span>
                    </div>
                  </td>
                </tr>
              ) : (
                groupRules.map((rule) => {
                  const isRemoving = removingGroup === rule.target_value;
                  const groupObj = availableGroups.find(
                    (g) => g.name.toLowerCase() === rule.target_value.toLowerCase()
                  );
                  return (
                    <tr key={rule.id} className="hover:bg-slate-50/40 transition-colors text-xs">
                      <td className="px-5 py-3 font-bold text-slate-800">
                        {formatGroupName(rule.target_value)}
                      </td>
                      <td className="px-5 py-3 text-slate-500 font-semibold font-mono">
                        {getMemberCount(rule.target_value)}
                      </td>
                      <td className="px-5 py-3 text-slate-500 font-medium">
                        {formatDateTime(rule.created_at)}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              if (groupObj) {
                                setManagingGroupId(groupObj.id);
                              }
                            }}
                            disabled={isBusy || !groupObj}
                            className="inline-flex items-center justify-center p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all cursor-pointer border border-transparent disabled:opacity-50"
                            title={t("featureFlags.manageMembers")}
                          >
                            <FiUsers className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              onDeleteGroup(rule.target_value);
                              if (groupObj && managingGroupId === groupObj.id) {
                                setManagingGroupId(null);
                                setNewMemberId("");
                              }
                            }}
                            disabled={isBusy || isRemoving}
                            className="inline-flex items-center justify-center p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all cursor-pointer border border-transparent disabled:opacity-50"
                            title={t("common.delete")}
                          >
                            {isRemoving ? (
                              <FiLoader className="w-3.5 h-3.5 animate-spin text-red-500" />
                            ) : (
                              <FiTrash2 className="w-4 h-4" />
                            )}
                          </button>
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

      {/* Section 1: Create Group stacked at bottom */}
      <div className="border border-slate-200 rounded-xl p-5 bg-slate-50/50 shadow-sm mt-6">
        <form onSubmit={handleCreateGroupSubmit} className="space-y-4">
          <div>
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider select-none">
              {t("featureFlags.createGroup")}
            </h4>
            <p className="text-[11px] text-slate-400 font-medium mt-1 select-none">
              {t("featureFlags.createGroupDesc")}
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide select-none">
                {t("featureFlags.groupName")}
              </label>
              <input
                type="text"
                required
                placeholder={t("featureFlags.groupNamePlaceholder")}
                value={createGroupName}
                onChange={(e) => setCreateGroupName(e.target.value)}
                disabled={isBusy}
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-semibold text-slate-805 h-[38px]"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide select-none">
                {t("common.description")}
              </label>
              <input
                type="text"
                placeholder={t("featureFlags.groupDescPlaceholder")}
                value={createGroupDesc}
                onChange={(e) => setCreateGroupDesc(e.target.value)}
                disabled={isBusy}
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-semibold text-slate-805 h-[38px]"
              />
            </div>
          </div>
          <div className="flex gap-2 select-none">
            <button
              type="submit"
              disabled={isBusy || !createGroupName.trim()}
              className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold cursor-pointer disabled:opacity-50 transition-colors"
            >
              {t("featureFlags.createGroup")}
            </button>
            <button
              type="button"
              onClick={() => {
                setCreateGroupName("");
                setCreateGroupDesc("");
              }}
              disabled={isBusy}
              className="px-3.5 py-2 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer bg-white"
            >
              {t("featureFlags.reset")}
            </button>
          </div>
        </form>
      </div>

      {/* Manage Members Panel */}
      {managingGroupId && (() => {
        const groupObj = availableGroups.find((g) => g.id === managingGroupId);
        if (!groupObj) return null;

        return (
          <div className="border border-slate-200 rounded-xl p-5 bg-slate-50/50 max-w-xl space-y-4 animate-fade-in relative shadow-sm">
            {/* Close button */}
            <button
              onClick={() => {
                setManagingGroupId(null);
                setNewMemberId("");
              }}
              className="absolute top-4 right-4 text-xs font-semibold text-slate-400 hover:text-slate-600 transition-colors cursor-pointer select-none"
            >
              {t("featureFlags.close")}
            </button>

            <div className="space-y-1">
              <h4 className="text-xs font-bold text-slate-805 uppercase tracking-wide">
                {t("featureFlags.manageMembersTitle", { name: formatGroupName(groupObj.name) })}
              </h4>
              <p className="text-[11px] text-slate-400 font-medium">
                {groupObj.members?.length === 1
                  ? t("featureFlags.currentCohortMembershipOne", { count: groupObj.members?.length ?? 0 })
                  : t("featureFlags.currentCohortMembership", { count: groupObj.members?.length ?? 0 })}
              </p>
            </div>

            {/* Add Member form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const userId = newMemberId.trim();
                if (!userId) return;
                onAddGroupMember(groupObj.id, userId);
                setNewMemberId("");
              }}
              className="flex gap-2 max-w-md"
            >
              <input
                type="text"
                required
                placeholder={t("featureFlags.enterUserIdPlaceholder")}
                value={newMemberId}
                onChange={(e) => setNewMemberId(e.target.value)}
                disabled={isBusy}
                className="flex-grow bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-mono text-slate-850"
              />
              <button
                type="submit"
                disabled={isBusy || !newMemberId.trim()}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold cursor-pointer disabled:opacity-50 shrink-0"
              >
                <FiPlus className="w-3.5 h-3.5" />
                {t("featureFlags.addMember")}
              </button>
            </form>

            {/* Members list */}
            <div className="border border-slate-150 rounded-lg overflow-hidden bg-white max-h-48 overflow-y-auto">
              {!groupObj.members || groupObj.members.length === 0 ? (
                <div className="p-4 text-center text-xs text-slate-400 font-medium">
                  {t("featureFlags.noMembersInGroup")}
                </div>
              ) : (
                <div className="divide-y divide-slate-100 font-mono text-xs">
                  {groupObj.members.map((memberId) => (
                    <div key={memberId} className="px-4 py-2 flex items-center justify-between hover:bg-slate-50/40">
                      <span className="font-bold text-slate-700">{memberId}</span>
                      <button
                        type="button"
                        onClick={() => onDeleteGroupMember(groupObj.id, memberId)}
                        disabled={isBusy}
                        className="p-1 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded transition-all cursor-pointer"
                        title={t("featureFlags.removeUserFromGroupTitle", { memberId })}
                      >
                        <FiTrash2 className="w-3.5 h-3.5 text-slate-400 hover:text-red-500" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        );
      })()}
    </div>
  );

  const renderRolloutContent = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <h4 className="text-xs font-bold text-slate-705 uppercase tracking-wider">
          {t("featureFlags.configureTrafficSplit")}
        </h4>
        {/* Live Badge */}
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
          {rolloutVal}%
        </span>
      </div>

      {/* Slider Control */}
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-slate-400 font-mono">0%</span>
          <input
            type="range"
            min="0"
            max="100"
            value={rolloutVal}
            onChange={(e) => setRolloutVal(Number(e.target.value))}
            disabled={isBusy}
            className="flex-grow h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600 disabled:opacity-50"
          />
          <span className="text-xs font-bold text-slate-400 font-mono">100%</span>
        </div>

        {/* Live Text */}
        <div className="text-xs font-semibold text-slate-600">
          {t("featureFlags.liveStatusEnabled", { rolloutVal })}
        </div>
      </div>

      {/* Explanation */}
      <div className="bg-slate-50 border border-slate-150 rounded-lg p-3 text-xs text-slate-500 leading-relaxed select-none">
        {t("featureFlags.rolloutExplanation")}
      </div>

      {/* Bottom Actions */}
      <div className="flex justify-start">
        <button
          onClick={() => onSaveRollout(rolloutVal)}
          disabled={isBusy || rolloutVal === rolloutPercentage}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold transition-all cursor-pointer disabled:opacity-50 shadow-sm"
        >
          {isBusy && <FiLoader className="w-3.5 h-3.5 animate-spin text-white mr-1" />}
          {t("featureFlags.saveRollout")}
        </button>
      </div>
    </div>
  );

  // ==========================================
  // MAIN COMPONENT RETURNS
  // ==========================================
  if (displayMode === "targeting") {
    return (
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
        {/* Whitelist (User Rules) Card */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-6">
          <div className="border-b border-slate-100 pb-3 select-none">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
              <FiUserCheck className="w-4.5 h-4.5 text-indigo-600" />
              {t("featureFlags.userWhitelistTargeting")}
            </h3>
            <p className="text-xs text-slate-400 font-medium mt-1">
              {t("featureFlags.userWhitelistTargetingDesc")}
            </p>
          </div>
          {renderUsersContent()}
        </div>

        {/* Groups (Cohort Rules) Card */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-6">
          <div className="border-b border-slate-100 pb-3 select-none">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
              <FiUsers className="w-4.5 h-4.5 text-indigo-600" />
              {t("featureFlags.cohortGroupTargeting")}
            </h3>
            <p className="text-xs text-slate-400 font-medium mt-1">
              {t("featureFlags.cohortGroupTargetingDesc")}
            </p>
          </div>
          {renderGroupsContent()}
        </div>
      </div>
    );
  }

  if (displayMode === "rollout") {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm max-w-2xl space-y-6">
        <div className="border-b border-slate-100 pb-3 select-none">
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <FiSliders className="w-4.5 h-4.5 text-indigo-600" />
            {t("featureFlags.percentageRolloutTitle")}
          </h3>
          <p className="text-xs text-slate-400 font-medium mt-1">
            {t("featureFlags.percentageRolloutDesc")}
          </p>
        </div>
        {renderRolloutContent()}
      </div>
    );
  }

  // Fallback Tabbed Rendering
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
      {/* Title section */}
      <div className="border-b border-slate-100 pb-3 select-none">
        <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
          {t("featureFlags.targetingRules")}
        </h3>
        <p className="text-xs text-slate-400 font-medium mt-1">
          {t("featureFlags.defineWhoGetsFlag")}
        </p>
      </div>

      {/* Tabs list */}
      <div className="flex border-b border-slate-150 mb-6 mt-4 select-none">
        <button
          onClick={() => setActiveTab("users")}
          className={`flex items-center gap-2 px-4 py-2.5 border-b-2 text-xs font-bold transition-all cursor-pointer ${
            activeTab === "users"
              ? "border-indigo-600 text-indigo-655"
              : "border-transparent text-slate-500 hover:text-slate-700"
          }`}
        >
          <FiUserCheck className="w-4 h-4" />
          {t("featureFlags.usersWhitelistTab")}
        </button>

        <button
          onClick={() => setActiveTab("groups")}
          className={`flex items-center gap-2 px-4 py-2.5 border-b-2 text-xs font-bold transition-all cursor-pointer ${
            activeTab === "groups"
              ? "border-indigo-600 text-indigo-655"
              : "border-transparent text-slate-500 hover:text-slate-700"
          }`}
        >
          <FiUsers className="w-4 h-4" />
          {t("featureFlags.groupsTab")}
        </button>

        <button
          onClick={() => setActiveTab("rollout")}
          className={`flex items-center gap-2 px-4 py-2.5 border-b-2 text-xs font-bold transition-all cursor-pointer ${
            activeTab === "rollout"
              ? "border-indigo-600 text-indigo-655"
              : "border-transparent text-slate-500 hover:text-slate-700"
          }`}
        >
          <FiSliders className="w-4 h-4" />
          {t("featureFlags.rolloutTab")}
        </button>
      </div>

      {/* Tab Panels */}
      <div>
        {activeTab === "users" && renderUsersContent()}
        {activeTab === "groups" && renderGroupsContent()}
        {activeTab === "rollout" && renderRolloutContent()}
      </div>
    </div>
  );
}
