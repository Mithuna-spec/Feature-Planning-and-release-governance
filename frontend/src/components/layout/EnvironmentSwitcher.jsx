import { useState, useRef, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useEnvironment } from "../../context/EnvironmentContext";
import { FiChevronDown, FiCheck, FiSearch } from "react-icons/fi";

export default function EnvironmentSwitcher({ onEnvironmentChange }) {
  const { t } = useTranslation();
  const { environment, setEnvironment, environments, loading } = useEnvironment();
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const dropdownRef = useRef(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedEnv = environments.find((e) => e.id === environment);

  const handleSelect = (envId) => {
    setEnvironment(envId);
    setIsOpen(false);
    setSearchQuery("");
    if (onEnvironmentChange) {
      onEnvironmentChange(envId);
    }
  };

  if (loading || environments.length === 0) {
    return (
      <div className="w-44 h-8.5 bg-slate-100 border border-slate-200/50 animate-pulse rounded-xl" />
    );
  }

  // Filter environments
  const filteredEnvironments = environments.filter((env) =>
    env.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const showSearch = environments.length > 10;

  return (
    <div className="relative w-44 shrink-0 select-none z-40" ref={dropdownRef}>
      {/* Dropdown Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-3.5 h-[38px] bg-white border border-slate-200/80 hover:border-indigo-400 rounded-xl text-xs sm:text-sm font-bold text-slate-700 hover:text-indigo-600 transition-all duration-150 cursor-pointer shadow-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/10"
      >
        <span className="truncate">{selectedEnv?.name || t("environments.selectEnvLabel")}</span>
        <FiChevronDown
          className={`w-4 h-4 text-slate-400 transition-transform duration-200 shrink-0 ${
            isOpen ? "rotate-180 text-indigo-500" : ""
          }`}
        />
      </button>

      {/* Dropdown Menu Panel */}
      {isOpen && (
        <div className="absolute left-0 right-0 mt-1.5 bg-white border border-slate-200/80 rounded-xl shadow-md overflow-hidden flex flex-col max-h-60 animate-fade-in">
          {/* Optional Search Input */}
          {showSearch && (
            <div className="relative border-b border-slate-100 p-2 shrink-0">
              <div className="absolute inset-y-0 left-2.5 pl-1.5 flex items-center pointer-events-none text-slate-400">
                <FiSearch className="w-3.5 h-3.5" />
              </div>
              <input
                type="text"
                placeholder={t("environments.searchEnvsPlaceholder")}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
          )}

          {/* List items */}
          <div className="overflow-y-auto py-1 max-h-48 scrollbar-thin">
            {filteredEnvironments.length === 0 ? (
              <div className="px-3 py-2 text-xs text-slate-400 font-semibold text-center">
                {t("common.noRecordsFound")}
              </div>
            ) : (
              filteredEnvironments.map((env) => {
                const isSelected = env.id === environment;
                return (
                  <button
                    key={env.id}
                    onClick={() => handleSelect(env.id)}
                    className={`w-full flex items-center justify-between px-3.5 py-2 text-left text-xs sm:text-sm font-semibold transition-all duration-150 cursor-pointer ${
                      isSelected
                        ? "bg-indigo-50/60 text-indigo-700"
                        : "hover:bg-slate-50/60 text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <span className="truncate">{env.name}</span>
                    {isSelected && <FiCheck className="w-4 h-4 text-indigo-600 shrink-0" />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}