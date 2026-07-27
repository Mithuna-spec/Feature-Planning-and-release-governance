import React, { useState } from "react";
import { FiLoader, FiPlay, FiCheck, FiCircle, FiAlertCircle } from "react-icons/fi";
import { evaluateFlag } from "../../services/evaluationService";

export default function EvaluationTestPanelCard({ flag, environmentName, showToast }) {
  const [userId, setUserId] = useState("");
  const [groupsInput, setGroupsInput] = useState("");
  const [jsonContext, setJsonContext] = useState("{\n  \n}");
  const [jsonError, setJsonError] = useState(null);
  
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [duration, setDuration] = useState(0);

  const handleJsonChange = (val) => {
    setJsonContext(val);
    if (!val.trim()) {
      setJsonError(null);
      return;
    }
    try {
      JSON.parse(val);
      setJsonError(null);
    } catch (e) {
      setJsonError(e.message);
    }
  };

  const handleEvaluate = async (e) => {
    e.preventDefault();
    if (!userId.trim()) return;
    if (jsonError) {
      showToast("Please fix JSON syntax errors before evaluating.", "error");
      return;
    }

    setLoading(true);
    setResult(null);
    const startTime = performance.now();

    try {
      const payload = {
        flag_key: flag.key,
        environment_id: flag.environment_id,
        user_id: userId.trim(),
        group: groupsInput.trim() || null,
      };
      
      const data = await evaluateFlag(payload);
      setDuration(Math.round(performance.now() - startTime));
      setResult(data);
    } catch (error) {
      console.error(error);
      const detail = error.response?.data?.detail || "Failed to evaluate feature flag";
      showToast(detail, "error");
    } finally {
      setLoading(false);
    }
  };

  // Map raw backend evaluation reason to user-friendly strings
  const getFriendlyReason = (reason) => {
    const mapping = {
      user_whitelisted: "User Whitelisted",
      group_targeted: "Group Targeted",
      percentage_rollout: "Percentage Rollout",
      environment_override: "Environment Override",
      flag_disabled: "Feature Disabled",
      default: "Default Value",
    };
    return mapping[reason] || reason?.split("_").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
  };

  // Map raw matched rule to human-readable format
  const getFriendlyMatchedRule = (rule) => {
    if (!rule) return "None";
    if (rule === "default") return "Default";
    if (rule === "flag_disabled") return "Flag Disabled";
    
    const parts = rule.split(":");
    if (parts.length < 2) return rule;

    const key = parts[0];
    const val = parts.slice(1).join(":"); // in case value contains colons

    if (key === "user") {
      return `User ID: ${val}`;
    }
    if (key === "group") {
      const formattedVal = val.split("_").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
      return `Group: ${formattedVal}`;
    }
    if (key === "rollout") {
      return `Rollout: ${val}`;
    }
    if (key === "environment") {
      return `Environment ID: ${val}`;
    }

    return `${key.charAt(0).toUpperCase() + key.slice(1)}: ${val}`;
  };

  // Parse groups input into array for rendering chips
  const groupChips = groupsInput
    .split(",")
    .map((g) => g.trim())
    .filter((g) => g.length > 0);

  // Define checklist steps and their matching reason key
  const CHECKLIST_ITEMS = [
    { label: "User Targeting", key: "user_whitelisted" },
    { label: "Group Targeting", key: "group_targeted" },
    { label: "Percentage Rollout", key: "percentage_rollout" },
    { label: "Environment Override", key: "environment_override" },
    { label: "Default", key: "default" },
  ];

  // Helper to get index of active reason in the priority checklist
  const getMatchedIndex = () => {
    if (!result) return -1;
    const reason = result.reason;
    if (reason === "flag_disabled") return 4; // defaults out
    return CHECKLIST_ITEMS.findIndex((item) => item.key === reason);
  };

  const matchedIndex = getMatchedIndex();

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
      {/* Title / Description */}
      <div className="border-b border-slate-100 pb-4 mb-6 select-none">
        <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
          4. Evaluation Test Panel
        </h3>
        <p className="text-xs text-slate-400 font-medium mt-1">
          Test flag evaluation rules live against custom user profiles and attributes.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        {/* Left Side: Fields Form */}
        <form onSubmit={handleEvaluate} className="space-y-4">
          {/* Environment */}
          <div className="space-y-1">
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide select-none">
              Environment
            </label>
            <select
              disabled
              value="current"
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:outline-none font-semibold text-slate-500 cursor-not-allowed opacity-75"
            >
              <option value="current">{environmentName || "—"}</option>
            </select>
          </div>

          {/* User ID */}
          <div className="space-y-1">
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide select-none">
              User ID
            </label>
            <input
              type="text"
              required
              placeholder="e.g. 101"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              disabled={loading}
              className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-mono text-slate-800"
            />
          </div>

          {/* Groups */}
          <div className="space-y-1.5">
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide select-none">
              Groups (comma-separated)
            </label>
            <input
              type="text"
              placeholder="e.g. beta_users, early_testers"
              value={groupsInput}
              onChange={(e) => setGroupsInput(e.target.value)}
              disabled={loading}
              className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-slate-800 font-semibold"
            />
            {/* Render Chips */}
            {groupChips.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-1.5">
                {groupChips.map((chip, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-600 border border-indigo-100"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Additional Context */}
          <div className="space-y-1.5">
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide select-none">
              Additional Context (JSON)
            </label>
            <textarea
              rows={3}
              value={jsonContext}
              onChange={(e) => handleJsonChange(e.target.value)}
              disabled={loading}
              className={`w-full border rounded-lg px-3 py-2 text-xs font-mono focus:outline-none focus:ring-2 focus:border-transparent ${
                jsonError
                  ? "border-red-300 focus:ring-red-500 text-red-800"
                  : "border-slate-200 focus:ring-indigo-500 text-slate-800 bg-white"
              }`}
            />
            {jsonError && (
              <p className="text-[10px] text-red-500 font-semibold mt-0.5 flex items-center gap-1">
                <FiAlertCircle className="w-3 h-3 shrink-0" />
                Invalid JSON syntax
              </p>
            )}
          </div>

          {/* Evaluate Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={loading || !userId.trim()}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
            >
              {loading ? (
                <>
                  <FiLoader className="w-4 h-4 animate-spin mr-1" />
                  <span>Evaluating...</span>
                </>
              ) : (
                <>
                  <FiPlay className="w-3.5 h-3.5 fill-current mr-1" />
                  <span>Evaluate Flag</span>
                </>
              )}
            </button>
          </div>
        </form>

        {/* Right Side: Results */}
        <div className="space-y-6 lg:border-l lg:border-slate-100 lg:pl-8">
          {!result && (
            <div className="border border-dashed border-slate-200 rounded-xl p-8 text-center select-none bg-slate-50/50 min-h-[300px] flex flex-col justify-center items-center">
              <p className="text-xs text-slate-500 font-semibold">
                No evaluation has been performed yet.
              </p>
              <p className="text-[11px] text-slate-400 font-medium mt-1">
                Enter User ID and attributes on the left and evaluate flag to see priority paths.
              </p>
            </div>
          )}

          {result && (
            <div className="space-y-6 animate-fade-in">
              {/* Result Card */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Result Card
                </h4>
                
                {/* Resolved Value big display */}
                <div className="flex flex-col items-center justify-center p-6 bg-slate-50 border border-slate-200/85 rounded-2xl space-y-2 select-none shadow-xs">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Resolved Value</span>
                  <span className={`inline-flex items-center px-6 py-2 rounded-full text-2xl font-black tracking-widest border ${
                    result.value
                      ? "bg-emerald-100 text-emerald-800 border-emerald-350"
                      : "bg-rose-100 text-rose-800 border-rose-350"
                  }`}>
                    {result.value ? "TRUE" : "FALSE"}
                  </span>
                </div>

                {/* Badges details block */}
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3 flex flex-col justify-between space-y-1">
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">
                      Matched Rule
                    </span>
                    <span className="inline-flex self-start px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-150 max-w-full truncate font-mono">
                      {getFriendlyMatchedRule(result.matched_rule)}
                    </span>
                  </div>

                  <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3 flex flex-col justify-between space-y-1">
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">
                      Reason Code
                    </span>
                    <span className="inline-flex self-start px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-700 border border-slate-200 max-w-full truncate font-mono">
                      {result.reason}
                    </span>
                  </div>

                  <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3 flex flex-col justify-between space-y-1">
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">
                      Evaluation Duration
                    </span>
                    <span className="inline-flex self-start px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-250 font-mono">
                      {duration}ms
                    </span>
                  </div>

                  <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3 flex flex-col justify-between space-y-1">
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">
                      Cache Status
                    </span>
                    {result.cached || result.source === "cached" ? (
                      <span className="inline-flex self-start px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-755 border border-indigo-200 font-mono">
                        Cached ⚡
                      </span>
                    ) : (
                      <span className="inline-flex self-start px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-705 border border-emerald-250 font-mono">
                        Live
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Priority Checklist */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Priority Checklist
                </h4>
                
                <div className="space-y-2 select-none">
                  {CHECKLIST_ITEMS.map((item, idx) => {
                    const isMatched = idx === matchedIndex;
                    const isChecked = idx <= matchedIndex && matchedIndex !== -1;

                    return (
                      <div
                        key={item.key}
                        className={`flex items-center justify-between p-3 rounded-lg border text-xs font-semibold transition-all duration-200 ${
                          isMatched
                            ? "bg-indigo-50 border-indigo-200 text-indigo-700 font-bold"
                            : isChecked
                            ? "bg-slate-50/50 border-slate-150 text-slate-700"
                            : "bg-white border-transparent text-slate-400 opacity-60"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          {isChecked ? (
                            <FiCheck className={`w-4 h-4 shrink-0 ${isMatched ? "text-indigo-650" : "text-slate-500"}`} />
                          ) : (
                            <FiCircle className="w-3.5 h-3.5 shrink-0 text-slate-300" />
                          )}
                          <span>{item.label}</span>
                        </div>
                        {isMatched && (
                          <span className="text-[9px] uppercase tracking-wide font-bold bg-indigo-600 text-white px-2 py-0.5 rounded-full shadow-2xs">
                            Matched
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
