"use client";

import React, { useState, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Target, CheckCircle, XCircle, RotateCcw } from "lucide-react";
import { HandTracker, GestureDetection } from "@/components/HandTracker";
import { GESTURE_LABELS } from "@/lib/gestureActions";

const CALIBRATION_GESTURES = [
  { id: "Thumb_Up", icon: "👍", name: "Thumbs Up" },
  { id: "Thumb_Down", icon: "👎", name: "Thumbs Down" },
  { id: "Closed_Fist", icon: "✊", name: "Closed Fist" },
  { id: "Open_Palm", icon: "🖐", name: "Open Palm" },
  { id: "Victory", icon: "✌️", name: "Peace Sign" },
  { id: "ILoveYou", icon: "🤟", name: "I Love You" },
  { id: "CURSOR_POINT", icon: "👆", name: "Pointing" },
  { id: "SCROLL_MODE", icon: "☝️", name: "Two Fingers" },
];

interface CalibrationResult {
  detected: boolean;
  confidence: number;
  attempts: number;
}

export default function CalibratePage() {
  const [cameraActive, setCameraActive] = useState(false);
  const [activeGesture, setActiveGesture] = useState<string | null>(null);
  const [results, setResults] = useState<
    Record<string, CalibrationResult>
  >({});
  const [currentConfidence, setCurrentConfidence] = useState(0);
  const [currentGesture, setCurrentGesture] = useState<string>("None");
  const [holdProgress, setHoldProgress] = useState(0);

  const holdCountRef = useRef(0);
  const holdThreshold = 12; // ~0.5s at 24fps

  const handleGesture = useCallback(
    (detection: GestureDetection) => {
      setCurrentGesture(detection.gestureName ?? "None");
      setCurrentConfidence(detection.confidence);

      if (!activeGesture) return;

      // Check if the detected gesture matches what we're calibrating
      const detected = detection.gestureName;
      const matches =
        detected === activeGesture ||
        // Map MediaPipe names to custom names
        (activeGesture === "CURSOR_POINT" && detected === "Pointing_Up") ||
        (activeGesture === "SCROLL_MODE" && detected === "Victory");

      if (matches && detection.confidence > 0.5) {
        holdCountRef.current++;
        setHoldProgress(
          Math.min(1, holdCountRef.current / holdThreshold)
        );

        if (holdCountRef.current >= holdThreshold) {
          // Successfully detected!
          setResults((prev) => ({
            ...prev,
            [activeGesture]: {
              detected: true,
              confidence: detection.confidence,
              attempts: (prev[activeGesture]?.attempts ?? 0) + 1,
            },
          }));
          setActiveGesture(null);
          holdCountRef.current = 0;
          setHoldProgress(0);
        }
      } else {
        holdCountRef.current = Math.max(0, holdCountRef.current - 2);
        setHoldProgress(
          Math.min(1, holdCountRef.current / holdThreshold)
        );
      }
    },
    [activeGesture]
  );

  const startCalibration = (gestureId: string) => {
    setActiveGesture(gestureId);
    holdCountRef.current = 0;
    setHoldProgress(0);
  };

  const resetResults = () => {
    setResults({});
    setActiveGesture(null);
    holdCountRef.current = 0;
    setHoldProgress(0);
  };

  const completedCount = Object.values(results).filter(
    (r) => r.detected
  ).length;

  return (
    <div className="max-w-[1200px]">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="mb-8"
      >
        <div className="flex items-center gap-3 mb-3">
          <Target className="w-5 h-5 text-indigo-400" />
          <h1 className="page-title gradient-text">Calibrate</h1>
        </div>
        <p className="page-subtitle">
          Verify each gesture is detected correctly with your setup.
          Hold each gesture steady until the ring fills.
        </p>
      </motion.div>

      {/* Camera + Controls */}
      <div className="flex gap-6 mb-8 flex-col lg:flex-row">
        {/* Camera Panel */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="glass-panel p-6 flex-1"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[13px] font-bold text-white uppercase tracking-widest">
              Camera Feed
            </h2>
            <button
              onClick={() => setCameraActive(!cameraActive)}
              className={`px-4 py-2 rounded-lg text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                cameraActive
                  ? "bg-red-500/10 text-red-400 border border-red-500/20"
                  : "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20"
              }`}
            >
              {cameraActive ? "Stop" : "Start Camera"}
            </button>
          </div>

          {cameraActive ? (
            <HandTracker
              onGesture={handleGesture}
              isActive={true}
              showSkeleton={true}
              showLightingWarning={true}
            />
          ) : (
            <div className="h-48 rounded-xl bg-black/20 border border-white/[0.03] flex items-center justify-center">
              <p className="text-[12px] text-gray-600">
                Start the camera to begin calibration
              </p>
            </div>
          )}

          {/* Active Calibration Target */}
          <AnimatePresence>
            {activeGesture && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mt-4 p-4 rounded-xl bg-indigo-500/[0.06] border border-indigo-500/15"
              >
                <div className="flex items-center gap-4">
                  {/* Progress Ring */}
                  <div className="relative w-14 h-14 flex-shrink-0">
                    <svg className="w-full h-full -rotate-90">
                      <circle
                        cx="28"
                        cy="28"
                        r="24"
                        fill="none"
                        stroke="rgba(99,102,241,0.1)"
                        strokeWidth="3"
                      />
                      <circle
                        cx="28"
                        cy="28"
                        r="24"
                        fill="none"
                        stroke="#6366f1"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeDasharray={`${holdProgress * 150.8} 150.8`}
                        className="transition-all duration-100"
                      />
                    </svg>
                    <span className="absolute inset-0 flex items-center justify-center text-xl">
                      {
                        CALIBRATION_GESTURES.find(
                          (g) => g.id === activeGesture
                        )?.icon
                      }
                    </span>
                  </div>
                  <div>
                    <p className="text-[13px] font-bold text-indigo-300">
                      Hold:{" "}
                      {
                        CALIBRATION_GESTURES.find(
                          (g) => g.id === activeGesture
                        )?.name
                      }
                    </p>
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      Keep the gesture steady until the ring completes
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Current Detection */}
          {cameraActive && (
            <div className="mt-4 flex gap-4">
              <div className="flex-1 p-3 rounded-lg bg-black/20 border border-white/[0.03]">
                <p className="text-[9px] text-gray-600 uppercase tracking-wider mb-1">
                  Detected
                </p>
                <p className="text-[14px] font-bold text-indigo-300">
                  {currentGesture}
                </p>
              </div>
              <div className="flex-1 p-3 rounded-lg bg-black/20 border border-white/[0.03]">
                <p className="text-[9px] text-gray-600 uppercase tracking-wider mb-1">
                  Confidence
                </p>
                <p className="text-[14px] font-bold text-cyan-400 font-mono">
                  {Math.round(currentConfidence * 100)}%
                </p>
              </div>
            </div>
          )}
        </motion.div>

        {/* Gesture List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="w-full lg:w-[340px] space-y-3"
        >
          <div className="flex items-center justify-between mb-2">
            <p className="text-[11px] text-gray-500 font-bold uppercase tracking-wider">
              {completedCount}/{CALIBRATION_GESTURES.length} Verified
            </p>
            <button
              onClick={resetResults}
              className="flex items-center gap-1.5 text-[10px] text-gray-600 hover:text-gray-400 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Reset
            </button>
          </div>

          {CALIBRATION_GESTURES.map((gesture, i) => {
            const result = results[gesture.id];
            const isCalibrating = activeGesture === gesture.id;

            return (
              <motion.button
                key={gesture.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{
                  duration: 0.3,
                  delay: 0.25 + i * 0.04,
                }}
                onClick={() =>
                  cameraActive && startCalibration(gesture.id)
                }
                disabled={!cameraActive}
                className={`w-full flex items-center gap-3 p-3.5 rounded-xl text-left transition-all cursor-pointer
                  ${
                    isCalibrating
                      ? "bg-indigo-500/10 border border-indigo-500/25"
                      : result?.detected
                        ? "bg-green-500/[0.04] border border-green-500/15"
                        : "bg-white/[0.02] border border-white/[0.04] hover:bg-white/[0.03]"
                  }
                  ${!cameraActive ? "opacity-50 cursor-not-allowed" : ""}
                `}
              >
                <span className="text-2xl">{gesture.icon}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-[12px] font-bold text-white truncate">
                    {gesture.name}
                  </p>
                  {result?.detected && (
                    <p className="text-[10px] text-green-400/70 font-mono">
                      {Math.round(result.confidence * 100)}%
                      confidence
                    </p>
                  )}
                </div>
                {result?.detected ? (
                  <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
                ) : isCalibrating ? (
                  <div className="w-5 h-5 rounded-full border-2 border-indigo-400 border-t-transparent animate-spin flex-shrink-0" />
                ) : (
                  <XCircle className="w-5 h-5 text-gray-700 flex-shrink-0" />
                )}
              </motion.button>
            );
          })}
        </motion.div>
      </div>
    </div>
  );
}
