import { FiArrowDown, FiInbox } from "react-icons/fi";
import { useTranslation } from "react-i18next";

export default function DataTable({
  columns,
  data = [],
  loading = false,
  sortField = null,
  sortOrder = "desc",
  onSort = null,
  emptyTitle = "No records found",
  emptyDescription = "There is no data to show in this table right now.",
  emptyAction = null,
  stickyHeader = true,
  pagination = null, // Optional pagination node
  toolbar = null,    // Optional toolbar node (e.g. search, filters)
}) {
  const { t } = useTranslation();
  const finalEmptyTitle = emptyTitle === "No records found" ? t("common.noRecordsFound") : emptyTitle;
  const finalEmptyDescription = emptyDescription === "There is no data to show in this table right now." ? t("common.noData") : emptyDescription;
  const handleSortClick = (col) => {
    if (col.sortable && onSort) {
      const nextOrder =
        sortField === col.key && sortOrder === "desc" ? "asc" : "desc";
      onSort(col.key, nextOrder);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/85 shadow-xs overflow-hidden flex flex-col w-full animate-fade-in">
      {/* Toolbar / Header */}
      {toolbar && (
        <div className="px-6 py-4 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-50/20">
          {toolbar}
        </div>
      )}

      {/* Main Table Container */}
      <div className="overflow-x-auto flex-grow">
        <table className="w-full text-left border-collapse min-w-max">
          <thead>
            <tr className="border-b border-slate-100 text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider bg-slate-50/50">
              {columns.map((col) => (
                <th
                  key={col.key}
                  onClick={() => handleSortClick(col)}
                  className={`px-6 py-4 select-none ${
                    col.sortable ? "cursor-pointer hover:bg-slate-100/50 hover:text-slate-700" : ""
                  } ${col.headerClassName || ""} ${stickyHeader ? "sticky top-0 bg-slate-50/50 z-10" : ""}`}
                >
                  <div className="flex items-center gap-1.5">
                    {col.label}
                    {col.sortable && sortField === col.key && (
                      <FiArrowDown
                        className={`w-3.5 h-3.5 transition-transform duration-200 text-indigo-600 ${
                          sortOrder === "asc" ? "rotate-180" : ""
                        }`}
                      />
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              // Loading Skeleton Rows
              Array.from({ length: 5 }).map((_, idx) => (
                <tr key={idx} className="animate-pulse">
                  {columns.map((col) => (
                    <td key={col.key} className="px-6 py-4.5">
                      <div className="h-4 bg-slate-100 rounded w-4/5" />
                    </td>
                  ))}
                </tr>
              ))
            ) : data.length === 0 ? (
              // Empty State Row
              <tr>
                <td colSpan={columns.length} className="px-6 py-16 text-center">
                  <div className="flex flex-col items-center justify-center max-w-sm mx-auto text-center space-y-4">
                    <div className="p-4 rounded-2xl bg-slate-50 text-slate-400 border border-slate-100">
                      <FiInbox className="w-8 h-8" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                        {finalEmptyTitle}
                      </h3>
                      <p className="text-xs font-semibold text-slate-500 leading-relaxed">
                        {finalEmptyDescription}
                      </p>
                    </div>
                    {emptyAction && <div className="pt-2">{emptyAction}</div>}
                  </div>
                </td>
              </tr>
            ) : (
              // Data Rows
              data.map((row, rIdx) => (
                <tr
                  key={row.id || rIdx}
                  className="hover:bg-slate-50/45 transition-colors duration-150"
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={`px-6 py-4.5 text-xs sm:text-sm text-slate-600 font-medium ${
                        col.className || ""
                      }`}
                    >
                      {col.render ? col.render(row) : row[col.key] ?? "—"}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {pagination && !loading && data.length > 0 && <div className="shrink-0">{pagination}</div>}
    </div>
  );
}
