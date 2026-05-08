"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";
import { HandTracker, GestureDetection } from "@/components/HandTracker";
import { GESTURE_MAP, GestureAction } from "@/lib/gestureActions";
import { motion, AnimatePresence } from "framer-motion";
import { Video, VideoOff, Maximize2, Minimize2, X } from "lucide-react";

interface GestureContextType {
  activeGesture: string | null;
  activeAction: GestureAction | "NONE";
  confidence: number;
  isTracking: boolean;
  toggleTracking: () => void;
}

const GestureContext = createContext<GestureContextType>({
  activeGesture: null,
  activeAction: "NONE",
  confidence: 0,
  isTracking: false,
  toggleTracking: () => {},
});

export const useGestures = () => useContext(GestureContext);

export function GestureProvider({ children }: { children: ReactNode }) {
  const [isTracking, setIsTracking] = useState(false);
  const [activeGesture, setActiveGesture] = useState<string | null>(null);
  const [activeAction, setActiveAction] = useState<GestureAction | "NONE">("NONE");
  const [confidence, setConfidence] = useState(0);
  const [isMinimized, setIsMinimized] = useState(true);
  const [gestureMap, setGestureMap] = useState<Record<string, string>>(GESTURE_MAP);

  // Load configuration from local storage
  useEffect(() => {
    try {
      const isV3Migrated = localStorage.getItem("phantom_v3_2_migrated");
      if (!isV3Migrated) {
        // First time on V3.2 Gesture OS: apply new media-focused defaults
        localStorage.setItem("phantom_gestureMap", JSON.stringify(GESTURE_MAP));
        localStorage.setItem("phantom_v3_2_migrated", "true");
        setGestureMap(GESTURE_MAP);
      } else {
        const storedMap = localStorage.getItem("phantom_gestureMap");
        if (storedMap) setGestureMap(JSON.parse(storedMap));
      }
      
      const storedTracking = localStorage.getItem("phantom_trackingState");
      if (storedTracking === "true") setIsTracking(true);
    } catch (e) {
      console.error(e);
    }

    // Add event listener for changes from other tabs/pages
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "phantom_gestureMap" && e.newValue) {
        setGestureMap(JSON.parse(e.newValue));
      }
    };
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const toggleTracking = useCallback(() => {
    setIsTracking((prev) => {
      const newState = !prev;
      localStorage.setItem("phantom_trackingState", String(newState));
      return newState;
    });
  }, []);

  const handleGesture = useCallback(
    (detection: GestureDetection) => {
      setActiveGesture(detection.gestureName);
      setConfidence(detection.confidence);

      let newAction: GestureAction | "NONE" = "NONE";
      if (detection.gestureName) {
        newAction = (gestureMap[detection.gestureName] as GestureAction) ?? "NONE";
        
        // Update stats
        if (newAction !== "NONE" && detection.gestureName !== activeGesture) {
           try {
              const currentStats = JSON.parse(localStorage.getItem("phantom_gestureStats") || "{}");
              currentStats[newAction] = (currentStats[newAction] || 0) + 1;
              localStorage.setItem("phantom_gestureStats", JSON.stringify(currentStats));
           } catch(e) {}
        }
      }
      setActiveAction(newAction);
    },
    [gestureMap, activeGesture]
  );

  return (
    <GestureContext.Provider
      value={{
        activeGesture,
        activeAction,
        confidence,
        isTracking,
        toggleTracking,
      }}
    >
      {children}

      {/* Floating PIP Camera overlay */}
      <AnimatePresence>
        {isTracking && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className={`fixed z-[9999] bottom-6 right-6 transition-all duration-300 ease-in-out ${
              isMinimized ? "w-16 h-16 rounded-full overflow-hidden" : "w-72 rounded-2xl"
            } bg-black/80 backdrop-blur-xl border border-white/10 shadow-2xl flex flex-col`}
          >
            {isMinimized ? (
               <button 
                  onClick={() => setIsMinimized(false)}
                  className="w-full h-full flex items-center justify-center hover:bg-white/10 transition-colors"
                  title="Expand Camera"
               >
                 <Video className="w-6 h-6 text-indigo-400" />
               </button>
            ) : (
              <>
                <div className="flex items-center justify-between p-2 px-3 border-b border-white/10 bg-white/5">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    <span className="text-[10px] font-bold tracking-widest uppercase text-white/70">
                      Phantom
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => setIsMinimized(true)} className="p-1 hover:bg-white/10 rounded">
                      <Minimize2 className="w-3 h-3 text-white/70" />
                    </button>
                    <button onClick={toggleTracking} className="p-1 hover:bg-red-500/20 rounded group">
                      <X className="w-3 h-3 text-white/70 group-hover:text-red-400" />
                    </button>
                  </div>
                </div>
                
                <div className="p-2 relative bg-black/50">
                  <HandTracker
                    isActive={isTracking}
                    onGesture={handleGesture}
                    compact={true}
                  />
                </div>

                <div className="p-2 px-3 border-t border-white/10 bg-white/5">
                  <div className="flex justify-between items-center">
                     <span className="text-xs font-semibold text-indigo-300">
                       {activeGesture?.replace(/_/g, " ") || "Waiting..."}
                     </span>
                     <span className="text-[10px] font-mono text-white/50">
                       {Math.round(confidence * 100)}%
                     </span>
                  </div>
                  <div className="mt-1 text-[10px] text-cyan-400 font-bold tracking-wider uppercase">
                     {activeAction !== "NONE" ? activeAction : "—"}
                  </div>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </GestureContext.Provider>
  );
}
