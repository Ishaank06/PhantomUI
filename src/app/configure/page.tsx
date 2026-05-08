"use client";

import React, { useState, useCallback, useEffect } from "react";
import { motion } from "framer-motion";
import { Save, RotateCcw, Settings } from "lucide-react";
import { GestureCard } from "@/components/GestureCard";
import {
  GESTURE_MAP,
  GESTURE_LABELS,
  ALL_ACTIONS,
  ACTION_LABELS,
  GestureAction,
} from "@/lib/gestureActions";

export default function ConfigurePage() {
  const [gestureMap, setGestureMap] = useState<Record<string, string>>({
    ...GESTURE_MAP,
  });
  const [smartMedia, setSmartMedia] = useState(true);
  const [saved, setSaved] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  const GESTURE_ICONS: Record<string, string> = {
    Thumb_Up: "👍",
    Thumb_Down: "👎",
    Closed_Fist: "✊",
    Open_Palm: "🖐",
    Victory: "✌️",
    ILoveYou: "🤟",
    SCROLL_MODE: "☝️",
    CURSOR_POINT: "👆",
    FOUR_FINGERS: "🖖",
    PINCH_OPEN: "🤏",
    FIST: "👊",
  };

  useEffect(() => {
    try {
      const storedMap = localStorage.getItem("phantom_gestureMap");
      const storedSmartMedia = localStorage.getItem("phantom_smartMedia");
      if (storedMap) setGestureMap(JSON.parse(storedMap));
      if (storedSmartMedia !== null) setSmartMedia(JSON.parse(storedSmartMedia));
    } catch (e) {
      console.error("Error loading settings from localStorage", e);
    }
  }, []);

  const handleActionChange = useCallback(
    (gesture: string, action: string) => {
      setGestureMap((prev) => ({ ...prev, [gesture]: action }));
      setHasChanges(true);
      setSaved(false);
    },
    []
  );

  const handleSave = useCallback(() => {
    try {
      localStorage.setItem("phantom_gestureMap", JSON.stringify(gestureMap));
      localStorage.setItem("phantom_smartMedia", JSON.stringify(smartMedia));
    } catch (e) {
      console.error("Error saving settings to localStorage", e);
    }
    setSaved(true);
    setHasChanges(false);
    setTimeout(() => setSaved(false), 3000);
  }, [gestureMap, smartMedia]);

  const handleReset = useCallback(() => {
    setGestureMap({ ...GESTURE_MAP });
    setSmartMedia(true);
    setHasChanges(true);
    setSaved(false);
  }, []);

  const actionOptions = ALL_ACTIONS.map((a) => ({
    value: a,
    label: ACTION_LABELS[a],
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
        <div className="flex items-center gap-3 mb-3">
          <Settings className="w-5 h-5 text-indigo-400" />
          <h1 className="page-title gradient-text">Configure</h1>
        </div>
        <p className="page-subtitle">
          Map each gesture to a browser action. Changes sync across all
          your devices.
        </p>
      </motion.div>

      {/* Smart Media Controls Toggle */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.05 }}
        className="mb-6 flex items-center gap-3 p-4 glass-card cursor-pointer w-fit"
        onClick={() => {
          setSmartMedia(!smartMedia);
          setHasChanges(true);
          setSaved(false);
        }}
      >
        <div className={`w-10 h-6 rounded-full relative transition-colors ${smartMedia ? 'bg-indigo-500' : 'bg-white/[0.1]'}`}>
          <div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${smartMedia ? 'translate-x-4' : ''}`} />
        </div>
        <div>
          <p className="text-[13px] font-bold text-white">Smart Media Controls</p>
          <p className="text-[11px] text-gray-500">Automatically use Two Fingers to pause and Fist to mute in built-in media apps.</p>
        </div>
      </motion.div>

      {/* Action Buttons */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="flex items-center gap-3 mb-8"
      >
        <button
          onClick={handleSave}
          disabled={!hasChanges}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-[12px] font-bold uppercase tracking-wider transition-all cursor-pointer
            ${
              hasChanges
                ? "bg-indigo-500/15 text-indigo-300 border border-indigo-500/25 hover:bg-indigo-500/20"
                : "bg-white/[0.02] text-gray-600 border border-white/[0.04] cursor-not-allowed"
            }`}
        >
          <Save className="w-3.5 h-3.5" />
          Save Changes
        </button>
        <button
          onClick={handleReset}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-[12px] font-bold uppercase tracking-wider
                     bg-white/[0.02] text-gray-500 border border-white/[0.04] hover:text-gray-300 hover:bg-white/[0.04] transition-all cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Defaults
        </button>
        {saved && (
          <motion.span
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-[12px] text-green-400 font-semibold"
          >
            ✓ Saved
          </motion.span>
        )}
      </motion.div>

      {/* Gesture Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Object.entries(gestureMap).map(([gesture, action], i) => (
          <motion.div
            key={gesture}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.12 + i * 0.04 }}
          >
            <GestureCard
              gestureName={gesture}
              gestureLabel={
                GESTURE_LABELS[gesture]?.replace(/[^\w\s-]/g, "").trim() ??
                gesture
              }
              gestureIcon={GESTURE_ICONS[gesture] ?? "🤚"}
              currentAction={action}
              actionLabel={
                ACTION_LABELS[action as GestureAction] ?? action
              }
              allActions={actionOptions}
              onActionChange={handleActionChange}
            />
          </motion.div>
        ))}
      </div>
    </div>
  );
}
