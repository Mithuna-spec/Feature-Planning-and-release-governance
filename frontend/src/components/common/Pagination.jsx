import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { useTranslation } from "react-i18next";
import SelectDropdown from "./SelectDropdown";

export default function Pagination({
  page,
  limit,
  total,
  totalPages,
  hasNext,
  hasPrevious,
  onPageChange,
  onLimitChange = null,
}) {
  const { t } = useTranslation();
  const fromEntry = total === 0 ? 0 : (page - 1) * limit + 1;
  const toEntry = Math.min(page * limit, total);

  // Generate page numbers array (e.g. [1, 2, 3])
  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;
    let start = Math.max(1, page - Math.floor(maxVisible / 2));
    let end = Math.min(totalPages, start + maxVisible - 1);

    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1);
    }

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  };

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-6 py-4 bg-slate-50/50 border-t border-slate-100 select-none">
      {/* Entries summary */}
      <div className="text-xs font-semibold text-slate-500">
        {t("common.showing")} <span className="text-slate-800">{fromEntry}</span> {t("common.to")}{" "}
        <span className="text-slate-800">{toEntry}</span> {t("common.of")}{" "}
        <span className="text-slate-800">{total}</span> {t("common.entries")}
      </div>

      {/* Pagination controls */}
      <div className="flex items-center gap-3 flex-wrap">
        {/* Page size limit switcher */}
        {onLimitChange && (
          <div className="flex items-center gap-2 mr-2">
            <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">
              {t("common.showLimit")}
            </span>
            <SelectDropdown
              value={limit}
              onChange={(val) => onLimitChange(Number(val))}
              options={[
                { value: 10, label: "10" },
                { value: 20, label: "20" },
                { value: 50, label: "50" },
                { value: 100, label: "100" }
              ]}
              size="sm"
              className="w-18"
              searchable={false}
            />
          </div>
        )}

        {/* Buttons list */}
        <div className="flex items-center bg-white border border-slate-200/80 rounded-xl p-0.5 shadow-xs">
          {/* Previous Button */}
          <button
            onClick={() => hasPrevious && onPageChange(page - 1)}
            disabled={!hasPrevious}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-50 disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-slate-500 cursor-pointer disabled:cursor-not-allowed transition-all"
            aria-label="Previous Page"
          >
            <FiChevronLeft className="w-4 h-4" />
          </button>

          {/* Number Buttons */}
          {getPageNumbers().map((num) => (
            <button
              key={num}
              onClick={() => onPageChange(num)}
              className={`px-3 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                page === num
                  ? "bg-indigo-600 text-white shadow-xs"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              {num}
            </button>
          ))}

          {/* Next Button */}
          <button
            onClick={() => hasNext && onPageChange(page + 1)}
            disabled={!hasNext}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-50 disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-slate-500 cursor-pointer disabled:cursor-not-allowed transition-all"
            aria-label="Next Page"
          >
            <FiChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
