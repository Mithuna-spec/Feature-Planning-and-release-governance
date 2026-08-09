import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import {
  FiActivity,
  FiClock,
  FiSearch,
  FiSliders,
  FiPlus,
  FiToggleLeft,
  FiRefreshCw,
  FiEye,
  FiX,
  FiPlayCircle,
  FiRotateCcw,
} from "react-icons/fi";
import { getAllAuditLogs } from "../services/auditLogService";
import api from "../services/api";
import PageHeader from "../components/common/PageHeader";
import DataTable from "../components/common/DataTable";
import Pagination from "../components/common/Pagination";
import SelectDropdown from "../components/common/SelectDropdown";


const actionMetaMap = {
  CREATE_FLAG: {
    label: "Create Flag",
    badgeColor: "bg-indigo-50 text-indigo-700 border-indigo-100",
    icon: FiPlus,
  },
  UPDATE_FLAG: {
    label: "Update Flag",
    badgeColor: "bg-amber-50 text-amber-700 border-amber-100",
    icon: FiToggleLeft,
  },
  ADD_USER_RULE: {
    label: "Add User Rule",
    badgeColor: "bg-sky-50 text-sky-700 border-sky-100",
    icon: FiSliders,
  },
  ADD_GROUP_RULE: {
    label: "Add Group Rule",
    badgeColor: "bg-sky-50 text-sky-700 border-sky-100",
    icon: FiSliders,
  },
  ADD_ROLLOUT_RULE: {
    label: "Add Rollout Rule",
    badgeColor: "bg-violet-50 text-violet-750 border-violet-100",
    icon: FiSliders,
  },
  DELETE_TARGETING_RULE: {
    label: "Delete Rule",
    badgeColor: "bg-rose-50 text-rose-700 border-rose-100",
    icon: FiX,
  },
  UPDATE_TARGETING_RULE: {
    label: "Update Rule",
    badgeColor: "bg-sky-50 text-sky-700 border-sky-100",
    icon: FiSliders,
  },
  EVALUATE: {
    label: "Evaluate Flag",
    badgeColor: "bg-emerald-50 text-emerald-700 border-emerald-100",
    icon: FiPlayCircle,
  },
  ROLLBACK: {
    label: "Rollback",
    badgeColor: "bg-purple-50 text-purple-750 border-purple-100",
    icon: FiRotateCcw,
  },
};

export default function AuditLogs() {
  const { t, i18n } = useTranslation();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [searchTerm, setSearchTerm] = useState("");
  const [envFilter, setEnvFilter] = useState("");
  const [actionFilter, setActionFilter] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [sortOrder, setSortOrder] = useState("desc");
  const [selectedLog, setSelectedLog] = useState(null);

  // Fetch all environments (for environment filter mapping)
  const { data: environments = [] } = useQuery({
    queryKey: ["environments"],
    queryFn: async () => {
      const res = await api.get("/environments");
      return res.data;
    },
  });

  // Fetch audit logs paginated & filtered from server
  const {
    data: paginatedData = { items: [], total: 0, total_pages: 1, has_next: false, has_previous: false },
    isLoading,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: [
      "auditLogs",
      page,
      limit,
      searchTerm,
      envFilter,
      actionFilter,
      startDate,
      endDate,
      sortOrder,
    ],
    queryFn: () =>
      getAllAuditLogs({
        page,
        limit,
        search: searchTerm || undefined,
        environment_id: envFilter || undefined,
        action: actionFilter || undefined,
        start_date: startDate || undefined,
        end_date: endDate || undefined,
        sort: sortOrder,
      }),
  });

  // Reset to first page when filters change
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPage(1);
  }, [searchTerm, envFilter, actionFilter, startDate, endDate, sortOrder]);

  const getActionMeta = (action) => {
    const meta = actionMetaMap[action] || {
      label: action || "Unknown Action",
      badgeColor: "bg-slate-50 text-slate-700 border-slate-250",
      icon: FiActivity,
    };
    return {
      ...meta,
      label: action
        ? t(`auditLogs.action_${action.toLowerCase()}`, meta.label)
        : t("auditLogs.action_unknown", "Unknown Action"),
    };
  };

  const formatJson = (val) => {
    if (!val) return "null";
    try {
      const parsed = typeof val === "string" ? JSON.parse(val) : val;
      return JSON.stringify(parsed, null, 2);
    } catch {
      return String(val);
    }
  };

  const columns = [
    {
      key: "action",
      label: t("auditLogs.tableHeaderAction"),
      render: (row) => {
        const meta = getActionMeta(row.action);
        const Icon = meta.icon;
        return (
          <div className="flex items-center gap-2 select-none">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[10px] font-bold tracking-wider uppercase ${meta.badgeColor}`}
            >
              <Icon className="w-3.5 h-3.5" />
              {meta.label}
            </span>
          </div>
        );
      },
    },
    {
      key: "flag_key",
      label: t("auditLogs.tableHeaderFlag"),
      className: "font-mono font-bold text-indigo-600 text-xs sm:text-sm",
      render: (row) => row.flag_key || `ID: ${row.flag_id}`,
    },
    {
      key: "environment_name",
      label: t("auditLogs.tableHeaderEnv"),
      render: (row) => (
        <span
          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
            row.environment_name === "Production"
              ? "bg-rose-50 text-rose-700 border-rose-100"
              : "bg-amber-50 text-amber-700 border-amber-100"
          }`}
        >
          {row.environment_name || `ID: ${row.environment_id}`}
        </span>
      ),
    },
    {
      key: "actor",
      label: t("auditLogs.tableHeaderActor"),
      className: "text-slate-500 font-semibold",
    },
    {
      key: "created_at",
      label: t("auditLogs.tableHeaderTime"),
      className: "text-slate-500",
      render: (row) => (
        <div className="flex items-center gap-1.5 whitespace-nowrap">
          <FiClock className="w-3.5 h-3.5 text-slate-400" />
          {new Date(row.created_at).toLocaleString(i18n.language || "en-US", {
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          })}
        </div>
      ),
    },
    {
      key: "details",
      label: t("auditLogs.tableHeaderDetails"),
      headerClassName: "text-right",
      className: "text-right",
      render: (row) => (
        <button
          onClick={() => setSelectedLog(row)}
          className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-700 transition-colors cursor-pointer"
        >
          <FiEye className="w-3.5 h-3.5" />
          {t("auditLogs.tableHeaderDetails")}
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <PageHeader
          title={t("sidebar.auditLogs")}
          subtitle={t("auditLogs.subtitle")}
          breadcrumb={`${t("navbar.breadcrumbs")} / ${t("sidebar.auditLogs")}`}
        />
        <button
          onClick={() => refetch()}
          disabled={isLoading || isFetching}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-white border border-slate-200/80 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed text-xs font-bold text-slate-700 rounded-xl transition-all cursor-pointer shadow-xs"
        >
          <FiRefreshCw className={`w-3.5 h-3.5 text-slate-450 ${isFetching ? "animate-spin" : ""}`} />
          {t("common.refresh")}
        </button>
      </div>

      {/* Logs Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        {/* Main Logs Table Area */}
        <div className="lg:col-span-3 space-y-4">
          <DataTable
            columns={columns}
            data={paginatedData.items}
            loading={isLoading}
            sortField="created_at"
            sortOrder={sortOrder}
            onSort={(_, nextOrder) => setSortOrder(nextOrder)}
            emptyTitle={t("auditLogs.noLogsFound")}
            emptyDescription={t("auditLogs.noLogsFoundDesc")}
            pagination={
              <Pagination
                page={page}
                limit={limit}
                total={paginatedData.total}
                totalPages={paginatedData.total_pages}
                hasNext={paginatedData.has_next}
                hasPrevious={paginatedData.has_previous}
                onPageChange={(p) => setPage(p)}
                onLimitChange={(l) => setLimit(l)}
              />
            }
            toolbar={
              <div className="flex flex-col gap-4 w-full">
                {/* Search and Sort row */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                  <div className="relative flex-grow max-w-md">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <FiSearch className="w-4 h-4" />
                    </span>
                    <input
                      type="text"
                      placeholder={t("auditLogs.searchPlaceholder")}
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-xs placeholder-slate-400 font-semibold"
                    />
                  </div>

                  <div className="flex items-center gap-2 select-none self-end sm:self-auto shrink-0">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                      {t("auditLogs.sortOrderLabel")}
                    </span>
                    <SelectDropdown
                      value={sortOrder}
                      onChange={(val) => setSortOrder(val)}
                      options={[
                        { value: "desc", label: t("auditLogs.sortNewest") },
                        { value: "asc", label: t("auditLogs.sortOldest") }
                      ]}
                      size="sm"
                      className="w-32"
                      searchable={false}
                    />
                  </div>
                </div>

                {/* Filters Row */}
                <div className="flex flex-wrap items-center gap-3">
                  {/* Env Filter */}
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                      {t("auditLogs.filterEnv")}
                    </span>
                    <SelectDropdown
                      value={envFilter}
                      onChange={(val) => setEnvFilter(val)}
                      options={[
                        { value: "", label: t("analytics.all") },
                        ...environments.map((env) => ({ value: env.id, label: env.name }))
                      ]}
                      size="sm"
                      className="w-28"
                      searchable={false}
                    />
                  </div>

                  {/* Action Filter */}
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                      {t("auditLogs.filterAction")}
                    </span>
                    <SelectDropdown
                      value={actionFilter}
                      onChange={(val) => setActionFilter(val)}
                      options={[
                        { value: "", label: t("analytics.all") },
                        { value: "CREATE_FLAG", label: t("auditLogs.action_create_flag") },
                        { value: "UPDATE_FLAG", label: t("auditLogs.action_update_flag") },
                        { value: "EVALUATE", label: t("auditLogs.action_evaluate") },
                        { value: "ADD_USER_RULE", label: t("auditLogs.action_add_user_rule") },
                        { value: "ADD_GROUP_RULE", label: t("auditLogs.action_add_group_rule") },
                        { value: "ADD_ROLLOUT_RULE", label: t("auditLogs.action_add_rollout_rule") },
                        { value: "DELETE_TARGETING_RULE", label: t("auditLogs.action_delete_targeting_rule") }
                      ]}
                      size="sm"
                      className="w-36"
                      searchable={false}
                    />
                  </div>

                  {/* Dates Filter */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                      {t("auditLogs.filterFrom")}
                    </span>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs font-semibold text-slate-700 focus:outline-none cursor-pointer hover:border-slate-300 shadow-xs"
                    />
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                      {t("auditLogs.filterTo")}
                    </span>
                    <input
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs font-semibold text-slate-700 focus:outline-none cursor-pointer hover:border-slate-300 shadow-xs"
                    />
                  </div>
                </div>
              </div>
            }
          />
        </div>

        {/* Right Sidebar: Timeline Feed View */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 space-y-6">
          <div className="border-b border-slate-100 pb-3 select-none">
            <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
              {t("auditLogs.timelineTitle")}
            </h2>
            <p className="text-[11px] font-semibold text-slate-400 mt-0.5 leading-normal">
              {t("auditLogs.timelineDesc")}
            </p>
          </div>

          <div className="relative border-l border-slate-100 pl-4 space-y-5">
            {isLoading ? (
              <div className="flex items-center gap-2 text-xs text-slate-400 select-none">
                <div className="animate-spin rounded-full h-3.5 w-3.5 border-b-2 border-indigo-650" />
                <span>{t("auditLogs.loadingTimeline")}</span>
              </div>
            ) : paginatedData.items.length === 0 ? (
              <p className="text-xs text-slate-400 font-semibold select-none">
                {t("auditLogs.noRecentEvents")}
              </p>
            ) : (
              paginatedData.items.slice(0, 4).map((log) => {
                const meta = getActionMeta(log.action);
                return (
                  <div key={log.id} className="relative animate-fade-in space-y-1">
                    {/* Connector Dot */}
                    <span className="absolute -left-[21px] top-1.5 flex items-center justify-center w-2.5 h-2.5 rounded-full bg-indigo-650 ring-4 ring-white" />

                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                      {new Date(log.created_at).toLocaleTimeString(i18n.language || [], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                    <p className="text-xs text-slate-800 font-bold leading-tight">
                      {meta.label}
                    </p>
                    <span className="block text-[10px] text-indigo-600 font-mono font-bold truncate">
                      {log.flag_key || `Flag ID: ${log.flag_id}`}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Details JSON Viewer Modal */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/35 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-xl max-w-2xl w-full overflow-hidden flex flex-col max-h-[85vh] animate-fade-in">
            {/* Modal Header */}
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between select-none shrink-0">
              <h3 className="text-xs font-bold uppercase text-slate-800 tracking-wider">
                {t("auditLogs.detailsTitle", { id: selectedLog.id })}
              </h3>
              <button
                onClick={() => setSelectedLog(null)}
                className="p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer border border-transparent"
              >
                <FiX className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-5 text-xs font-semibold">
              {/* Metadata Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-slate-600 shrink-0 select-none">
                <div>
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">
                    {t("auditLogs.tableHeaderAction")}
                  </span>
                  <span className="text-xs font-bold text-slate-850">{selectedLog.action}</span>
                </div>
                <div>
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">
                    {t("auditLogs.tableHeaderActor")}
                  </span>
                  <span className="text-xs font-bold text-slate-850">{selectedLog.actor}</span>
                </div>
                <div>
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">
                    {t("auditLogs.tableHeaderFlag")}
                  </span>
                  <span className="text-xs font-mono font-bold text-indigo-655 block truncate">
                    {selectedLog.flag_key || `ID: ${selectedLog.flag_id}`}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">
                    {t("auditLogs.tableHeaderEnv")}
                  </span>
                  <span className="text-xs font-bold text-slate-850 block truncate">
                    {selectedLog.environment_name || `ID: ${selectedLog.environment_id}`}
                  </span>
                </div>
              </div>

              {/* JSON Values Container */}
              <div className="border-t border-slate-100 pt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Old Value */}
                <div className="space-y-1.5 flex flex-col">
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider select-none">
                    {t("auditLogs.oldValue")}
                  </span>
                  <pre className="bg-slate-50 border border-slate-200 rounded-xl p-4 font-mono text-[11px] text-slate-700 overflow-auto max-h-64 whitespace-pre-wrap break-all flex-grow select-all">
                    {formatJson(selectedLog.old_value)}
                  </pre>
                </div>

                {/* New Value */}
                <div className="space-y-1.5 flex flex-col">
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider select-none">
                    {t("auditLogs.newValue")}
                  </span>
                  <pre className="bg-slate-50 border border-slate-200 rounded-xl p-4 font-mono text-[11px] text-slate-700 overflow-auto max-h-64 whitespace-pre-wrap break-all flex-grow select-all">
                    {formatJson(selectedLog.new_value)}
                  </pre>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}