import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import api from "../services/api";
import {
  FiLayers,
  FiCalendar,
  FiHash,
  FiClock,
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiX,
  FiAlertCircle,
  FiLoader,
} from "react-icons/fi";
import PageHeader from "../components/common/PageHeader";
import DataTable from "../components/common/DataTable";
import SelectDropdown from "../components/common/SelectDropdown";

export default function Environments() {
  const { t, i18n } = useTranslation();
  const [environments, setEnvironments] = useState([]);
  const [flags, setFlags] = useState([]);
  const [selectedFlagId, setSelectedFlagId] = useState("");
  const [overrides, setOverrides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingOverrides, setLoadingOverrides] = useState(false);

  // Modals state
  const [showAddEnvModal, setShowAddEnvModal] = useState(false);
  const [showEditEnvModal, setShowEditEnvModal] = useState(false);
  const [selectedEnv, setSelectedEnv] = useState(null);

  const [showAddOverrideModal, setShowAddOverrideModal] = useState(false);
  const [showEditOverrideModal, setShowEditOverrideModal] = useState(false);
  const [selectedOverride, setSelectedOverride] = useState(null);

  // Loading/Saving states
  const [isSaving, setIsSaving] = useState(false);
  const [deletingEnvId, setDeletingEnvId] = useState(null);
  const [deletingOverrideId, setDeletingOverrideId] = useState(null);

  // Form states
  const [envNameInput, setEnvNameInput] = useState("");
  const [envDescInput, setEnvDescInput] = useState("");

  const [overrideEnvId, setOverrideEnvId] = useState("");
  const [overrideValue, setOverrideValue] = useState("true");
  const [overrideEnabled, setOverrideEnabled] = useState(true);

  useEffect(() => {
    fetchInitialData();
  }, []);

  async function fetchInitialData() {
    try {
      setLoading(true);
      const envResponse = await api.get("/environments");
      setEnvironments(envResponse.data);

      const flagResponse = await api.get("/flags");
      setFlags(flagResponse.data);
    } catch (error) {
      console.error("Error fetching initial data:", error);
    } finally {
      setLoading(false);
    }
  }

  async function fetchEnvironments() {
    try {
      const response = await api.get("/environments");
      setEnvironments(response.data);
    } catch (error) {
      console.error("Error fetching environments:", error);
    }
  }

  async function fetchOverrides(flagId) {
    if (!flagId) return;
    try {
      setLoadingOverrides(true);
      const response = await api.get(`/feature-flag-overrides/flag/${flagId}`);
      setOverrides(response.data);
    } catch (error) {
      console.error("Error fetching overrides:", error);
    } finally {
      setLoadingOverrides(false);
    }
  }

  const handleFlagChange = (flagId) => {
    setSelectedFlagId(flagId);
    if (flagId) {
      fetchOverrides(flagId);
    } else {
      setOverrides([]);
    }
  };

  // Environment Actions
  const handleAddEnvSubmit = async (e) => {
    e.preventDefault();
    if (!envNameInput.trim()) return;
    try {
      setIsSaving(true);
      await api.post("/environments/", {
        name: envNameInput.trim(),
        description: envDescInput.trim(),
      });
      setShowAddEnvModal(false);
      setEnvNameInput("");
      setEnvDescInput("");
      await fetchEnvironments();
    } catch (error) {
      console.error("Failed to add environment:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleEditEnvSubmit = async (e) => {
    e.preventDefault();
    if (!envNameInput.trim() || !selectedEnv) return;
    try {
      setIsSaving(true);
      await api.put(`/environments/${selectedEnv.id}`, {
        name: envNameInput.trim(),
        description: envDescInput.trim(),
      });
      setShowEditEnvModal(false);
      setSelectedEnv(null);
      await fetchEnvironments();
    } catch (error) {
      console.error("Failed to update environment:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteEnv = async (envId) => {
    if (!window.confirm(t("environments.confirmDeleteEnv"))) return;
    try {
      setDeletingEnvId(envId);
      await api.delete(`/environments/${envId}`);
      await fetchEnvironments();
    } catch (error) {
      console.error("Failed to delete environment:", error);
    } finally {
      setDeletingEnvId(null);
    }
  };

  // Override Actions
  const handleAddOverrideSubmit = async (e) => {
    e.preventDefault();
    if (!overrideEnvId || !selectedFlagId) return;
    try {
      setIsSaving(true);
      await api.post("/feature-flag-overrides/", {
        feature_flag_id: Number(selectedFlagId),
        environment_id: Number(overrideEnvId),
        override_value: overrideValue === "true",
        enabled: true,
      });
      setShowAddOverrideModal(false);
      setOverrideEnvId("");
      setOverrideValue("true");
      fetchOverrides(selectedFlagId);
    } catch (error) {
      console.error("Failed to add override:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleEditOverrideSubmit = async (e) => {
    e.preventDefault();
    if (!selectedOverride) return;
    try {
      setIsSaving(true);
      await api.put(`/feature-flag-overrides/${selectedOverride.id}`, {
        override_value: overrideValue === "true",
        enabled: overrideEnabled,
      });
      setShowEditOverrideModal(false);
      setSelectedOverride(null);
      fetchOverrides(selectedFlagId);
    } catch (error) {
      console.error("Failed to update override:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteOverride = async (overrideId) => {
    if (!window.confirm(t("environments.confirmDeleteOverride"))) return;
    try {
      setDeletingOverrideId(overrideId);
      await api.delete(`/feature-flag-overrides/${overrideId}`);
      fetchOverrides(selectedFlagId);
    } catch (error) {
      console.error("Failed to delete override:", error);
    } finally {
      setDeletingOverrideId(null);
    }
  };

  // Date formatting helper
  const formatDateTime = (dateStr) => {
    if (!dateStr) return "—";
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString(i18n.language || "en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch (e) {
      return dateStr;
    }
  };

  // Map environment ID to environment name
  const getEnvName = (envId) => {
    const env = environments.find((e) => e.id === envId);
    return env ? env.name : `Environment ID ${envId}`;
  };

  // Available environments for override addition
  const overriddenEnvIds = new Set(overrides.map((o) => o.environment_id));
  const availableEnvironments = environments.filter((e) => !overriddenEnvIds.has(e.id));

  const handleOpenAddOverride = () => {
    if (availableEnvironments.length > 0) {
      setOverrideEnvId(String(availableEnvironments[0].id));
    } else {
      setOverrideEnvId("");
    }
    setOverrideValue("true");
    setShowAddOverrideModal(true);
  };

  const handleOpenEditOverride = (override) => {
    setSelectedOverride(override);
    setOverrideValue(String(override.override_value));
    setOverrideEnabled(override.enabled);
    setShowEditOverrideModal(true);
  };

  const getEnvBadgeStyles = (name) => {
    const lowercaseName = name?.toLowerCase() || "";
    if (lowercaseName.includes("dev")) {
      return "bg-blue-50 text-blue-700 border-blue-150";
    }
    if (lowercaseName.includes("stag")) {
      return "bg-amber-50 text-amber-700 border-amber-150";
    }
    if (lowercaseName.includes("prod")) {
      return "bg-rose-50 text-rose-700 border-rose-150";
    }
    return "bg-slate-50 text-slate-700 border-slate-200";
  };

  const envColumns = [
    {
      key: "id",
      label: t("environments.envId"),
      className: "font-mono font-bold text-slate-400 text-xs sm:text-sm",
      render: (row) => `#${row.id}`,
    },
    {
      key: "name",
      label: t("common.name"),
      className: "font-bold text-slate-800",
      render: (row) => row.name,
    },
    {
      key: "description",
      label: t("common.description"),
      className: "text-slate-505 max-w-sm truncate",
      render: (row) => row.description || "—",
    },
    {
      key: "status",
      label: t("common.status"),
      render: (row) => (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-707 border border-emerald-150 uppercase tracking-wider">
          {t("dashboard.active")}
        </span>
      ),
    },
    {
      key: "actions",
      label: t("common.actions"),
      headerClassName: "text-right",
      className: "text-right",
      render: (row) => (
        <div className="inline-flex items-center justify-end gap-1.5 w-full">
          <button
            onClick={() => {
              setSelectedEnv(row);
              setEnvNameInput(row.name);
              setEnvDescInput(row.description || "");
              setShowEditEnvModal(true);
            }}
            disabled={isSaving || deletingEnvId !== null}
            className="p-1.5 text-slate-450 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            title={t("common.edit")}
          >
            <FiEdit2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleDeleteEnv(row.id)}
            disabled={isSaving || deletingEnvId !== null}
            className="p-1.5 text-slate-455 hover:text-red-650 hover:bg-red-50 rounded-lg transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            title={t("common.delete")}
          >
            {deletingEnvId === row.id ? (
              <FiLoader className="w-4 h-4 animate-spin text-red-500" />
            ) : (
              <FiTrash2 className="w-4 h-4" />
            )}
          </button>
        </div>
      ),
    },
  ];

  const overrideColumns = [
    {
      key: "environment",
      label: t("dashboard.tableHeaderEnvironment"),
      className: "font-bold text-slate-808",
      render: (row) => {
        const envName = getEnvName(row.environment_id);
        return (
          <span
            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${getEnvBadgeStyles(
              envName
            )}`}
          >
            {envName}
          </span>
        );
      },
    },
    {
      key: "override_value",
      label: t("environments.overrideValue"),
      render: (row) =>
        row.override_value ? (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-150 uppercase tracking-wider">
            {t("environments.on")}
          </span>
        ) : (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-705 border border-rose-150 uppercase tracking-wider">
            {t("environments.off")}
          </span>
        ),
    },
    {
      key: "enabled",
      label: t("common.status"),
      render: (row) =>
        row.enabled ? (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 uppercase tracking-wider">
            {t("environments.usingOverride")}
          </span>
        ) : (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-650 border border-slate-200 uppercase tracking-wider">
            {t("environments.bypassed")}
          </span>
        ),
    },
    {
      key: "updated_at",
      label: t("dashboard.tableHeaderUpdated"),
      className: "text-slate-500",
      render: (row) => formatDateTime(row.updated_at),
    },
    {
      key: "actions",
      label: t("common.actions"),
      headerClassName: "text-right",
      className: "text-right",
      render: (row) => (
        <div className="inline-flex items-center justify-end gap-1.5 w-full">
          <button
            onClick={() => handleOpenEditOverride(row)}
            disabled={isSaving || deletingOverrideId !== null}
            className="p-1.5 text-slate-450 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            title={t("common.edit")}
          >
            <FiEdit2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleDeleteOverride(row.id)}
            disabled={isSaving || deletingOverrideId !== null}
            className="p-1.5 text-slate-450 hover:text-red-650 hover:bg-red-50 rounded-lg transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            title={t("common.delete")}
          >
            {deletingOverrideId === row.id ? (
              <FiLoader className="w-4 h-4 animate-spin text-red-500" />
            ) : (
              <FiTrash2 className="w-4 h-4" />
            )}
          </button>
        </div>
      ),
    },
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader title={t("sidebar.environments")} subtitle={t("common.loading")} breadcrumb={`${t("navbar.breadcrumbs")} / ${t("sidebar.environments")}`} />
        <div className="bg-white rounded-2xl border border-slate-200 h-[250px] animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-4">
        <PageHeader
          title={t("sidebar.environments")}
          subtitle={t("environments.subtitle")}
          breadcrumb={`${t("navbar.breadcrumbs")} / ${t("sidebar.environments")}`}
        />

        <button
          onClick={() => {
            setEnvNameInput("");
            setEnvDescInput("");
            setShowAddEnvModal(true);
          }}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-indigo-650 hover:bg-indigo-700 text-white rounded-xl text-xs sm:text-sm font-bold shadow-sm transition-all cursor-pointer select-none self-start sm:self-auto shrink-0"
        >
          <FiPlus className="w-4 h-4" />
          {t("environments.newEnv")}
        </button>
      </div>

      {/* Environments Table */}
      <DataTable
        columns={envColumns}
        data={environments}
        stickyHeader={false}
        emptyTitle={t("environments.noEnvsFound")}
        emptyDescription={t("environments.noEnvsFoundDesc")}
        toolbar={
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider select-none">
            {t("environments.activeEnvs")}
          </h3>
        }
      />

      {/* Flag Override by Environment Section */}
      <div className="space-y-4 pt-6 border-t border-slate-200">
        <div>
          <h2 className="text-lg font-bold text-slate-850">{t("environments.envOverridesTitle")}</h2>
          <p className="text-xs text-slate-450 mt-0.5 font-semibold">
            {t("environments.envOverridesSubtitle")}
          </p>
        </div>

        {/* Dropdown selectors toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 bg-white border border-slate-200/85 rounded-2xl p-5 shadow-xs">
          <div className="w-full sm:w-80 space-y-1.5">
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide select-none">
              {t("environments.selectFlag")}
            </label>
            <SelectDropdown
              value={selectedFlagId}
              onChange={(val) => handleFlagChange(val)}
              placeholder={t("environments.chooseFlagPlaceholder")}
              options={flags.map((f) => ({ value: f.id, label: `${f.name} (${f.key})` }))}
            />
          </div>

          {selectedFlagId && (
            <div className="sm:self-end">
              <button
                onClick={handleOpenAddOverride}
                disabled={availableEnvironments.length === 0}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-indigo-650 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-colors duration-150 ease-in-out cursor-pointer shadow-sm disabled:opacity-50 disabled:cursor-not-allowed select-none"
              >
                <FiPlus className="w-4 h-4" />
                {t("environments.addOverride")}
              </button>
            </div>
          )}
        </div>

        {/* Flag Overrides Table */}
        {selectedFlagId && (
          <DataTable
            columns={overrideColumns}
            data={overrides}
            loading={loadingOverrides}
            stickyHeader={false}
            emptyTitle={t("environments.noOverrides")}
            emptyDescription={t("environments.noOverridesDesc")}
            emptyAction={
              <button
                onClick={handleOpenAddOverride}
                disabled={availableEnvironments.length === 0}
                className="inline-flex items-center justify-center px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-all shadow-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {t("environments.addFirstOverride")}
              </button>
            }
            toolbar={
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider select-none">
                {t("environments.overridesList")}
              </h3>
            }
          />
        )}
      </div>

      {/* MODAL: Create New Environment */}
      {showAddEnvModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/35 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-xl max-w-md w-full overflow-hidden animate-fade-in">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between select-none">
              <h3 className="text-xs font-bold uppercase text-slate-800 tracking-wider">
                {t("environments.newEnv")}
              </h3>
              <button
                onClick={() => setShowAddEnvModal(false)}
                className="p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer border border-transparent"
              >
                <FiX className="w-4.5 h-4.5" />
              </button>
            </div>
            <form onSubmit={handleAddEnvSubmit} className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide select-none">
                  {t("environments.envNameLabel")}
                </label>
                <input
                  type="text"
                  required
                  disabled={isSaving}
                  placeholder={t("environments.envNamePlaceholder")}
                  value={envNameInput}
                  onChange={(e) => setEnvNameInput(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200/80 focus:border-indigo-500 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/10 font-bold text-slate-800 disabled:opacity-50"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide select-none">
                  {t("common.description")}
                </label>
                <textarea
                  rows={3}
                  disabled={isSaving}
                  placeholder={t("environments.envDescPlaceholder")}
                  value={envDescInput}
                  onChange={(e) => setEnvDescInput(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200/80 focus:border-indigo-500 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/10 font-bold text-slate-800 placeholder-slate-400 disabled:opacity-50"
                />
              </div>
              <div className="flex justify-end gap-2 pt-4 border-t border-slate-100 mt-5">
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => setShowAddEnvModal(false)}
                  className="px-3.5 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer bg-white disabled:opacity-50"
                >
                  {t("common.cancel")}
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-650 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-sm disabled:opacity-50"
                >
                  {isSaving && <FiLoader className="w-3.5 h-3.5 animate-spin text-white" />}
                  <span>{isSaving ? t("common.loading") : t("common.create")}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Edit Environment */}
      {showEditEnvModal && selectedEnv && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/35 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-xl max-w-md w-full overflow-hidden animate-fade-in">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between select-none">
              <h3 className="text-xs font-bold uppercase text-slate-800 tracking-wider">
                {t("environments.editEnvTitle", { name: selectedEnv.name })}
              </h3>
              <button
                onClick={() => setShowEditEnvModal(false)}
                className="p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer border border-transparent"
              >
                <FiX className="w-4.5 h-4.5" />
              </button>
            </div>
            <form onSubmit={handleEditEnvSubmit} className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide select-none">
                  {t("environments.envNameLabel")}
                </label>
                <input
                  type="text"
                  required
                  disabled={isSaving}
                  placeholder={t("environments.envNamePlaceholder")}
                  value={envNameInput}
                  onChange={(e) => setEnvNameInput(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200/80 focus:border-indigo-500 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/10 font-bold text-slate-800 disabled:opacity-50"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide select-none">
                  {t("common.description")}
                </label>
                <textarea
                  rows={3}
                  disabled={isSaving}
                  placeholder={t("environments.envDescPlaceholder")}
                  value={envDescInput}
                  onChange={(e) => setEnvDescInput(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200/80 focus:border-indigo-500 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/10 font-bold text-slate-800 placeholder-slate-400 disabled:opacity-50"
                />
              </div>
              <div className="flex justify-end gap-2 pt-4 border-t border-slate-100 mt-5">
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => setShowEditEnvModal(false)}
                  className="px-3.5 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer bg-white disabled:opacity-50"
                >
                  {t("common.cancel")}
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-650 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-sm disabled:opacity-50"
                >
                  {isSaving && <FiLoader className="w-3.5 h-3.5 animate-spin text-white" />}
                  <span>{isSaving ? t("common.loading") : t("common.save")}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Add Environment Override */}
      {showAddOverrideModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/35 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-xl max-w-md w-full overflow-hidden animate-fade-in">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between select-none">
              <h3 className="text-xs font-bold uppercase text-slate-800 tracking-wider">
                {t("environments.addOverride")}
              </h3>
              <button
                onClick={() => setShowAddOverrideModal(false)}
                className="p-1 rounded-md text-slate-400 hover:text-slate-655 hover:bg-slate-50 transition-colors cursor-pointer border border-transparent"
              >
                <FiX className="w-4.5 h-4.5" />
              </button>
            </div>
            <form onSubmit={handleAddOverrideSubmit} className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide select-none">
                  {t("dashboard.tableHeaderEnvironment")}
                </label>
                <SelectDropdown
                  value={overrideEnvId}
                  onChange={(val) => setOverrideEnvId(val)}
                  disabled={isSaving}
                  placeholder={t("environments.selectEnvLabel")}
                  options={availableEnvironments.map((env) => ({ value: env.id, label: env.name }))}
                  searchable={false}
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide select-none">
                  {t("environments.overrideValueLabel")}
                </label>
                <SelectDropdown
                  value={overrideValue}
                  onChange={(val) => setOverrideValue(val)}
                  disabled={isSaving}
                  options={[
                    { value: "true", label: t("environments.trueEnabled") },
                    { value: "false", label: t("environments.falseDisabled") }
                  ]}
                  searchable={false}
                />
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-100 mt-5">
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => setShowAddOverrideModal(false)}
                  className="px-3.5 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer bg-white disabled:opacity-50"
                >
                  {t("common.cancel")}
                </button>
                <button
                  type="submit"
                  disabled={isSaving || !overrideEnvId}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-650 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-sm disabled:opacity-50"
                >
                  {isSaving && <FiLoader className="w-3.5 h-3.5 animate-spin text-white" />}
                  <span>{isSaving ? t("common.loading") : t("environments.addOverride")}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Edit Override */}
      {showEditOverrideModal && selectedOverride && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/35 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-xl max-w-md w-full overflow-hidden animate-fade-in">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between select-none">
              <h3 className="text-xs font-bold uppercase text-slate-800 tracking-wider">
                {t("environments.editOverride")}: {getEnvName(selectedOverride.environment_id)}
              </h3>
              <button
                onClick={() => setShowEditOverrideModal(false)}
                className="p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer border border-transparent"
              >
                <FiX className="w-4.5 h-4.5" />
              </button>
            </div>

            <form onSubmit={handleEditOverrideSubmit} className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide select-none">
                  {t("environments.overrideValueLabel")}
                </label>
                <SelectDropdown
                  value={overrideValue}
                  onChange={(val) => setOverrideValue(val)}
                  disabled={isSaving}
                  options={[
                    { value: "true", label: t("environments.trueEnabled") },
                    { value: "false", label: t("environments.falseDisabled") }
                  ]}
                  searchable={false}
                />
              </div>

              <div className="flex items-center gap-2 select-none pt-1">
                <input
                  type="checkbox"
                  id="edit-override-enabled-page"
                  checked={overrideEnabled}
                  onChange={(e) => setOverrideEnabled(e.target.checked)}
                  disabled={isSaving}
                  className="w-4.5 h-4.5 text-indigo-600 border-slate-200 rounded-md focus:ring-indigo-500 cursor-pointer disabled:opacity-50"
                />
                <label
                  htmlFor="edit-override-enabled-page"
                  className="text-xs font-bold text-slate-700 cursor-pointer select-none"
                >
                  {t("environments.overrideStatusLabel")}
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-100 mt-5">
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => setShowEditOverrideModal(false)}
                  className="px-3.5 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer bg-white disabled:opacity-50"
                >
                  {t("common.cancel")}
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-650 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-sm disabled:opacity-50"
                >
                  {isSaving && <FiLoader className="w-3.5 h-3.5 animate-spin text-white" />}
                  <span>{isSaving ? t("common.loading") : t("common.save")}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}