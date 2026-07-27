import { useEffect, useState } from "react";
import { FiLoader } from "react-icons/fi";

export default function FeatureFlagForm({
  onCreate,
  onUpdate,
  editingFlag,
  environmentId,
  isSaving = false,
}) {
  const [form, setForm] = useState({
    key: "",
    name: "",
    description: "",
    type: "boolean",
    default_value: false,
    enabled: false,
    owner_team: "",
    environment_id: environmentId,
  });

  useEffect(() => {
    if (editingFlag) {
      setForm(editingFlag);
    }
  }, [editingFlag]);

  useEffect(() => {
    if (!editingFlag) {
      setForm((prev) => ({
        ...prev,
        environment_id: environmentId,
      }));
    }
  }, [environmentId, editingFlag]);

  function handleChange(e) {
    const { name, value, type, checked } = e.target;

    // Convert values appropriately based on name/type
    let finalValue = type === "checkbox" ? checked : value;
    
    // Convert default_value to boolean if type is boolean
    if (name === "default_value" && form.type === "boolean" && type !== "checkbox") {
      finalValue = value === "true";
    }

    setForm({
      ...form,
      [name]: finalValue,
    });
  }

  function handleTypeChange(e) {
    const typeValue = e.target.value;
    setForm({
      ...form,
      type: typeValue,
      default_value: typeValue === "boolean" ? false : "",
    });
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (editingFlag) {
      onUpdate(form);
    } else {
      onCreate(form);
    }

    setForm({
      key: "",
      name: "",
      description: "",
      type: "boolean",
      default_value: false,
      enabled: false,
      owner_team: "",
      environment_id: environmentId,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Key Input */}
      <div>
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5 select-none">
          Flag Key
        </label>
        <input
          name="key"
          placeholder="e.g. beta-feature-rollout"
          value={form.key}
          onChange={handleChange}
          disabled={!!editingFlag || isSaving}
          required
          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed font-mono"
        />
      </div>

      {/* Name Input */}
      <div>
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5 select-none">
          Display Name
        </label>
        <input
          name="name"
          placeholder="e.g. Beta Feature Rollout"
          value={form.name}
          onChange={handleChange}
          disabled={isSaving}
          required
          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-200 disabled:opacity-50"
        />
      </div>

      {/* Description Input */}
      <div>
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5 select-none">
          Description
        </label>
        <textarea
          name="description"
          placeholder="What is this flag governing?"
          value={form.description}
          onChange={handleChange}
          disabled={isSaving}
          rows="2"
          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-200 resize-none disabled:opacity-50"
        />
      </div>

      {/* Owner Team Input */}
      <div>
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5 select-none">
          Owner Team
        </label>
        <input
          name="owner_team"
          placeholder="e.g. Core Engineering"
          value={form.owner_team}
          onChange={handleChange}
          disabled={isSaving}
          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-200 disabled:opacity-50"
        />
      </div>

      {/* Type Selector */}
      <div>
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5 select-none">
          Flag Type
        </label>
        <select
          name="type"
          value={form.type}
          onChange={handleTypeChange}
          disabled={isSaving}
          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-200 cursor-pointer disabled:opacity-50"
        >
          <option value="boolean">Boolean (True/False)</option>
          <option value="string">String</option>
          <option value="number">Number</option>
          <option value="json">JSON Object</option>
        </select>
      </div>

      {/* Toggles area */}
      <div className="pt-2 space-y-4">
        {/* Enabled Toggle */}
        <div className="flex items-center justify-between">
          <div>
            <span className="block text-sm font-semibold text-slate-700 select-none">Flag State</span>
            <span className="block text-xs text-slate-400 select-none">Activate or deactivate evaluations</span>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              name="enabled"
              checked={form.enabled}
              onChange={handleChange}
              disabled={isSaving}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600 peer-disabled:opacity-50"></div>
          </label>
        </div>

        {/* Default Value Toggle or Input */}
        <div className="flex items-center justify-between">
          <div>
            <span className="block text-sm font-semibold text-slate-700 select-none">Default Value</span>
            <span className="block text-xs text-slate-400 select-none">Fallback state for evaluations</span>
          </div>

          {form.type === "boolean" ? (
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                name="default_value"
                checked={!!form.default_value}
                onChange={handleChange}
                disabled={isSaving}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600 peer-disabled:opacity-50"></div>
            </label>
          ) : (
            <input
              name="default_value"
              placeholder="e.g. fallback-value"
              value={form.default_value}
              onChange={handleChange}
              disabled={isSaving}
              className="w-32 px-3 py-1 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-mono disabled:opacity-50"
            />
          )}
        </div>
      </div>

      {/* Action Button */}
      <button
        type="submit"
        disabled={isSaving}
        className="w-full mt-2 inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 active:bg-indigo-800 transition-all duration-150 shadow-sm hover:shadow-indigo-600/10 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isSaving ? (
          <>
            <FiLoader className="w-4 h-4 animate-spin mr-2" />
            <span>{editingFlag ? "Updating..." : "Creating..."}</span>
          </>
        ) : (
          <span>{editingFlag ? "Update Feature Flag" : "Create Feature Flag"}</span>
        )}
      </button>
    </form>
  );
}