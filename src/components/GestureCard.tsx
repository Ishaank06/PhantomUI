"use client";

import React from "react";
import { motion } from "framer-motion";

interface GestureCardProps {
  gestureName: string;
  gestureLabel: string;
  gestureIcon: string;
  currentAction: string;
  actionLabel: string;
  confidence?: number;
  allActions: { value: string; label: string }[];
  onActionChange: (gesture: string, action: string) => void;
  onTest?: (gesture: string) => void;
}

export function GestureCard({
  gestureName,
  gestureLabel,
  gestureIcon,
  currentAction,
  actionLabel,
  confidence,
  allActions,
  onActionChange,
  onTest,
}: GestureCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="group relative bg-[#0c0c10] border border-white/[0.04] rounded-2xl p-5 
                 hover:border-indigo-500/20 transition-all duration-300
                 hover:shadow-[0_0_30px_rgba(99,102,241,0.06)]"
    >
      {/* Gesture Icon + Name */}
      <div className="flex items-start gap-4 mb-4">
        <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-indigo-500/10 to-purple-500/10 
                        border border-indigo-500/10 flex items-center justify-center text-3xl
                        group-hover:from-indigo-500/15 group-hover:to-purple-500/15 transition-all">
          {gestureIcon}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-[13px] font-bold text-white uppercase tracking-wide truncate">
            {gestureLabel}
          </h3>
          <p className="text-[11px] text-gray-600 font-mono mt-0.5">
            {gestureName}
          </p>
        </div>
      </div>

      {/* Confidence Bar */}
      {confidence !== undefined && (
        <div className="mb-4">
          <div className="flex justify-between items-center mb-1.5">
            <span className="text-[10px] text-gray-600 uppercase tracking-wider font-semibold">
              Avg Confidence
            </span>
            <span className="text-[11px] text-indigo-400 font-bold font-mono">
              {Math.round(confidence * 100)}%
            </span>
          </div>
          <div className="h-1 bg-white/[0.03] rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${confidence * 100}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"
            />
          </div>
        </div>
      )}

      {/* Action Dropdown */}
      <div className="mb-3">
        <label className="block text-[10px] text-gray-600 uppercase tracking-wider font-semibold mb-1.5">
          Mapped Action
        </label>
        <select
          value={currentAction}
          onChange={(e) => onActionChange(gestureName, e.target.value)}
          className="w-full px-3 py-2.5 bg-black/40 border border-white/[0.06] rounded-lg 
                     text-[12px] text-gray-300 font-medium outline-none
                     focus:border-indigo-500/30 focus:ring-1 focus:ring-indigo-500/10
                     transition-all cursor-pointer appearance-none"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23636578' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
            backgroundRepeat: "no-repeat",
            backgroundPosition: "right 10px center",
          }}
        >
          {allActions.map((a) => (
            <option key={a.value} value={a.value}>
              {a.label}
            </option>
          ))}
        </select>
      </div>

      {/* Current Action Display */}
      <div className="text-[11px] text-cyan-400/80 font-semibold py-2 px-3 bg-cyan-400/[0.04] 
                      border border-cyan-400/[0.08] rounded-lg text-center">
        {actionLabel}
      </div>

      {/* Test Button */}
      {onTest && (
        <button
          onClick={() => onTest(gestureName)}
          className="mt-3 w-full py-2 text-[11px] font-bold uppercase tracking-wider
                     text-indigo-400/60 hover:text-indigo-300 bg-indigo-500/[0.04] 
                     hover:bg-indigo-500/[0.08] border border-indigo-500/[0.08]
                     hover:border-indigo-500/20 rounded-lg transition-all cursor-pointer"
        >
          Test Gesture →
        </button>
      )}
    </motion.div>
  );
}
