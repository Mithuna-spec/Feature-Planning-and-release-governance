import React, { useState } from "react";
import { FiSearch, FiTrash2, FiLoader, FiAlertCircle, FiPlus, FiUsers } from "react-icons/fi";

export default function Whitelist({
  whitelist,
  removingUser,
  onRemoveUser,
  isBusy,
  onAddUserClick,
  onBulkAddClick,
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const filteredUsers = whitelist.filter((user) => {
    const val = typeof user === "string" ? user : user.target_value;
    return val?.toLowerCase().includes(searchTerm.trim().toLowerCase());
  });

  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedUsers = filteredUsers.slice(startIndex, startIndex + itemsPerPage);

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const getUserValue = (user) => {
    return typeof user === "string" ? user : user.target_value;
  };

  return (
    <div
      id="whitelist-section"
      className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-4"
    >
      {/* Header Area */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 select-none">
        <div className="space-y-0.5">
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
            Whitelist
          </h3>
          <p className="text-[11px] text-slate-400 font-medium">
            Users listed here will always receive this feature.
          </p>
        </div>

        {/* Local Add Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={onAddUserClick}
            disabled={isBusy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold transition-all cursor-pointer disabled:opacity-50 shadow-2xs"
          >
            <FiPlus className="w-3.5 h-3.5" />
            + Add User
          </button>
          <button
            onClick={onBulkAddClick}
            disabled={isBusy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold transition-all cursor-pointer disabled:opacity-50 shadow-2xs"
          >
            <FiUsers className="w-3.5 h-3.5" />
            + Bulk Add
          </button>
        </div>
      </div>

      {/* Search Input & Table */}
      <div className="space-y-3">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <FiSearch className="w-4 h-4" />
          </div>
          <input
            type="text"
            placeholder="Search whitelisted users..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-9 pr-3 py-2 bg-slate-550 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-400 focus:border-slate-400 font-mono text-slate-850"
          />
        </div>

        <div className="border border-slate-150 rounded-lg overflow-hidden bg-slate-50/20">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-150 select-none">
                <th className="px-5 py-3">User ID</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {paginatedUsers.length === 0 ? (
                <tr>
                  <td colSpan="3" className="px-5 py-10 text-center text-slate-400">
                    <div className="flex flex-col items-center justify-center gap-2 select-none">
                      <FiAlertCircle className="w-6 h-6 text-slate-350" />
                      <span className="text-[11px] font-medium">
                        {searchTerm.trim() ? "No matching whitelisted users found" : "No whitelisted users configured"}
                      </span>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedUsers.map((user) => {
                  const userIdVal = getUserValue(user);
                  const isUserRemoving = removingUser === userIdVal;
                  return (
                    <tr key={userIdVal} className="hover:bg-slate-50/30 transition-colors text-xs">
                      <td className="px-5 py-3.5 font-mono font-bold text-slate-750">
                        {userIdVal}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-600 select-none">
                          <span className="w-1 h-1 rounded-full bg-emerald-500"></span>
                          Bypass Active
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          onClick={() => onRemoveUser(userIdVal)}
                          disabled={isBusy || isUserRemoving}
                          className="inline-flex items-center justify-center p-1.5 text-slate-450 hover:text-red-655 hover:bg-red-50 rounded transition-all cursor-pointer border border-transparent"
                          title="Remove user from whitelist"
                        >
                          {isUserRemoving ? (
                            <FiLoader className="w-3.5 h-3.5 animate-spin text-red-550" />
                          ) : (
                            <FiTrash2 className="w-3.5 h-3.5" />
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
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-2 select-none">
          <span className="text-[10px] text-slate-400 font-medium">
            Showing <strong className="text-slate-600">{startIndex + 1}</strong> to{" "}
            <strong className="text-slate-600">
              {Math.min(startIndex + itemsPerPage, filteredUsers.length)}
            </strong>{" "}
            of <strong className="text-slate-600">{filteredUsers.length}</strong> whitelisted users
          </span>

          <div className="inline-flex items-center gap-1">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1 || isBusy}
              className="px-2.5 py-1 text-[10px] font-semibold border border-slate-200 rounded-md hover:bg-slate-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer bg-white"
            >
              Previous
            </button>
            <span className="text-[10px] font-semibold text-slate-500 px-2 font-mono">
              {currentPage} / {totalPages}
            </span>
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages || isBusy}
              className="px-2.5 py-1 text-[10px] font-semibold border border-slate-200 rounded-md hover:bg-slate-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer bg-white"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
