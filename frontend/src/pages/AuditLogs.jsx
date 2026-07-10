import { useState } from "react";
import { FiActivity, FiClock, FiSearch, FiSliders, FiPlus, FiToggleLeft } from "react-icons/fi";

const MOCK_AUDIT_LOGS = [
  {
    id: 1,
    action: "FLAG_TOGGLED",
    details: "Toggled flag state to ENABLED",
    flagKey: "new-user-onboarding-v2",
    environment: "Production",
    actor: "sarah.connor@company.com",
    timestamp: "2026-07-05T15:32:00Z",
    badgeColor: "bg-emerald-50 text-emerald-700 border-emerald-100",
    icon: FiToggleLeft,
  },
  {
    id: 2,
    action: "ROLLOUT_UPDATED",
    details: "Updated rollout percentage to 45%",
    flagKey: "checkout-optimization-ab",
    environment: "Production",
    actor: "john.doe@company.com",
    timestamp: "2026-07-05T14:15:00Z",
    badgeColor: "bg-amber-50 text-amber-700 border-amber-100",
    icon: FiSliders,
  },
  {
    id: 3,
    action: "FLAG_CREATED",
    details: "Created new feature flag",
    flagKey: "dark-mode-testing",
    environment: "Staging",
    actor: "alice.smith@company.com",
    timestamp: "2026-07-05T11:04:00Z",
    badgeColor: "bg-indigo-50 text-indigo-700 border-indigo-100",
    icon: FiPlus,
  },
  {
    id: 4,
    action: "TARGET_ADDED",
    details: "Added targeting rule for user 'usr_94821'",
    flagKey: "new-user-onboarding-v2",
    environment: "Staging",
    actor: "sarah.connor@company.com",
    timestamp: "2026-07-04T18:44:00Z",
    badgeColor: "bg-sky-50 text-sky-700 border-sky-100",
    icon: FiActivity,
  },
  {
    id: 5,
    action: "FLAG_TOGGLED",
    details: "Toggled flag state to DISABLED",
    flagKey: "legacy-payment-gateway",
    environment: "Production",
    actor: "admin@company.com",
    timestamp: "2026-07-04T09:12:00Z",
    badgeColor: "bg-slate-100 text-slate-700 border-slate-200",
    icon: FiToggleLeft,
  },
];

export default function AuditLogs() {
  const [searchTerm, setSearchTerm] = useState("");
  const [envFilter, setEnvFilter] = useState("all");

  const filteredLogs = MOCK_AUDIT_LOGS.filter((log) => {
    const term = searchTerm.toLowerCase();
    const matchesSearch =
      log.flagKey.toLowerCase().includes(term) ||
      log.actor.toLowerCase().includes(term) ||
      log.details.toLowerCase().includes(term);

    const matchesEnv = envFilter === "all" || log.environment === envFilter;

    return matchesSearch && matchesEnv;
  });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">Audit Logs</h1>
        <p className="text-sm text-slate-500 mt-1">
          Historical record of feature flag updates, targeting rule changes, and rollout logs.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between">
        {/* Search */}
        <div className="relative flex-grow max-w-lg">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <FiSearch className="w-5 h-5" />
          </div>
          <input
            type="text"
            placeholder="Search by flag key, actor, details..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-11 pr-4 py-2.5 bg-white border border-slate-200/80 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-200 shadow-sm"
          />
        </div>

        {/* Environment Filter */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider whitespace-nowrap">
            Environment:
          </span>
          <select
            value={envFilter}
            onChange={(e) => setEnvFilter(e.target.value)}
            className="bg-white px-3 py-2 border border-slate-200/80 rounded-xl text-sm font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 cursor-pointer shadow-sm"
          >
            <option value="all">All Environments</option>
            <option value="Production">Production</option>
            <option value="Staging">Staging</option>
          </select>
        </div>
      </div>

      {/* Logs Layout (Side-by-side: left timeline, right stats) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Main Logs Table / Timeline List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm shadow-slate-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-xs font-semibold text-slate-400 uppercase bg-slate-50/50">
                    <th className="px-6 py-4">Activity</th>
                    <th className="px-6 py-4">Target Flag</th>
                    <th className="px-6 py-4">Environment</th>
                    <th className="px-6 py-4">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredLogs.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="px-6 py-12 text-center text-slate-400">
                        No audit events matching criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredLogs.map((log) => {
                      const Icon = log.icon;
                      return (
                        <tr key={log.id} className="hover:bg-slate-50/30 transition-colors">
                          <td className="px-6 py-4">
                            <div className="flex items-start gap-3">
                              <div className={`p-2 rounded-lg border shrink-0 ${log.badgeColor}`}>
                                <Icon className="w-4 h-4" />
                              </div>
                              <div>
                                <span className="block text-sm font-semibold text-slate-800 leading-snug">
                                  {log.details}
                                </span>
                                <span className="block text-xs text-slate-400 mt-0.5">
                                  By {log.actor}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 font-mono text-xs text-indigo-600 font-semibold">
                            {log.flagKey}
                          </td>
                          <td className="px-6 py-4 text-xs font-semibold">
                            <span
                              className={`px-2 py-0.5 rounded-full border ${
                                log.environment === "Production"
                                  ? "bg-rose-50 text-rose-700 border-rose-100"
                                  : "bg-amber-50 text-amber-700 border-amber-100"
                              }`}
                            >
                              {log.environment}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-slate-500 text-xs font-medium whitespace-nowrap">
                            <div className="flex items-center gap-1.5">
                              <FiClock className="w-3.5 h-3.5" />
                              {new Date(log.timestamp).toLocaleString("en-US", {
                                month: "short",
                                day: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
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

        {/* Right Sidebar: Timeline Feed View */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 space-y-6">
          <div>
            <h2 className="text-lg font-bold text-slate-800">Timeline Feed</h2>
            <p className="text-xs text-slate-400 mt-0.5">Chronological list of recent interactions</p>
          </div>

          <div className="relative border-l border-slate-100 pl-4 space-y-6">
            {filteredLogs.slice(0, 4).map((log) => (
              <div key={log.id} className="relative">
                {/* Connector Dot */}
                <span className="absolute -left-[21px] top-1.5 flex items-center justify-center w-2.5 h-2.5 rounded-full bg-indigo-600 ring-4 ring-white" />

                <div className="space-y-1">
                  <span className="block text-xs font-semibold text-slate-500">
                    {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  <p className="text-sm text-slate-800 font-semibold">{log.details}</p>
                  <span className="block text-xs text-indigo-600 font-mono font-medium">{log.flagKey}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}