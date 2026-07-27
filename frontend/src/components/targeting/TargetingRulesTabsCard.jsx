import React, { useState } from "react";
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
  flag,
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
}) {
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
  React.useEffect(() => {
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
    } catch (e) {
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
      .split("\n")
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
      {/* Top row forms: Add User and Bulk Add Users side by side */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        {/* Single user form */}
        <div className="border border-slate-200 rounded-xl p-5 bg-slate-50/50 flex flex-col justify-between shadow-sm">
          <form onSubmit={handleAddUserSubmit} className="space-y-4">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              ADD USER
            </h4>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="User ID input"
                value={userIdInput}
                onChange={(e) => setUserIdInput(e.target.value)}
                disabled={isBusy}
                className="flex-grow bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-mono text-slate-800"
              />
              <button
                type="submit"
                disabled={isBusy || !userIdInput.trim()}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold cursor-pointer disabled:opacity-50 transition-colors shrink-0"
              >
                Add User
              </button>
            </div>
          </form>
        </div>

        {/* Bulk add form */}
        <div className="border border-slate-200 rounded-xl p-5 bg-slate-50/50 flex flex-col justify-between shadow-sm">
          <form onSubmit={handleBulkAddSubmit} className="space-y-4">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              BULK ADD USERS
            </h4>
            <div className="flex items-end gap-2">
              <textarea
                rows={1}
                placeholder="Enter user IDs (one per line)"
                value={bulkUsersInput}
                onChange={(e) => setBulkUsersInput(e.target.value)}
                disabled={isBusy}
                className="flex-grow bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-mono text-slate-800 placeholder-slate-400 min-h-[38px] resize-none"
              />
              <button
                type="submit"
                disabled={isBusy || !bulkUsersInput.trim()}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold cursor-pointer disabled:opacity-50 transition-colors shrink-0"
              >
                Add Users
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Search Input */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
          <FiSearch className="w-4 h-4" />
        </div>
        <input
          type="text"
          placeholder="Search whitelisted user..."
          value={userSearchTerm}
          onChange={(e) => {
            setUserSearchTerm(e.target.value);
            setUserPage(1);
          }}
          className="w-full pl-10 pr-3 py-2 bg-white border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-mono text-slate-800"
        />
      </div>

      {/* Whitelist table */}
      <div className="border border-slate-200 rounded-xl overflow-hidden shadow-xs bg-white">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/70 text-[10px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200 select-none">
              <th className="px-5 py-3">User ID</th>
              <th className="px-5 py-3">Added At</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {paginatedUserRules.length === 0 ? (
              <tr>
                <td colSpan="3" className="px-5 py-8 text-center text-slate-400">
                  <div className="flex flex-col items-center justify-center gap-1.5 select-none">
                    <FiAlertCircle className="w-5 h-5 text-slate-300" />
                    <span className="text-xs font-medium">
                      {userSearchTerm.trim() ? "No matching user IDs found" : "No user whitelisted"}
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
                        title="Delete user Whitelist rule"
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
            Showing <strong className="text-slate-660">{userStartIndex + 1}</strong> to{" "}
            <strong className="text-slate-660">
              {Math.min(userStartIndex + itemsPerPage, filteredUserRules.length)}
            </strong>{" "}
            of <strong className="text-slate-660">{filteredUserRules.length}</strong> whitelisted users
          </span>

          <div className="inline-flex items-center gap-1">
            <button
              onClick={() => setUserPage((p) => Math.max(1, p - 1))}
              disabled={userPage === 1 || isBusy}
              className="px-2.5 py-1 text-[10px] font-semibold border border-slate-200 rounded hover:bg-slate-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer bg-white"
            >
              Previous
            </button>
            <span className="text-[10px] font-semibold text-slate-500 px-2 font-mono">
              {userPage} / {userTotalPages}
            </span>
            <button
              onClick={() => setUserPage((p) => Math.min(userTotalPages, p + 1))}
              disabled={userPage === userTotalPages || isBusy}
              className="px-2 py-1 text-[10px] font-semibold border border-slate-200 rounded hover:bg-slate-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer bg-white"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );

  const renderGroupsContent = () => (
    <div className="space-y-6">
      {/* Create Group and Assign Existing Groups side-by-side */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        {/* Section 1: Create Group */}
        <div className="border border-slate-200 rounded-xl p-5 bg-slate-50/50 shadow-sm flex flex-col justify-between">
          <form onSubmit={handleCreateGroupSubmit} className="space-y-4">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Create Group
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                  Group Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. early_testers"
                  value={createGroupName}
                  onChange={(e) => setCreateGroupName(e.target.value)}
                  disabled={isBusy}
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-semibold text-slate-800"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                  Description
                </label>
                <input
                  type="text"
                  placeholder="Description for this group"
                  value={createGroupDesc}
                  onChange={(e) => setCreateGroupDesc(e.target.value)}
                  disabled={isBusy}
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-semibold text-slate-800"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={isBusy || !createGroupName.trim()}
                className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold cursor-pointer disabled:opacity-50 transition-colors"
              >
                Create Group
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
                Reset
              </button>
            </div>
          </form>
        </div>

        {/* Section 2: Assign Existing Groups */}
        <div className="border border-slate-200 rounded-xl p-5 bg-slate-50/50 shadow-sm flex flex-col justify-between">
          <form onSubmit={handleAddGroupSubmit} className="space-y-4">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Assign Existing Groups
            </h4>
            <div className="space-y-1">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                Select a Group
              </label>
              <select
                value={selectedGroup}
                onChange={(e) => setSelectedGroup(e.target.value)}
                disabled={isBusy}
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-semibold cursor-pointer text-slate-800"
              >
                <option value="">Select a group</option>
                {availableGroupOptions.map((g) => (
                  <option key={g.name} value={g.name}>
                    {formatGroupName(g.name)}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex justify-start">
              <button
                type="submit"
                disabled={isBusy || !selectedGroup}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold cursor-pointer disabled:opacity-50 transition-colors shrink-0"
              >
                + Add Group
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Target Groups Heading and Table */}
      <div className="space-y-3">
        <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
          Target Groups
        </h4>
        <div className="border border-slate-200 rounded-xl overflow-hidden shadow-xs bg-white">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/70 text-[10px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200 select-none">
                <th className="px-5 py-3">Group Name</th>
                <th className="px-5 py-3">Members</th>
                <th className="px-5 py-3">Added At</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {groupRules.length === 0 ? (
                <tr>
                  <td colSpan="4" className="px-5 py-8 text-center text-slate-400">
                    <div className="flex flex-col items-center justify-center gap-1.5 select-none">
                      <FiAlertCircle className="w-5 h-5 text-slate-300" />
                      <span className="text-xs font-medium">No segment groups targeted</span>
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
                            title="Manage Members"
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
                            title="Delete group targeting rule"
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
              Close
            </button>

            <div className="space-y-1">
              <h4 className="text-xs font-bold text-slate-805 uppercase tracking-wide">
                Manage Members: {formatGroupName(groupObj.name)}
              </h4>
              <p className="text-[11px] text-slate-400 font-medium">
                Current Cohort Membership &mdash; {groupObj.members?.length ?? 0} {groupObj.members?.length === 1 ? "user" : "users"}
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
                placeholder="Enter user ID (e.g. 104)"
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
                Add Member
              </button>
            </form>

            {/* Members list */}
            <div className="border border-slate-150 rounded-lg overflow-hidden bg-white max-h-48 overflow-y-auto">
              {!groupObj.members || groupObj.members.length === 0 ? (
                <div className="p-4 text-center text-xs text-slate-400 font-medium">
                  No members in this group yet.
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
                        title={`Remove user ${memberId} from group`}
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
          Configure Traffic Allocation Split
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
          Live status: <span className="text-indigo-600 font-bold">Enabled for {rolloutVal}% of users.</span>
        </div>
      </div>

      {/* Explanation */}
      <div className="bg-slate-50 border border-slate-150 rounded-lg p-3 text-xs text-slate-500 leading-relaxed select-none">
        Users not matched by whitelist or groups are evaluated using deterministic percentage rollout.
      </div>

      {/* Bottom Actions */}
      <div className="flex justify-start">
        <button
          onClick={() => onSaveRollout(rolloutVal)}
          disabled={isBusy || rolloutVal === rolloutPercentage}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold transition-all cursor-pointer disabled:opacity-50 shadow-sm"
        >
          {isBusy && <FiLoader className="w-3.5 h-3.5 animate-spin text-white mr-1" />}
          Save Rollout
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
              User Whitelist Targeting
            </h3>
            <p className="text-xs text-slate-400 font-medium mt-1">
              Add individual user IDs to explicitly enable this feature flag.
            </p>
          </div>
          {renderUsersContent()}
        </div>

        {/* Groups (Cohort Rules) Card */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-6">
          <div className="border-b border-slate-100 pb-3 select-none">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
              <FiUsers className="w-4.5 h-4.5 text-indigo-600" />
              Cohort Group Targeting
            </h3>
            <p className="text-xs text-slate-400 font-medium mt-1">
              Target cohorts of users by assigning predefined user groups.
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
            Percentage Rollout traffic Configuration
          </h3>
          <p className="text-xs text-slate-400 font-medium mt-1">
            Perform a sticky percentage rollout of this feature flag.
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
          Targeting Rules
        </h3>
        <p className="text-xs text-slate-400 font-medium mt-1">
          Define who gets this feature flag.
        </p>
      </div>

      {/* Tabs list */}
      <div className="flex border-b border-slate-150 mb-6 mt-4 select-none">
        <button
          onClick={() => setActiveTab("users")}
          className={`flex items-center gap-2 px-4 py-2.5 border-b-2 text-xs font-bold transition-all cursor-pointer ${
            activeTab === "users"
              ? "border-indigo-600 text-indigo-650"
              : "border-transparent text-slate-500 hover:text-slate-700"
          }`}
        >
          <FiUserCheck className="w-4 h-4" />
          Users (Whitelist)
        </button>

        <button
          onClick={() => setActiveTab("groups")}
          className={`flex items-center gap-2 px-4 py-2.5 border-b-2 text-xs font-bold transition-all cursor-pointer ${
            activeTab === "groups"
              ? "border-indigo-600 text-indigo-650"
              : "border-transparent text-slate-500 hover:text-slate-700"
          }`}
        >
          <FiUsers className="w-4 h-4" />
          Groups
        </button>

        <button
          onClick={() => setActiveTab("rollout")}
          className={`flex items-center gap-2 px-4 py-2.5 border-b-2 text-xs font-bold transition-all cursor-pointer ${
            activeTab === "rollout"
              ? "border-indigo-600 text-indigo-650"
              : "border-transparent text-slate-500 hover:text-slate-700"
          }`}
        >
          <FiSliders className="w-4 h-4" />
          Rollout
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
