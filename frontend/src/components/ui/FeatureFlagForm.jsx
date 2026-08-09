import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { FiLoader } from "react-icons/fi";
import SelectDropdown from "../common/SelectDropdown";

export default function FeatureFlagForm({
  ...props
}) {
  const { t } = useTranslation();
  const {
    onCreate,
    onUpdate,
    editingFlag,
    environmentId,
    isSaving = false,
  } = props;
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
          {t("featureFlags.flagKey")}
        </label>
        <input
          name="key"
          placeholder={t("featureFlags.flagKeyPlaceholder")}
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
          {t("featureFlags.flagName")}
        </label>
        <input
          name="name"
          placeholder={t("featureFlags.flagNamePlaceholder")}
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
          {t("common.description")}
        </label>
        <textarea
          name="description"
          placeholder={t("featureFlags.flagDescPlaceholder")}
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
          {t("common.owner")}
        </label>
        <input
          name="owner_team"
          placeholder={t("featureFlags.flagOwnerPlaceholder")}
          value={form.owner_team}
          onChange={handleChange}
          disabled={isSaving}
          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-200 disabled:opacity-50"
        />
      </div>

      {/* Type Selector */}
      <div>
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5 select-none">
          {t("featureFlags.flagType")}
        </label>
        <SelectDropdown
          value={form.type}
          onChange={(val) => handleTypeChange({ target: { value: val } })}
          disabled={isSaving}
          options={[
            { value: "boolean", label: t("featureFlags.typeBoolean") },
            { value: "string", label: t("featureFlags.typeString") },
            { value: "number", label: t("featureFlags.typeNumber") },
            { value: "json", label: t("featureFlags.typeJson") }
          ]}
          searchable={false}
        />
      </div>

      {/* Toggles area */}
      <div className="pt-2 space-y-4">
        {/* Enabled Toggle */}
        <div className="flex items-center justify-between">
          <div>
            <span className="block text-sm font-semibold text-slate-700 select-none">{t("common.status")}</span>
            <span className="block text-xs text-slate-400 select-none">{t("featureFlags.activateEvaluations")}</span>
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

        {/* Fallback Value Toggle or Input */}
        <div className="flex items-center justify-between">
          <div>
            <span className="block text-sm font-semibold text-slate-700 select-none">{t("featureFlags.defaultValue")}</span>
            <span className="block text-xs text-slate-400 select-none">{t("featureFlags.fallbackState")}</span>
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
              placeholder={t("featureFlags.flagDefaultValuePlaceholder")}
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
            <span>{t("common.loading")}</span>
          </>
        ) : (
          <span>{editingFlag ? t("featureFlags.editFlag") : t("featureFlags.newFlag")}</span>
        )}
      </button>
    </form>
  );
}