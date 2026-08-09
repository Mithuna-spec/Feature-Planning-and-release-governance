import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useEnvironment } from "../context/EnvironmentContext";
import {
  getFeatureFlags,
  createFeatureFlag,
  updateFeatureFlag,
} from "../services/featureFlagService";
import FeatureFlagForm from "../components/ui/FeatureFlagForm";
import api from "../services/api";
import { FiSearch, FiEdit2, FiEye, FiPlus, FiAlertCircle, FiLoader } from "react-icons/fi";
import PageHeader from "../components/common/PageHeader";
import DataTable from "../components/common/DataTable";

export default function FeatureFlags() {
  const { t, i18n } = useTranslation();
  const { environment } = useEnvironment();
  const environmentId = typeof environment === "number" ? environment : 2;

  const [flags, setFlags] = useState([]);
  const [environments, setEnvironments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [editingFlag, setEditingFlag] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  function timeAgo(dateString) {
    if (!dateString) return "—";
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffMs = now - date;
      const diffSec = Math.floor(diffMs / 1000);
      const diffMin = Math.floor(diffSec / 60);
      const diffHr = Math.floor(diffMin / 60);
      const diffDays = Math.floor(diffHr / 24);

      if (diffSec < 10) return t("common.justNow");
      if (diffSec < 60) return t("common.secsAgo", { count: diffSec });
      if (diffMin === 1) return t("common.minAgo");
      if (diffMin < 60) return t("common.minsAgo", { count: diffMin });
      if (diffHr === 1) return t("common.hourAgo");
      if (diffHr < 24) return t("common.hoursAgo", { count: diffHr });
      if (diffDays === 1) return t("common.dayAgo");
      if (diffDays < 7) return t("common.daysAgo", { count: diffDays });

      return date.toLocaleDateString(i18n.language || "en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
      });
    } catch (e) {
      return dateString;
    }
  }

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

  async function loadFlags() {
    try {
      setLoading(true);
      const data = await getFeatureFlags(environmentId);
      setFlags(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadFlags();
  }, [environmentId]);

  useEffect(() => {
    async function fetchEnvironments() {
      try {
        const response = await api.get("/environments");
        setEnvironments(response.data);
      } catch (error) {
        console.error("Error loading environments:", error);
      }
    }
    fetchEnvironments();
  }, []);

  async function handleUpdate(flag) {
    try {
      setIsSaving(true);
      await updateFeatureFlag(editingFlag.key, flag);
      setEditingFlag(null);
      await loadFlags();
    } catch (error) {
      console.error(error);
      alert(
        error.response?.data?.detail ||
        error.message ||
        t("common.errorOccurred")
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleCreate(flag) {
    try {
      setIsSaving(true);
      await createFeatureFlag(flag);
      await loadFlags();
    } catch (error) {
      console.error(error);
      alert(
        error.response?.data?.detail ||
        error.message ||
        t("common.errorOccurred")
      );
    } finally {
      setIsSaving(false);
    }
  }

  const filteredFlags = flags.filter((flag) => {
    const term = searchTerm.toLowerCase();
    return (
      flag.key?.toLowerCase().includes(term) ||
      flag.name?.toLowerCase().includes(term) ||
      flag.description?.toLowerCase().includes(term) ||
      flag.owner_team?.toLowerCase().includes(term) ||
      flag.type?.toLowerCase().includes(term)
    );
  });

  const columns = [
    {
      key: "key",
      label: t("featureFlags.flagKey"),
      render: (row) => (
        <div>
          <div className="font-bold text-slate-805 text-xs sm:text-sm">{row.key}</div>
          {row.name && <div className="text-[10px] text-slate-400 font-semibold mt-0.5">{row.name}</div>}
        </div>
      ),
    },
    {
      key: "environment",
      label: t("dashboard.tableHeaderEnvironment"),
      render: (row) => {
        const envObj = environments.find((e) => e.id === row.environment_id);
        const envName = envObj ? envObj.name : `Env #${row.environment_id}`;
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
      key: "source",
      label: t("featureFlags.tableHeaderSource"),
      render: (row) => {
        const isCached = row.source === "cached" || row.cached;
        return isCached ? (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 uppercase tracking-wider">
            {t("featureFlags.cached")}
          </span>
        ) : (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-705 border border-emerald-200 uppercase tracking-wider">
            {t("featureFlags.live")}
          </span>
        );
      },
    },
    {
      key: "enabled",
      label: t("dashboard.tableHeaderStatus"),
      render: (row) =>
        row.enabled ? (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 uppercase tracking-wider">
            {t("common.enabled")}
          </span>
        ) : (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-650 border border-slate-200 uppercase tracking-wider">
            {t("common.disabled")}
          </span>
        ),
    },
    {
      key: "updated_at",
      label: t("featureFlags.tableHeaderLastUpdated"),
      className: "text-slate-500",
      render: (row) => timeAgo(row.updated_at || row.created_at),
    },
    {
      key: "owner_team",
      label: t("dashboard.tableHeaderOwner"),
      render: (row) => row.owner_team || "—",
    },
    {
      key: "actions",
      label: t("dashboard.tableHeaderActions"),
      headerClassName: "text-right",
      className: "text-right",
      render: (row) => (
        <div className="inline-flex items-center justify-end gap-1.5 w-full">
          <button
            onClick={() => {
              setEditingFlag(row);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="p-1.5 text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 rounded-lg transition-all cursor-pointer"
            title={t("common.edit")}
          >
            <FiEdit2 className="w-4 h-4" />
          </button>
          <Link
            to={`/flags/${row.key}`}
            className="p-1.5 text-slate-550 hover:text-slate-700 hover:bg-slate-50 rounded-lg transition-all"
            title={t("featureFlags.viewDetails")}
          >
            <FiEye className="w-4 h-4" />
          </Link>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title={t("featureFlags.title")}
        subtitle={t("featureFlags.subtitle")}
        breadcrumb={`${t("navbar.breadcrumbs")} / ${t("sidebar.featureFlags")}`}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Flags List Panel */}
        <div className="lg:col-span-2 space-y-4 order-2 lg:order-1">
          <DataTable
            columns={columns}
            data={filteredFlags}
            loading={loading}
            emptyTitle={t("featureFlags.noFlagsMatch")}
            emptyDescription={t("featureFlags.noFlagsMatchDesc")}
            toolbar={
              <div className="relative w-full max-w-md">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <FiSearch className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  placeholder={t("featureFlags.searchFlagsPlaceholder")}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-xs placeholder-slate-400 font-semibold"
                />
              </div>
            }
          />
        </div>

        {/* Create/Update Form Panel */}
        <div className="order-1 lg:order-2">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6">
            <div className="flex items-center justify-between mb-4 pb-4 border-b border-slate-100 select-none">
              <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2 uppercase tracking-wider">
                <FiPlus className="w-4 h-4 text-indigo-600" />
                {editingFlag ? t("featureFlags.editFlag") : t("featureFlags.newFlag")}
              </h2>
              {editingFlag && (
                <button
                  onClick={() => setEditingFlag(null)}
                  className="text-xs text-slate-400 hover:text-slate-600 font-bold cursor-pointer"
                >
                  {t("common.cancel")}
                </button>
              )}
            </div>
            <FeatureFlagForm
              onCreate={handleCreate}
              onUpdate={handleUpdate}
              editingFlag={editingFlag}
              environmentId={environmentId}
              isSaving={isSaving}
            />
          </div>
        </div>
      </div>
    </div>
  );
}