"use client";

import { useState, useEffect, useTransition } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Activity, AlertTriangle, Users, TrendingUp, Clock, Shield, Filter, 
  ArrowUp, ArrowDown, RefreshCcw, History, LayoutDashboard 
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { format } from "date-fns";
import { getDashboardStats } from "@/actions/dashboard";
import { DashboardStats, PatientRequest, ActivityLog } from "@/lib/types";

// --- Configuration ---
const URGENCY_CONFIG: Record<string, { text: string; bg: string; border: string }> = {
  critical: { text: "text-red-400", bg: "bg-red-500/10", border: "border-red-500/30" },
  high:     { text: "text-orange-400", bg: "bg-orange-500/10", border: "border-orange-500/30" },
  medium:   { text: "text-sky-400", bg: "bg-sky-500/10", border: "border-sky-500/30" },
  low:      { text: "text-gray-400", bg: "bg-gray-500/10", border: "border-gray-500/30" },
};

const WEEK_DATA = [38, 52, 44, 71, 63, 89, 77];
const MONTH_DATA = [40, 35, 50, 45, 60, 55, 70, 65, 80, 75, 90, 85, 100, 95, 110, 105, 120, 115, 130, 125, 140, 135, 150, 145, 160, 155, 170, 165, 180, 175];

type FilterType = "Today" | "Week" | "Month";

export default function AdminDashboard() {
  const [isPending, startTransition] = useTransition();
  const [activeFilter, setActiveFilter] = useState<FilterType>("Week");
  const [data, setData] = useState<DashboardStats | null>(null);
  const [clock, setClock] = useState("");
  const [tick, setTick] = useState(0);

  // 1. Live Clock (Client-only)
  useEffect(() => {
    const updateClock = () => setClock(format(new Date(), "HH:mm:ss"));
    updateClock();
    const t = setInterval(updateClock, 1000);
    return () => clearInterval(t);
  }, []);

  // 2. Initial Data Fetch & Polling
  const refreshData = () => {
    startTransition(async () => {
      const result = await getDashboardStats();
      if (result.success && result.data) {
        setData(result.data);
        setTick(t => t + 1);
      }
    });
  };

  useEffect(() => {
    refreshData();
    const interval = setInterval(refreshData, 8000); // Poll every 8s
    return () => clearInterval(interval);
  }, []);

  // 3. Derived Data
  const chartData = activeFilter === "Today"
    ? WEEK_DATA.slice(0, 5)
    : activeFilter === "Week"
      ? WEEK_DATA
      : MONTH_DATA;

  const maxVal = Math.max(...chartData, 1);

  const stats = data ? [
    { label: "Total Requests", value: data.totalRequests.toLocaleString(), change: "+3.2%", trend: "up", icon: Activity, color: "text-electric-blue", bg: "bg-electric-blue/10", border: "border-electric-blue/20" },
    { label: "Urgent Cases", value: data.urgentCases.toString(), change: "-12%", trend: "down", icon: AlertTriangle, color: "text-red-500", bg: "bg-red-500/10", border: "border-red-500/20" },
    { label: "Active Volunteers", value: data.activeVolunteers.toLocaleString(), change: "+5.1%", trend: "up", icon: Users, color: "text-neon-purple", bg: "bg-neon-purple/10", border: "border-neon-purple/20" },
    { label: "Resolution Rate", value: `${data.resolutionRate.toFixed(1)}%`, change: "+0.8%", trend: "up", icon: TrendingUp, color: "text-soft-green", bg: "bg-soft-green/10", border: "border-soft-green/20" },
  ] : [];

  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <RefreshCcw className="w-8 h-8 text-electric-blue animate-spin" />
        <p className="text-gray-500 animate-pulse font-medium">Connecting to Ops Center...</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-4 md:px-6 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative">
          <div className="absolute -left-4 top-0 bottom-0 w-1 bg-electric-blue/50 rounded-full blur-sm" />
          <h1 className="text-4xl font-black text-white tracking-tight flex items-center gap-3">
            <LayoutDashboard className="w-8 h-8 text-electric-blue" />
            Operations <span className="text-electric-blue">Center</span>
          </h1>
          <p className="text-gray-500 text-sm mt-1 flex items-center gap-2">
            <Clock className="w-4 h-4 text-gray-600" /> 
            System Time: <span className="text-gray-300 font-mono">{clock || "--:--:--"}</span>
            <span className="mx-2 opacity-20">|</span>
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-soft-green animate-pulse" />
              Live Sync Active
            </span>
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-white/5 border border-white/10 rounded-xl">
            {(["Today", "Week", "Month"] as FilterType[]).map((f) => (
              <button
                key={f}
                onClick={() => setActiveFilter(f)}
                className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                  activeFilter === f
                    ? "bg-electric-blue text-black shadow-[0_0_20px_rgba(0,240,255,0.4)]"
                    : "text-gray-500 hover:text-white"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
          <button 
            onClick={refreshData}
            disabled={isPending}
            className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-gray-400 hover:text-white transition-all disabled:opacity-50"
          >
            <RefreshCcw className={`w-5 h-5 ${isPending ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {stats.map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
            <Card hoverTilt={false} className={`border ${s.border} relative overflow-hidden group`}>
              <div className="absolute top-0 right-0 w-24 h-24 bg-current opacity-[0.03] blur-3xl rounded-full translate-x-12 -translate-y-12" />
              <div className="flex justify-between items-start mb-6">
                <div className={`p-3 rounded-2xl ${s.bg}`}>
                  <s.icon className={`w-6 h-6 ${s.color}`} />
                </div>
                <div className={`flex items-center gap-1 text-[10px] font-black px-2 py-1 rounded-full uppercase tracking-wider ${
                  s.trend === "up" ? "text-soft-green bg-soft-green/10" : "text-red-400 bg-red-500/10"
                }`}>
                  {s.trend === "up" ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />}
                  {s.change}
                </div>
              </div>
              <motion.p
                key={`${s.label}-${tick}`}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="text-3xl font-black text-white mb-1"
              >
                {s.value}
              </motion.p>
              <p className="text-xs text-gray-500 font-bold uppercase tracking-widest">{s.label}</p>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Queue & Chart Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Volume Chart */}
          <Card hoverTilt={false} className="border-white/10 bg-black">
            <div className="flex justify-between items-center mb-8">
              <div>
                <h2 className="text-xl font-black text-white">Case Load Distribution</h2>
                <p className="text-xs text-gray-500 mt-1">Real-time volume analysis across selected period</p>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-white" />
                  <span className="text-[10px] text-gray-400 font-bold uppercase">Requests</span>
                </div>
              </div>
            </div>
            
            <div className="h-64 flex items-end gap-2 group pt-4">
              {chartData.map((val, i) => (
                <motion.div
                  key={`${activeFilter}-${i}`}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: `${(val / maxVal) * 100}%`, opacity: 1 }}
                  transition={{ duration: 0.6, delay: i * 0.02, type: "spring", stiffness: 100 }}
                  className="flex-1 relative group/bar cursor-pointer"
                >
                  <div className="absolute inset-0 bg-gradient-to-t from-white/80 to-white/30 rounded-t-lg group-hover/bar:from-white transition-all border-t border-white/20">
                    <div className="absolute -top-10 left-1/2 -translate-x-1/2 opacity-0 group-hover/bar:opacity-100 transition-all bg-black border border-white/20 px-3 py-1.5 rounded-lg text-xs font-bold text-white shadow-2xl z-20 whitespace-nowrap">
                      {val} <span className="text-gray-500 font-normal">cases</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </Card>

          {/* Live Queue */}
          <Card hoverTilt={false} className="border-white/5">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-xl font-black text-white flex items-center gap-3">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
                  Live Triage Queue
                </h2>
                <p className="text-xs text-gray-500 mt-1">Real-time intake stream from patient portal</p>
              </div>
              <button className="text-[10px] font-black uppercase tracking-widest text-electric-blue hover:text-white border border-electric-blue/30 px-4 py-2 rounded-full transition-all hover:bg-electric-blue/10">
                Full Records →
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-[10px] text-gray-500 uppercase tracking-[0.2em] border-b border-white/10">
                    <th className="pb-4 pr-4 font-black">Case ID</th>
                    <th className="pb-4 pr-4 font-black">Patient</th>
                    <th className="pb-4 pr-4 font-black hidden md:table-cell">Initial Issue</th>
                    <th className="pb-4 pr-4 font-black">Urgency</th>
                    <th className="pb-4 pr-4 font-black hidden sm:table-cell">Status</th>
                    <th className="pb-4 font-black text-right">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  <AnimatePresence mode="popLayout">
                    {data.recentRequests.map((c, i) => {
                      const uc = URGENCY_CONFIG[c.urgency] || URGENCY_CONFIG.medium;
                      return (
                        <motion.tr
                          key={c.id}
                          layout
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 10 }}
                          transition={{ delay: i * 0.05 }}
                          className="hover:bg-white/5 transition-colors cursor-pointer group/row"
                        >
                          <td className="py-4 pr-4 text-[11px] font-mono text-electric-blue/70">#{c.id.substring(0, 6).toUpperCase()}</td>
                          <td className="py-4 pr-4">
                            <p className="text-sm font-bold text-white group-hover/row:text-electric-blue transition-colors">{c.name}</p>
                          </td>
                          <td className="py-4 pr-4 text-xs text-gray-500 max-w-[220px] truncate hidden md:table-cell">{c.issue}</td>
                          <td className="py-4 pr-4">
                            <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-md border ${uc.text} ${uc.bg} ${uc.border}`}>
                              {c.urgency}
                            </span>
                          </td>
                          <td className="py-4 pr-4 hidden sm:table-cell">
                            <div className="flex items-center gap-2">
                              <div className={`w-1.5 h-1.5 rounded-full ${c.status === 'active' ? 'bg-soft-green shadow-[0_0_8px_#00ff9d]' : 'bg-gray-600'}`} />
                              <span className={`text-xs font-bold capitalize ${c.status === 'active' ? 'text-soft-green' : 'text-gray-500'}`}>
                                {c.status}
                              </span>
                            </div>
                          </td>
                          <td className="py-4 text-[11px] font-mono text-gray-500 text-right">
                            {format(new Date(c.created_at), "HH:mm")}
                          </td>
                        </motion.tr>
                      );
                    })}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* Sidebar Column */}
        <div className="space-y-6">
          {/* Urgency Distribution */}
          <Card hoverTilt={false} className="border-white/5 bg-gradient-to-b from-white/[0.03] to-transparent">
            <h2 className="text-lg font-black text-white mb-8 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-neon-purple" />
              Trend Analysis
            </h2>
            <div className="space-y-6">
              {[
                { label: "Critical", pct: 8, color: "bg-red-500", glow: "shadow-[0_0_15px_rgba(239,68,68,0.4)]" },
                { label: "High", pct: 18, color: "bg-orange-500", glow: "shadow-[0_0_15px_rgba(249,115,22,0.4)]" },
                { label: "Medium", pct: 41, color: "bg-electric-blue", glow: "shadow-[0_0_15px_rgba(0,240,255,0.4)]" },
                { label: "Low", pct: 33, color: "bg-gray-500", glow: "" },
              ].map((u) => (
                <div key={u.label}>
                  <div className="flex justify-between text-[11px] font-bold mb-2 uppercase tracking-widest">
                    <span className="text-gray-400">{u.label}</span>
                    <span className="text-white">{u.pct}%</span>
                  </div>
                  <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${u.pct}%` }}
                      transition={{ duration: 1.5, ease: "easeOut" }}
                      className={`h-full rounded-full ${u.color} ${u.glow}`}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-10 p-5 bg-black/40 border border-white/10 rounded-2xl relative overflow-hidden group">
              <div className="absolute inset-0 bg-soft-green/5 opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 rounded-lg bg-soft-green/10">
                  <Shield className="w-5 h-5 text-soft-green" />
                </div>
                <span className="text-sm font-black text-white uppercase tracking-tight">System Integrity</span>
              </div>
              <div className="text-[11px] font-bold text-gray-400 space-y-3 relative z-10">
                <div className="flex justify-between items-center">
                  <span>API Latency</span>
                  <span className="text-soft-green font-mono">42ms</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>DB Uptime</span>
                  <span className="text-soft-green font-mono">99.99%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Active Workers</span>
                  <span className="text-electric-blue font-mono">{data.activeVolunteers + 4}</span>
                </div>
              </div>
            </div>
          </Card>

          {/* Activity Logs */}
          <Card hoverTilt={false} className="border-white/5">
            <h2 className="text-lg font-black text-white mb-6 flex items-center gap-3">
              <History className="w-5 h-5 text-electric-blue" />
              Audit Log
            </h2>
            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
              <AnimatePresence mode="popLayout">
                {data.recentActivity.map((log, i) => (
                  <motion.div 
                    key={log.id} 
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="flex gap-4 p-3 rounded-xl border border-white/5 bg-white/[0.02] hover:bg-white/[0.05] transition-colors"
                  >
                    <div className="mt-1">
                      {log.action.includes('patient') ? (
                        <div className="w-2 h-2 rounded-full bg-electric-blue shadow-[0_0_8px_rgba(0,240,255,0.5)]" />
                      ) : (
                        <div className="w-2 h-2 rounded-full bg-neon-purple shadow-[0_0_8px_rgba(181,0,255,0.5)]" />
                      )}
                    </div>
                    <div>
                      <p className="text-[11px] font-bold text-white capitalize leading-tight">
                        {log.action.replace(/_/g, ' ')}
                      </p>
                      <p className="text-[10px] text-gray-500 mt-1 line-clamp-1">
                        {Object.entries(log.metadata).map(([k, v]) => `${k}: ${v}`).join(' · ')}
                      </p>
                      <p className="text-[9px] text-gray-600 mt-1 font-mono">
                        {format(new Date(log.created_at), "HH:mm:ss")}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
