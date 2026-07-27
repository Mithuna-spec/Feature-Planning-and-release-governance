import React, { useState, useEffect } from "react";
import { FiSliders, FiLoader } from "react-icons/fi";

export default function RolloutConfiguration({ percentage, onConfigureRollout, isBusy }) {
  const [val, setVal] = useState(percentage ?? 0);

  useEffect(() => {
    setVal(percentage ?? 0);
  }, [percentage]);

  const handleSave = () => {
    onConfigureRollout(val);
  };

  return (
    <div
      id="rollout-section"
      className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
            Rollout Percentage
          </h3>
          <p className="text-[11px] text-slate-450 mt-1">
            Gradually allocate traffic allocation splits for remaining traffic.
          </p>
        </div>

        <button
          onClick={handleSave}
          disabled={isBusy || val === percentage}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 transition-all cursor-pointer disabled:opacity-50"
        >
          {isBusy ? <FiLoader className="w-3.5 h-3.5 animate-spin mr-1 text-slate-500" /> : <FiSliders className="w-3.5 h-3.5" />}
          Configure Rollout
        </button>
      </div>

      <div className="space-y-4">
        {/* Slider control */}
        <div className="flex items-center gap-4">
          <input
            type="range"
            min="0"
            max="100"
            value={val}
            onChange={(e) => setVal(Number(e.target.value))}
            disabled={isBusy}
            className="flex-grow h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600 disabled:opacity-50"
          />
          <div className="flex items-center font-mono font-bold text-slate-900 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 text-xs shrink-0 select-none">
            <span>{val}</span>
            <span className="text-[10px] text-slate-400 ml-0.5">%</span>
          </div>
        </div>

        {/* Short explanation */}
        <p className="text-xs text-slate-550 font-medium">
          <strong className="text-slate-850 font-semibold">{val}%</strong> of remaining users receive this feature.
        </p>
      </div>
    </div>
  );
}
