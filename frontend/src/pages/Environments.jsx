import { useEffect, useState } from "react";
import api from "../api/api";
import { FiLayers, FiCalendar, FiHash, FiClock } from "react-icons/fi";

export default function Environments() {
  const [environments, setEnvironments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEnvironments();
  }, []);

  async function fetchEnvironments() {
    try {
      setLoading(true);
      const response = await api.get("/environments");
      setEnvironments(response.data);
    } catch (error) {
      console.error("Error fetching environments:", error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
        <span className="ml-3 text-slate-500 text-sm font-medium">Loading environments...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">Environments</h1>
        <p className="text-sm text-slate-500 mt-1">
          Manage and monitor target deployment environments.
        </p>
      </div>

      {/* Grid Layout of Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {environments.map((env) => (
          <div
            key={env.id}
            className="bg-white rounded-2xl border border-slate-200/80 shadow-sm shadow-slate-100 p-6 flex flex-col justify-between hover:shadow-md hover:border-slate-300 transition-all duration-200"
          >
            <div className="space-y-4">
              {/* Card Header */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                    <FiLayers className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800 text-base">{env.name}</h3>
                  </div>
                </div>
                <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-100">
                  Active
                </span>
              </div>

              {/* Card Description */}
              <div>
                <p className="text-sm text-slate-500 min-h-[40px] leading-relaxed">
                  {env.description || "No description configured for this environment."}
                </p>
              </div>

              {/* Card Specs */}
              <div className="space-y-2 pt-2 text-xs font-semibold text-slate-500">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <FiHash className="w-3.5 h-3.5 text-slate-400" />
                    <span>ID</span>
                  </div>
                  <span className="font-mono text-slate-800">{env.id}</span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <FiCalendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>Created</span>
                  </div>
                  <span className="text-slate-800 font-medium">
                    {new Date(env.created_at).toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" })}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Environments List Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm shadow-slate-100 overflow-hidden mt-8">
        <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/50">
          <h2 className="text-lg font-bold text-slate-800">Environment Directory</h2>
          <p className="text-xs text-slate-400 mt-0.5">Overview of configured environments in the project</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-xs font-semibold text-slate-400 uppercase bg-slate-50/30">
                <th className="px-6 py-4">ID</th>
                <th className="px-6 py-4">Name</th>
                <th className="px-6 py-4">Description</th>
                <th className="px-6 py-4">Created At</th>
                <th className="px-6 py-4">Updated At</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {environments.map((env) => (
                <tr key={env.id} className="hover:bg-slate-50/40 transition-colors">
                  <td className="px-6 py-4 font-mono text-xs font-semibold text-indigo-600">
                    #{env.id}
                  </td>
                  <td className="px-6 py-4 font-semibold text-slate-800 text-sm">
                    {env.name}
                  </td>
                  <td className="px-6 py-4 text-slate-500 text-sm leading-relaxed max-w-sm truncate">
                    {env.description || "—"}
                  </td>
                  <td className="px-6 py-4 text-slate-500 text-xs font-medium whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      <FiClock className="w-3.5 h-3.5" />
                      {new Date(env.created_at).toLocaleString()}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-500 text-xs font-medium whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      <FiClock className="w-3.5 h-3.5" />
                      {new Date(env.updated_at).toLocaleString()}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}