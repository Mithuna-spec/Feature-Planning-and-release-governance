import { useState, useRef, useEffect } from "react";
import { FiChevronDown, FiCheck, FiSearch, FiX } from "react-icons/fi";

export default function SelectDropdown({
  options = [], // [{ value: '...', label: '...' }] or raw values
  value,
  onChange,
  placeholder = "Select...",
  searchable = null, // null = auto (>=8 options), true = force, false = disable
  disabled = false,
  loading = false,
  clearable = false,
  multiple = false, // future-ready placeholder
  className = "",
  menuClassName = "",
  size = "md", // sm, md, lg
  error = false,
  helperText = "",
  icon: Icon = null,
  renderOption = null,
  renderValue = null,
  theme = "light", // "light" | "dark"
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const dropdownRef = useRef(null);
  const triggerRef = useRef(null);
  const searchInputRef = useRef(null);

  // Normalize options to objects { value, label }
  const normalizedOptions = options.map((opt) => {
    if (opt && typeof opt === "object") {
      const optVal = opt.value !== undefined ? opt.value : opt.id;
      const optLabel = opt.label !== undefined ? opt.label : (opt.name || opt.key || String(optVal));
      return {
        value: optVal,
        label: optLabel,
        disabled: !!opt.disabled,
        raw: opt, // keep raw object for custom rendering
      };
    }
    return { value: opt, label: String(opt), disabled: false, raw: opt };
  });

  const shouldShowSearch =
    searchable === true || (searchable !== false && normalizedOptions.length >= 8);

  const filteredOptions = normalizedOptions.filter((opt) =>
    opt.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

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

  // Focus search input when dropdown opens
  useEffect(() => {
    if (isOpen && shouldShowSearch && searchInputRef.current) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
    }
    if (isOpen) {
      // Find index of currently selected option
      const selectedIdx = filteredOptions.findIndex((opt) => opt.value === value);
      setHighlightedIndex(selectedIdx >= 0 ? selectedIdx : 0);
    } else {
      setSearchQuery("");
      setHighlightedIndex(-1);
    }
  }, [isOpen]);

  const handleSelect = (option) => {
    if (option.disabled) return;
    onChange(option.value);
    setIsOpen(false);
  };

  const handleClear = (e) => {
    e.stopPropagation();
    onChange(multiple ? [] : "");
  };

  // Keyboard navigation
  const handleKeyDown = (e) => {
    if (disabled) return;

    if (e.key === "Tab") {
      setIsOpen(false);
      return;
    }

    if (e.key === "Escape") {
      setIsOpen(false);
      triggerRef.current?.focus();
      return;
    }

    if (!isOpen) {
      if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        setIsOpen(true);
      }
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        prev < filteredOptions.length - 1 ? prev + 1 : 0
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        prev > 0 ? prev - 1 : filteredOptions.length - 1
      );
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (highlightedIndex >= 0 && highlightedIndex < filteredOptions.length) {
        handleSelect(filteredOptions[highlightedIndex]);
      }
    } else if (e.key === "Home") {
      e.preventDefault();
      setHighlightedIndex(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setHighlightedIndex(filteredOptions.length - 1);
    }
  };

  // Find label for active value
  const selectedOption = normalizedOptions.find((opt) => opt.value === value);

  return (
    <div className={`relative flex flex-col w-full`} ref={dropdownRef}>
      {/* Trigger Button */}
      <div
        ref={triggerRef}
        tabIndex={disabled ? -1 : 0}
        onKeyDown={handleKeyDown}
        onClick={() => !disabled && setIsOpen(!isOpen)}
        className={`w-full flex items-center justify-between px-3.5 border rounded-xl text-xs sm:text-sm font-semibold transition-all duration-150 cursor-pointer shadow-xs select-none focus:outline-none focus:ring-2 focus:ring-purple-500/10 focus:border-purple-500 ${
          theme === "dark"
            ? "bg-slate-950/40 border-slate-850 text-white hover:text-white hover:border-indigo-500/40"
            : disabled
            ? "opacity-60 cursor-not-allowed bg-slate-50 border-slate-200"
            : "bg-white border-slate-200/80 text-slate-700 hover:border-indigo-400 hover:text-indigo-650"
        } ${error ? "border-red-400 focus:ring-red-500/10 focus:border-red-500" : ""} ${
          size === "sm" ? "py-1 h-8" : size === "lg" ? "py-3 h-12" : "py-2 h-[38px]"
        } ${className}`}
      >
        <div className="flex items-center gap-2 truncate">
          {Icon && <Icon className="w-4 h-4 text-slate-400 shrink-0" />}
          <div className="truncate">
            {renderValue
              ? renderValue(selectedOption)
              : selectedOption
              ? selectedOption.label
              : <span className="text-slate-400 font-medium">{placeholder}</span>}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0 select-none">
          {clearable && value && !disabled && (
            <button
              onClick={handleClear}
              className="p-0.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-655 transition-colors cursor-pointer"
            >
              <FiX className="w-3.5 h-3.5" />
            </button>
          )}
          <FiChevronDown
            className={`w-4 h-4 text-slate-400 transition-transform duration-200 shrink-0 ${
              isOpen ? "rotate-180 text-indigo-500" : ""
            }`}
          />
        </div>
      </div>

      {/* Dropdown Menu Overlay */}
      {isOpen && (
        <div
          className={`absolute left-0 right-0 mt-1.5 border rounded-xl shadow-md overflow-hidden flex flex-col max-h-[280px] z-50 animate-fade-in ${
            theme === "dark" ? "bg-slate-900 border-slate-800 text-white" : "bg-white border-slate-200 text-slate-800"
          } ${menuClassName}`}
        >
          {shouldShowSearch && (
            <div className="relative border-b border-slate-100 p-2 shrink-0 select-none">
              <div className="absolute inset-y-0 left-2.5 pl-1.5 flex items-center pointer-events-none text-slate-400">
                <FiSearch className="w-3.5 h-3.5" />
              </div>
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`w-full pl-8 pr-3 py-1.5 border rounded-lg text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 ${
                  theme === "dark" ? "bg-slate-950/50 border-slate-800 text-white placeholder-slate-500" : "bg-slate-50 border-slate-200 text-slate-800 placeholder-slate-400"
                }`}
              />
            </div>
          )}

          {/* List items */}
          <div className="overflow-y-auto py-1 scrollbar-thin flex-grow">
            {loading ? (
              // Loading Spinner
              <div className="px-4 py-6 text-center flex items-center justify-center gap-2 text-xs font-semibold text-slate-405 select-none">
                <div className="animate-spin rounded-full h-3.5 w-3.5 border-b-2 border-indigo-600" />
                <span>Loading options...</span>
              </div>
            ) : filteredOptions.length === 0 ? (
              // Empty State
              <div className="px-4 py-8 text-center text-xs text-slate-400 font-bold uppercase tracking-wider select-none">
                No options available
              </div>
            ) : (
              filteredOptions.map((opt, index) => {
                const isSelected = opt.value === value;
                const isHighlighted = index === highlightedIndex;
                return (
                  <div
                    key={opt.value}
                    onClick={() => handleSelect(opt)}
                    className={`flex items-center justify-between px-3.5 py-2 text-left text-xs sm:text-sm font-semibold transition-all duration-150 cursor-pointer ${
                      isSelected
                        ? theme === "dark" ? "bg-indigo-950/60 text-indigo-300" : "bg-indigo-50/60 text-indigo-700"
                        : isHighlighted
                        ? theme === "dark" ? "bg-slate-800 text-white" : "bg-slate-50 text-slate-800"
                        : theme === "dark" ? "hover:bg-slate-800/40 text-slate-300 hover:text-white" : "hover:bg-slate-50/65 text-slate-600 hover:text-slate-900"
                    } ${opt.disabled ? "opacity-50 cursor-not-allowed pointer-events-none" : ""}`}
                  >
                    <span className="truncate">
                      {renderOption ? renderOption(opt) : opt.label}
                    </span>
                    {isSelected && <FiCheck className="w-4 h-4 text-indigo-600 shrink-0" />}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Helper text or Error msg */}
      {helperText && (
        <span className={`text-[10px] font-bold mt-1 pl-1 ${error ? "text-red-500" : "text-slate-400"}`}>
          {helperText}
        </span>
      )}
    </div>
  );
}
