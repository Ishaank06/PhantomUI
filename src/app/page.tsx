"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Hand,
  Camera,
  Play,
  FileText,
  Zap,
  MonitorSmartphone,
  Eye,
  Video,
} from "lucide-react";
import { useGestures } from "@/components/GestureProvider";

const SETUP_STEPS = [
  {
    icon: Camera,
    title: "Allow Camera",
    desc: "Grant camera permissions when prompted by the browser.",
    detail: "Phantom UI needs your webcam to detect hand gestures in real-time.",
  },
  {
    icon: Hand,
    title: "Test Gestures",
    desc: "Use the floating camera preview to verify detection is working.",
    detail: "Hold each gesture steady for ~0.5s to confirm recognition.",
  },
  {
    icon: Play,
    title: "Open Built-in Apps",
    desc: "Navigate to YouTube, Local Video, or Text Viewer.",
    detail: "Use your gestures to natively control these apps without leaving the tab.",
  },
  {
    icon: Zap,
    title: "Customize Actions",
    desc: "Use the Configure page to customize your gesture mappings.",
    detail: "Your preferences are saved locally and apply instantly across all apps.",
  },
];

const FEATURES = [
  {
    icon: MonitorSmartphone,
    title: "All-in-One Gesture OS",
    desc: "No extensions required. Built-in apps allow you to view media and text natively using hand controls.",
    color: "#6366f1",
  },
  {
    icon: Eye,
    title: "Kalman Smoothing",
    desc: "Landmark positions are filtered through Kalman filters for silky-smooth tracking.",
    color: "#8b5cf6",
  },
  {
    icon: Video,
    title: "Global Camera",
    desc: "The camera runs persistently in the background, ensuring no interruptions when navigating between apps.",
    color: "#22d3ee",
  },
];

export default function LandingPage() {
  const { toggleTracking, isTracking } = useGestures();

  return (
    <div className="max-w-[1200px]">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="mb-12"
      >
        <div className="flex items-center gap-3 mb-3">
          <div className="px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/15 text-[10px] font-bold text-indigo-400 uppercase tracking-widest">
            v3.0 Standalone OS
          </div>
        </div>
        <h1 className="page-title gradient-text text-4xl mb-2">
          Phantom UI
        </h1>
        <p className="page-subtitle text-base max-w-xl mb-6">
          The mid-air interface built right into your browser. Control YouTube, local videos, and text documents natively using hand gestures.
        </p>
        
        <button
          onClick={toggleTracking}
          className={`px-6 py-3 rounded-xl text-[13px] font-bold uppercase tracking-wider transition-all cursor-pointer shadow-xl ${
            isTracking
              ? "bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/15"
              : "bg-indigo-600 text-white border border-indigo-500 hover:bg-indigo-500 hover:shadow-indigo-500/20"
          }`}
        >
          {isTracking ? "Stop Camera Tracking" : "Start Camera Tracking"}
        </button>
      </motion.div>

      {/* Setup Steps */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-12"
      >
        {SETUP_STEPS.map((step, i) => {
          const Icon = step.icon;
          return (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.15 + i * 0.08 }}
              className="glass-card p-5 group cursor-default"
            >
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-indigo-500/8 border border-indigo-500/10 flex items-center justify-center group-hover:bg-indigo-500/12 transition-colors">
                  <span className="text-[13px] font-black text-indigo-400/60">
                    {i + 1}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <Icon className="w-4 h-4 text-indigo-400/70" />
                    <h3 className="text-[13px] font-bold text-white uppercase tracking-wide">
                      {step.title}
                    </h3>
                  </div>
                  <p className="text-[12px] text-gray-400 leading-relaxed">
                    {step.desc}
                  </p>
                  <p className="text-[11px] text-gray-600 mt-2 leading-relaxed">
                    {step.detail}
                  </p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Features Grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.4 }}
      >
        <h2 className="text-[14px] font-bold text-white uppercase tracking-widest mb-5">
          Architecture
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {FEATURES.map((feat, i) => {
            const Icon = feat.icon;
            return (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.45 + i * 0.06 }}
                className="glass-card p-5 group"
              >
                <div className="flex items-start gap-4">
                  <div
                    className="flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{
                      background: `${feat.color}10`,
                      border: `1px solid ${feat.color}20`,
                    }}
                  >
                    <Icon
                      className="w-5 h-5"
                      style={{ color: feat.color }}
                    />
                  </div>
                  <div>
                    <h3 className="text-[13px] font-bold text-white mb-1">
                      {feat.title}
                    </h3>
                    <p className="text-[12px] text-gray-500 leading-relaxed">
                      {feat.desc}
                    </p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}
