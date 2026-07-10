import { useState } from "react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { FiActivity, FiCpu, FiTrendingUp, FiCheckCircle } from "react-icons/fi";

const EVALUATION_DATA = [
  { time: "00:00", production: 42000, staging: 2400 },
  { time: "04:00", production: 38000, staging: 2100 },
  { time: "08:00", production: 65000, staging: 4500 },
  { time: "12:00", production: 98000, staging: 7800 },
  { time: "16:00", production: 89000, staging: 8200 },
  { time: "20:00", production: 54000, staging: 5100 },
  { time: "24:00", production: 46000, staging: 2900 },
];

const ENVIRONMENT_STATS = [
  { name: "Production", flags: 18, evaluations: 490200 },
  { name: "Staging", flags: 24, evaluations: 33000 },
  { name: "Development", flags: 15, evaluations: 1200 },
];

const RULE_DISTRIBUTION = [
  { name: "Default Rule", value: 65, color: "#6366f1" },
  { name: "User Targeting", value: 20, color: "#10b981" },
  { name: "Percentage Rollout", value: 15, color: "#f59e0b" },
];

export default function Analytics() {
  const [activeTab, setActiveTab] = useState("all");

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">Analytics</h1>
        <p className="text-sm text-slate-500 mt-1">
          Real-time metrics, flag evaluations, and system performance.
        </p>
      </div>

      {/* Metrics Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total Evaluations */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Evaluations (24h)</span>
            <h3 className="text-2xl md:text-3xl font-bold text-slate-800">524,400</h3>
            <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
              <FiTrendingUp className="w-3.5 h-3.5" /> +12.4% vs yesterday
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <FiActivity className="w-6 h-6" />
          </div>
        </div>

        {/* System Cache Hit Rate */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Cache Hit Rate</span>
            <h3 className="text-2xl md:text-3xl font-bold text-slate-800">99.98%</h3>
            <span className="text-[10px] text-slate-400 font-semibold">Redis Cache Active</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <FiCheckCircle className="w-6 h-6" />
          </div>
        </div>

        {/* Average Latency */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Avg Latency</span>
            <h3 className="text-2xl md:text-3xl font-bold text-slate-800">1.84 ms</h3>
            <span className="text-[10px] text-emerald-600 font-semibold">Healthy (Under 5ms)</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <FiCpu className="w-6 h-6" />
          </div>
        </div>

        {/* Connected SDKs */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active SDKs</span>
            <h3 className="text-2xl md:text-3xl font-bold text-slate-800">4,209</h3>
            <span className="text-[10px] text-slate-400 font-semibold">Go, React, Node, Python</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
            <FiTrendingUp className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Timeline Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-lg font-bold text-slate-800">Evaluation Requests</h2>
              <p className="text-xs text-slate-400 mt-0.5">Timeline of evaluation triggers inside Production & Staging</p>
            </div>
            {/* Chart toggle buttons */}
            <div className="flex bg-slate-100 p-0.5 rounded-lg text-xs font-semibold">
              <button
                onClick={() => setActiveTab("all")}
                className={`px-3 py-1.5 rounded-md transition-all duration-150 ${
                  activeTab === "all" ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
                }`}
              >
                All
              </button>
              <button
                onClick={() => setActiveTab("prod")}
                className={`px-3 py-1.5 rounded-md transition-all duration-150 ${
                  activeTab === "prod" ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
                }`}
              >
                Prod
              </button>
            </div>
          </div>

          <div className="h-80 w-full text-xs font-medium">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={EVALUATION_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorProd" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorStaging" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="time" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "white",
                    borderRadius: "12px",
                    border: "1px solid #e2e8f0",
                    boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.05)",
                  }}
                />
                <Legend iconType="circle" />
                {activeTab !== "staging" && activeTab !== "prod" && (
                  <>
                    <Area
                      type="monotone"
                      dataKey="production"
                      name="Production"
                      stroke="#6366f1"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#colorProd)"
                    />
                    <Area
                      type="monotone"
                      dataKey="staging"
                      name="Staging"
                      stroke="#10b981"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#colorStaging)"
                    />
                  </>
                )}
                {activeTab === "prod" && (
                  <Area
                    type="monotone"
                    dataKey="production"
                    name="Production"
                    stroke="#6366f1"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorProd)"
                  />
                )}
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Rule Distribution Pie Chart */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-lg font-bold text-slate-800">Rule Trigger Share</h2>
            <p className="text-xs text-slate-400 mt-0.5">Which targeting rule resolved the evaluation</p>
          </div>

          <div className="h-48 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={RULE_DISTRIBUTION}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={75}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {RULE_DISTRIBUTION.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-2 mt-4 text-xs font-semibold text-slate-600">
            {RULE_DISTRIBUTION.map((item) => (
              <div key={item.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  <span>{item.name}</span>
                </div>
                <span className="font-mono text-slate-500">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bar Chart section */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
        <div className="border-b border-slate-100 pb-3">
          <h2 className="text-lg font-bold text-slate-800">Evaluations by Environment</h2>
          <p className="text-xs text-slate-400 mt-0.5">Flag distribution and request volume breakdown</p>
        </div>

        <div className="h-64 w-full text-xs font-medium">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={ENVIRONMENT_STATS} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "white",
                  borderRadius: "12px",
                  border: "1px solid #e2e8f0",
                }}
              />
              <Legend iconType="circle" />
              <Bar dataKey="flags" name="Flags Count" fill="#818cf8" radius={[4, 4, 0, 0]} />
              <Bar dataKey="evaluations" name="Evaluations Count" fill="#34d399" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}