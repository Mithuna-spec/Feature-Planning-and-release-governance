import React, { useState } from "react";
import {
  FiUsers,
  FiSearch,
  FiPlus,
  FiX,
  FiChevronDown,
  FiChevronUp,
  FiLoader,
  FiAlertCircle,
} from "react-icons/fi";

export default function GroupTargeting({
  targetGroups,
  availableGroupsList,
  onAddGroup,
  onRemoveGroup,
  removingGroup,
  isBusy,
}) {
  const [searchLeft, setSearchLeft] = useState("");
  
  // Track expanded state for groups
  const [expandedAvailableGroups, setExpandedAvailableGroups] = useState({});
  const [expandedTargetGroups, setExpandedTargetGroups] = useState({});

  const toggleExpandAvailable = (groupName) => {
    setExpandedAvailableGroups((prev) => ({
      ...prev,
      [groupName]: !prev[groupName],
    }));
  };

  const toggleExpandTarget = (groupName) => {
    setExpandedTargetGroups((prev) => ({
      ...prev,
      [groupName]: !prev[groupName],
    }));
  };

  const formatGroupName = (name) => {
    if (!name) return "";
    return name
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  const filteredAvailable = availableGroupsList.filter((g) => {
    return (
      g.name.toLowerCase().includes(searchLeft.trim().toLowerCase()) ||
      g.description?.toLowerCase().includes(searchLeft.trim().toLowerCase())
    );
  });

  const targetedNames = new Set(targetGroups.map((tg) => tg.group_name.toLowerCase()));

  return (
    <div
      id="groups-section"
      className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-4"
    >
      {/* Title & Subtitle */}
      <div>
        <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
          Group Targeting
        </h3>
        <p className="text-[11px] text-slate-400 font-medium mt-1">
          Users belonging to these groups will receive this feature.
        </p>
      </div>

      {/* Side-by-side Columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        
        {/* LEFT COLUMN: AVAILABLE GROUPS */}
        <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/20 flex flex-col justify-between min-h-[360px]">
          <div className="space-y-3">
            <div className="flex items-center justify-between select-none">
              <h4 className="text-[11px] font-bold text-slate-700 uppercase tracking-wide">
                Available Groups
              </h4>
              <span className="text-[9px] font-mono text-slate-400 font-semibold bg-slate-100 px-1.5 py-0.5 rounded">
                Database Catalog
              </span>
            </div>

            {/* Search Input */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-400">
                <FiSearch className="w-3.5 h-3.5" />
              </div>
              <input
                type="text"
                placeholder="Search groups catalog..."
                value={searchLeft}
                onChange={(e) => setSearchLeft(e.target.value)}
                className="w-full pl-8.5 pr-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-400 focus:border-slate-400 text-slate-850 font-medium"
              />
            </div>

            {/* Catalog list */}
            <div className="max-h-[260px] overflow-y-auto space-y-2 pr-1">
              {filteredAvailable.length === 0 ? (
                <div className="text-center py-8 text-slate-400 text-xs">
                  <FiAlertCircle className="w-6 h-6 mx-auto mb-1.5 text-slate-350" />
                  No groups found
                </div>
              ) : (
                filteredAvailable.map((group) => {
                  const isAlreadyTargeted = targetedNames.has(group.name.toLowerCase());
                  const memberCount = group.members?.length ?? 0;
                  const isExpanded = !!expandedAvailableGroups[group.name];

                  return (
                    <div
                      key={group.id}
                      className={`border rounded-lg bg-white overflow-hidden transition-all ${
                        isAlreadyTargeted
                          ? "border-slate-150 bg-slate-50/50 opacity-80"
                          : "border-slate-200/80 hover:border-slate-350"
                      }`}
                    >
                      <div className="p-2.5 flex items-center justify-between gap-3">
                        <div
                          onClick={() => toggleExpandAvailable(group.name)}
                          className="min-w-0 flex-grow cursor-pointer select-none"
                        >
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold text-slate-800 truncate block">
                              {formatGroupName(group.name)}
                            </span>
                            {isExpanded ? (
                              <FiChevronUp className="w-3 h-3 text-slate-400 shrink-0" />
                            ) : (
                              <FiChevronDown className="w-3 h-3 text-slate-400 shrink-0" />
                            )}
                          </div>
                          <p className="text-[10px] text-slate-400 truncate">
                            {group.description || "No description provided."}
                          </p>
                          <span className="text-[9px] font-semibold text-slate-450 bg-slate-50 border border-slate-150 px-1.5 py-0.2 rounded inline-block mt-0.5">
                            {memberCount} {memberCount === 1 ? "member" : "members"}
                          </span>
                        </div>

                        {/* Add button */}
                        <button
                          type="button"
                          disabled={isAlreadyTargeted || isBusy}
                          onClick={() => onAddGroup(group.name)}
                          className={`p-1.5 rounded transition-all shrink-0 cursor-pointer ${
                            isAlreadyTargeted
                              ? "text-emerald-600 bg-emerald-50 border border-emerald-100"
                              : "text-slate-500 hover:text-indigo-600 bg-slate-50 hover:bg-indigo-50 border border-slate-200"
                          }`}
                        >
                          {isAlreadyTargeted ? (
                            <span className="text-[9px] font-extrabold px-0.5">✓</span>
                          ) : (
                            <FiPlus className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>

                      {/* Expanded members */}
                      {isExpanded && (
                        <div className="p-2.5 bg-slate-50/50 border-t border-slate-150/70 space-y-1.5">
                          <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider block">
                            Group User IDs
                          </span>
                          {memberCount === 0 ? (
                            <span className="text-[10px] text-slate-455 italic">Group has no members.</span>
                          ) : (
                            <div className="flex flex-wrap gap-1">
                              {group.members.map((m) => (
                                <span
                                  key={m}
                                  className="inline-flex px-1.5 py-0.5 bg-white border border-slate-200 rounded font-mono text-[9px] font-bold text-slate-655"
                                >
                                  {m}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: SELECTED TARGET GROUPS */}
        <div className="border border-slate-200 rounded-xl p-4 bg-white flex flex-col justify-between min-h-[360px]">
          <div className="space-y-3">
            <div className="flex items-center justify-between select-none">
              <h4 className="text-[11px] font-bold text-slate-705 uppercase tracking-wide">
                Selected Groups
              </h4>
              <span className="text-[9px] font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 px-1.5 py-0.5 rounded">
                Active segments
              </span>
            </div>

            {/* Selected targeted list */}
            <div className="max-h-[300px] overflow-y-auto space-y-2 pr-1">
              {targetGroups.length === 0 ? (
                <div className="text-center py-12 text-slate-400 text-xs">
                  <FiUsers className="w-8 h-8 mx-auto mb-1.5 text-slate-350" />
                  No targeted groups.
                  <p className="text-[10px] text-slate-455 mt-1 max-w-[160px] mx-auto leading-normal">
                    Select a group from the available catalog list on the left to target it.
                  </p>
                </div>
              ) : (
                targetGroups.map((group) => {
                  const isExpanded = !!expandedTargetGroups[group.group_name];
                  const isGroupRemoving = removingGroup === group.group_name;
                  const formattedName = formatGroupName(group.group_name);
                  const memberCount = group.members?.length ?? 0;

                  return (
                    <div
                      key={group.group_name}
                      className="border border-slate-200 rounded-lg bg-slate-50/20 overflow-hidden"
                    >
                      <div className="p-2.5 bg-slate-50/50 flex items-center justify-between gap-3">
                        <div
                          onClick={() => toggleExpandTarget(group.group_name)}
                          className="min-w-0 flex-grow cursor-pointer select-none"
                        >
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold text-slate-850 truncate block">
                              {formattedName}
                            </span>
                            {isExpanded ? (
                              <FiChevronUp className="w-3 h-3 text-slate-400 shrink-0" />
                            ) : (
                              <FiChevronDown className="w-3 h-3 text-slate-400 shrink-0" />
                            )}
                          </div>
                          <span className="text-[9px] font-semibold text-slate-400 block mt-0.5">
                            {memberCount} {memberCount === 1 ? "member" : "members"}
                          </span>
                        </div>

                        {/* Remove button */}
                        <button
                          type="button"
                          disabled={isBusy || isGroupRemoving}
                          onClick={() => onRemoveGroup(group.group_name)}
                          className="p-1.5 text-slate-455 hover:text-red-655 hover:bg-red-50 rounded transition-colors cursor-pointer border border-transparent"
                        >
                          {isGroupRemoving ? (
                            <FiLoader className="w-3.5 h-3.5 animate-spin text-red-550" />
                          ) : (
                            <FiX className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>

                      {/* Expanded chips list */}
                      {isExpanded && (
                        <div className="p-2.5 bg-white border-t border-slate-150 space-y-1.5">
                          <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider block">
                            Target Member User IDs
                          </span>
                          {memberCount === 0 ? (
                            <span className="text-[10px] text-slate-455 italic">Group has no members.</span>
                          ) : (
                            <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto">
                              {group.members.map((m) => (
                                <span
                                  key={m}
                                  className="inline-flex px-1.5 py-0.5 bg-slate-50 border border-slate-200 rounded font-mono text-[9px] font-bold text-slate-700"
                                >
                                  {m}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
