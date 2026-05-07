"use client";

import React, { useState, useRef, useEffect } from "react";
import { HandTracker } from "@/components/HandTracker";
import { Gesture } from "@/lib/gestureEngine";
import { 
  Activity, Cpu, Fingerprint, Network, ShieldAlert, 
  Terminal, Zap, Hand, Target, Crosshair, ThumbsUp, ThumbsDown, Orbit, Database, Lock
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const SYSTEM_CORES = [
  { id: 1, name: "Mainframe Nexus", status: "Critical", icon: Database, color: "#ff0055" },
  { id: 2, name: "Quantum Node Alpha", status: "Stable", icon: Orbit, color: "#00e5ff" },
  { id: 3, name: "Orbital Defense", status: "Offline", icon: ShieldAlert, color: "#f5a623" },
  { id: 4, name: "Neural Link", status: "Syncing", icon: Cpu, color: "#9d00ff" },
  { id: 5, name: "Vault Access", status: "Locked", icon: Lock, color: "#ffffff" },
];

export default function Home() {
  const [isActive, setIsActive] = useState(false);
  const [currentGesture, setCurrentGesture] = useState<Gesture>("None");
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });
  const [ripple, setRipple] = useState<{x: number, y: number, id: number} | null>(null);
  
  // Dashboard state
  const [activeIndex, setActiveIndex] = useState(0);
  const [notification, setNotification] = useState<{text: string, type: 'success' | 'error'} | null>(null);
  
  // Cooldown to prevent spamming gestures
  const lastActionTime = useRef(0);

  const handleGesture = (gesture: Gesture, landmarks: any[]) => {
    setCurrentGesture(gesture);

    if (!isActive && gesture === "V-Sign") {
      setIsActive(true);
    }
    
    if (isActive && gesture === "Fist") {
      setIsActive(false);
    }

    if (isActive && landmarks.length > 0) {
      const indexTip = landmarks[8];
      const mappedX = (1 - indexTip.x) * window.innerWidth;
      const mappedY = indexTip.y * window.innerHeight;
      
      setCursorPos({ x: mappedX, y: mappedY });

      // Trigger ripples on pinch
      if (gesture === "Pinch") {
        setRipple({ x: mappedX, y: mappedY, id: Date.now() });
      }

      // Action triggers with cooldown
      const now = Date.now();
      if (now - lastActionTime.current > 1500) { // 1.5s cooldown
        if (gesture === "ThumbsUp") {
          setNotification({ text: `APPROVED: ${SYSTEM_CORES[activeIndex].name}`, type: 'success' });
          lastActionTime.current = now;
        } 
        else if (gesture === "ThumbsDown") {
          setNotification({ text: `DENIED: ${SYSTEM_CORES[activeIndex].name}`, type: 'error' });
          lastActionTime.current = now;
        }
      }

      // Scrolling logic using Pinch/L-Shape/Pointing Left or Right
      if (now - lastActionTime.current > 800) { // 0.8s cooldown for scrolling
        if (gesture === "L-Shape" || gesture === "Pinch" || gesture === "Pointing") {
           // If hand is on the far left or far right
           if (indexTip.x > 0.7) { // Mirrored, so x > 0.7 means hand is on the left
             setActiveIndex((prev) => Math.max(0, prev - 1));
             lastActionTime.current = now;
           } else if (indexTip.x < 0.3) { // Hand on the right
             setActiveIndex((prev) => Math.min(SYSTEM_CORES.length - 1, prev + 1));
             lastActionTime.current = now;
           }
        }
      }
    }
  };

  // Auto-clear notifications
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  return (
    <main className="min-h-screen bg-obsidian text-gray-300 relative overflow-hidden font-sans selection:bg-neon-blue selection:text-obsidian">
      <div className="absolute inset-0 z-0 bg-grid opacity-30" />
      <div 
        className="ambient-glow" 
        style={{ left: cursorPos.x - 300, top: cursorPos.y - 300, opacity: isActive ? 1 : 0 }} 
      />

      <motion.header 
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="relative z-20 flex justify-between items-center p-6 mx-6 mt-4 glass-panel"
      >
        <div className="flex items-center gap-4">
          <div className="relative">
            <Fingerprint className="text-neon-blue w-10 h-10" />
            <div className="absolute inset-0 border-2 border-neon-blue rounded-full animate-ping opacity-20" />
          </div>
          <div>
            <h1 className="text-3xl font-black text-white tracking-[0.2em] uppercase drop-shadow-[0_0_15px_rgba(0,229,255,0.5)]">Phantom</h1>
            <p className="text-[10px] text-neon-blue font-mono tracking-widest uppercase">Mid-Air Dev Interface v2.0</p>
          </div>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="flex flex-col items-end">
            <span className="text-[10px] font-mono text-gray-500 uppercase">System Core</span>
            <span className={`text-sm font-bold font-mono ${isActive ? 'text-neon-blue neon-text' : 'text-gray-600'}`}>
              {isActive ? 'ENGAGED' : 'STANDBY'}
            </span>
          </div>
          <div className={`w-16 h-8 rounded-full border-2 p-1 flex items-center transition-all duration-500 ${isActive ? 'border-neon-blue shadow-[0_0_15px_rgba(0,229,255,0.4)]' : 'border-gray-700'}`}>
            <motion.div 
              layout
              className={`w-5 h-5 rounded-full ${isActive ? 'bg-neon-blue shadow-[0_0_10px_#00e5ff]' : 'bg-gray-700'}`}
              animate={{ x: isActive ? 32 : 0 }}
              transition={{ type: "spring", stiffness: 700, damping: 30 }}
            />
          </div>
        </div>
      </motion.header>

      <div className="relative z-10 p-6 flex h-[calc(100vh-100px)] gap-6 max-w-[1800px] mx-auto">
        <motion.aside 
          initial={{ x: -50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="w-96 flex flex-col gap-6"
        >
          <div className="glass-panel p-5 flex flex-col gap-4 relative overflow-hidden group">
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Network className="w-4 h-4 text-neon-blue" />
                <h2 className="text-xs font-bold text-white uppercase tracking-widest">Vision Sensor</h2>
              </div>
            </div>
            
            <div className="relative rounded-xl overflow-hidden border border-white/10 shadow-2xl">
              <HandTracker onGesture={handleGesture} isActive={isActive} />
              <div className="absolute inset-0 bg-[linear-gradient(rgba(0,229,255,0.05)_50%,transparent_50%)] bg-[length:100%_4px] pointer-events-none opacity-20" />
            </div>
          </div>

          <div className="glass-panel flex-1 p-5 flex flex-col gap-4">
            <div className="flex items-center gap-2 border-b border-white/10 pb-3">
              <Cpu className="w-4 h-4 text-neon-purple" />
              <h3 className="text-xs font-bold text-white uppercase tracking-widest">Live Telemetry</h3>
            </div>

            <div className="bg-black/40 rounded-lg p-4 border border-white/5 relative overflow-hidden">
               <div className="flex justify-between items-center mb-2">
                 <span className="text-xs text-gray-400 font-mono">Vector State</span>
                 <motion.span 
                   key={currentGesture}
                   initial={{ scale: 1.5, opacity: 0 }}
                   animate={{ scale: 1, opacity: 1 }}
                   className={`text-lg font-black tracking-wider uppercase ${currentGesture !== 'None' ? 'text-neon-blue neon-text' : 'text-gray-600'}`}
                 >
                   {currentGesture}
                 </motion.span>
               </div>
            </div>

            <div className="space-y-3 mt-auto">
              <h4 className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Command Map</h4>
              <div className="grid grid-cols-2 gap-2 text-center text-xs font-bold uppercase">
                <div className="bg-white/5 p-2 rounded-md border border-white/10">✌️ Wake Up</div>
                <div className="bg-white/5 p-2 rounded-md border border-white/10">✊ Sleep</div>
                <div className="bg-white/5 p-2 rounded-md border border-white/10 text-neon-green">👍 Approve</div>
                <div className="bg-white/5 p-2 rounded-md border border-white/10 text-neon-red">👎 Deny</div>
                <div className="bg-white/5 p-2 rounded-md border border-white/10 col-span-2 text-neon-blue">👈 Point Left / Right 👉</div>
              </div>
            </div>
          </div>
        </motion.aside>

        <motion.section 
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="flex-1 glass-panel flex flex-col relative sci-fi-border overflow-hidden justify-center items-center"
        >
          {/* Notification Popup */}
          <AnimatePresence>
            {notification && (
              <motion.div 
                initial={{ opacity: 0, y: -50, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -20, scale: 0.9 }}
                className={`absolute top-10 z-50 px-8 py-4 rounded-xl border-2 backdrop-blur-3xl font-black tracking-widest uppercase text-xl shadow-[0_0_50px_rgba(0,0,0,0.8)] ${
                  notification.type === 'success' 
                    ? 'border-neon-green text-neon-green bg-green-900/40 shadow-[0_0_30px_rgba(0,255,102,0.4)]' 
                    : 'border-neon-red text-neon-red bg-red-900/40 shadow-[0_0_30px_rgba(255,0,85,0.4)]'
                }`}
              >
                {notification.text}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Core Carousel */}
          <div className="w-full h-full relative flex items-center justify-center">
            {SYSTEM_CORES.map((core, index) => {
              const isActiveNode = index === activeIndex;
              const Icon = core.icon;
              
              // Carousel math
              const offset = index - activeIndex;
              const xPos = offset * 350;
              const scale = isActiveNode ? 1.2 : 0.7;
              const opacity = isActiveNode ? 1 : 0.3;
              const zIndex = isActiveNode ? 10 : 0;

              return (
                <motion.div
                  key={core.id}
                  className="absolute bg-[#0a0a0a] border-2 rounded-2xl p-8 flex flex-col items-center justify-center gap-6 shadow-2xl"
                  style={{
                    borderColor: isActiveNode ? core.color : '#333',
                    boxShadow: isActiveNode ? `0 0 50px ${core.color}40, inset 0 0 20px ${core.color}20` : 'none',
                  }}
                  animate={{
                    x: xPos,
                    scale: scale,
                    opacity: opacity,
                    z: zIndex
                  }}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                >
                  <motion.div 
                    animate={{ rotate: isActiveNode ? 360 : 0 }}
                    transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                  >
                    <Icon size={100} color={isActiveNode ? core.color : '#555'} strokeWidth={1} />
                  </motion.div>
                  
                  <div className="text-center">
                    <h2 className="text-2xl font-black text-white tracking-widest uppercase">{core.name}</h2>
                    <p className="text-sm font-mono mt-2" style={{ color: core.color }}>
                      STATUS: {core.status}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Helper Text */}
          <div className="absolute bottom-10 flex gap-12 font-mono text-xs font-bold text-gray-500 uppercase tracking-widest">
            <span className="flex items-center gap-2"><ThumbsUp className="w-4 h-4 text-neon-green" /> Approve Node</span>
            <span className="flex items-center gap-2"><Crosshair className="w-4 h-4 text-neon-blue" /> Point Left/Right to Navigate</span>
            <span className="flex items-center gap-2"><ThumbsDown className="w-4 h-4 text-neon-red" /> Reject Node</span>
          </div>
        </motion.section>
      </div>

      {/* Floating Cursor */}
      <AnimatePresence>
        {isActive && (
          <motion.div
            className="fixed top-0 left-0 pointer-events-none z-50 mix-blend-screen"
            animate={{
              x: cursorPos.x - 24,
              y: cursorPos.y - 24,
              scale: (currentGesture === "Pinch" || currentGesture === "Pointing") ? 0.8 : 1,
            }}
            transition={{ type: "spring", stiffness: 800, damping: 35, mass: 0.5 }}
          >
            <div className="relative">
              {currentGesture === "ThumbsUp" ? (
                 <ThumbsUp className="w-16 h-16 text-neon-green filter drop-shadow-[0_0_20px_#00ff66]" />
              ) : currentGesture === "ThumbsDown" ? (
                 <ThumbsDown className="w-16 h-16 text-neon-red filter drop-shadow-[0_0_20px_#ff0055]" />
              ) : currentGesture === "Pointing" ? (
                 <Target className="w-12 h-12 text-neon-blue filter drop-shadow-[0_0_15px_#00e5ff]" />
              ) : (
                 <Target className="w-12 h-12 text-gray-400 opacity-50" />
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
