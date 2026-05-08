"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { BarChart3, TrendingUp, Clock, RefreshCw } from "lucide-react";
import { BarChart } from "@/components/BarChart";
import { ACTION_LABELS, GestureAction } from "@/lib/gestureActions";

// Demo data used when extension storage is unavailable
const DEMO_STATS: Record<string, number> = {
  SCROLL_UP: 142,
  SCROLL_DOWN: 198,
  CLICK: 87,
  GO_BACK: 34,
  GO_FORWARD: 21,
  ZOOM_IN: 15,
  ZOOM_OUT: 12,
  TAB_NEXT: 45,
  CURSOR_MOVE: 203,
};

export default function StatsPage() {
  const [stats, setStats] = useState<Record<string, number>>(DEMO_STATS);
  const [isLive, setIsLive] = useState(false);

  useEffect(() => {
    try {
      const storedStats = localStorage.getItem("phantom_gestureStats");
      if (storedStats) {
        setStats(JSON.parse(storedStats));
        setIsLive(true);
      }
    } catch (e) {
      console.error("Error loading stats from localStorage", e);
    }
  }, []);

  const refresh = () => {
    try {
      const storedStats = localStorage.getItem("phantom_gestureStats");
      if (storedStats) {
        setStats(JSON.parse(storedStats));
        setIsLive(true);
      }
    } catch (e) {
      console.error("Error refreshing stats", e);
    }
  };

  const totalActions = Object.values(stats).reduce((a, b) => a + b, 0);
  const topGesture =
    Object.entries(stats).sort((a, b) => b[1] - a[1])[0] ?? null;
  const uniqueGestures = Object.keys(stats).length;

  const chartData = Object.entries(stats)
    .sort((a, b) => b[1] - a[1])
    .map(([key, value], i) => ({
      label:
        ACTION_LABELS[key as GestureAction]?.replace(/[^\w\s↑↓←→]/g, "").trim() ??
        key,
      value,
      color: [
        "#6366f1",
        "#8b5cf6",
        "#a78bfa",
        "#22d3ee",
        "#06b6d4",
        "#22c55e",
        "#f59e0b",
        "#ef4444",
        "#ec4899",
      ][i % 9],
    }));

  return (
    <div className="max-w-[1200px]">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="mb-8"
      >
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <BarChart3 className="w-5 h-5 text-indigo-400" />
              <h1 className="page-title gradient-text">Statistics</h1>
            </div>
            <p className="page-subtitle">
              Track your gesture usage patterns and recognition accuracy.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span
              className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                isLive
                  ? "bg-green-500/10 text-green-400 border border-green-500/20"
                  : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
              }`}
            >
              {isLive ? "● Live Data" : "◌ Demo Data"}
            </span>
            <button
              onClick={refresh}
              className="p-2 rounded-lg bg-white/[0.02] border border-white/[0.04] 
                         hover:bg-white/[0.04] transition-all cursor-pointer"
            >
              <RefreshCw className="w-4 h-4 text-gray-500" />
            </button>
          </div>
        </div>
      </motion.div>

      {/* Summary Cards */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8"
      >
        <div className="glass-card p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-500/10 border border-indigo-500/10 flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-indigo-400" />
            </div>
            <p className="text-[10px] text-gray-600 uppercase tracking-wider font-semibold">
              Total Actions
            </p>
          </div>
          <p className="text-3xl font-black text-white font-mono">
            {totalActions.toLocaleString()}
          </p>
        </div>

        <div className="glass-card p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/10 flex items-center justify-center">
              <BarChart3 className="w-4 h-4 text-cyan-400" />
            </div>
            <p className="text-[10px] text-gray-600 uppercase tracking-wider font-semibold">
              Most Used
            </p>
          </div>
          <p className="text-lg font-bold text-cyan-300">
            {topGesture
              ? ACTION_LABELS[topGesture[0] as GestureAction] ??
                topGesture[0]
              : "—"}
          </p>
          <p className="text-[11px] text-gray-600 font-mono mt-1">
            {topGesture ? `${topGesture[1]} times` : ""}
          </p>
        </div>

        <div className="glass-card p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-xl bg-purple-500/10 border border-purple-500/10 flex items-center justify-center">
              <Clock className="w-4 h-4 text-purple-400" />
            </div>
            <p className="text-[10px] text-gray-600 uppercase tracking-wider font-semibold">
              Gestures Used
            </p>
          </div>
          <p className="text-3xl font-black text-white font-mono">
            {uniqueGestures}
          </p>
          <p className="text-[11px] text-gray-600 mt-1">
            unique gesture types
          </p>
        </div>
      </motion.div>

      {/* Chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="glass-panel p-6 mb-8"
      >
        <h2 className="text-[13px] font-bold text-white uppercase tracking-widest mb-6">
          Gesture Frequency
        </h2>
        <BarChart data={chartData} height={280} />
      </motion.div>

      {/* Detailed Breakdown */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
      >
        <h2 className="text-[13px] font-bold text-white uppercase tracking-widest mb-4">
          Detailed Breakdown
        </h2>
        <div className="space-y-2">
          {Object.entries(stats)
            .sort((a, b) => b[1] - a[1])
            .map(([action, count], i) => {
              const pct = totalActions > 0 ? (count / totalActions) * 100 : 0;
              return (
                <motion.div
                  key={action}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    duration: 0.3,
                    delay: 0.35 + i * 0.03,
                  }}
                  className="flex items-center gap-4 p-3 rounded-xl bg-white/[0.01] border border-white/[0.03] hover:bg-white/[0.02] transition-colors"
                >
                  <span className="text-[12px] font-semibold text-gray-300 w-40 truncate">
                    {ACTION_LABELS[action as GestureAction] ?? action}
                  </span>
                  <div className="flex-1 h-1.5 bg-white/[0.03] rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{
                        duration: 0.6,
                        delay: 0.4 + i * 0.03,
                      }}
                      className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"
                    />
                  </div>
                  <span className="text-[12px] font-bold text-indigo-400 font-mono w-16 text-right">
                    {count}
                  </span>
                  <span className="text-[10px] text-gray-600 font-mono w-12 text-right">
                    {pct.toFixed(1)}%
                  </span>
                </motion.div>
              );
            })}
        </div>
      </motion.div>
    </div>
  );
}
