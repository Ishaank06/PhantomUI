"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Film, Upload, CheckCircle2 } from "lucide-react";
import { useGestures } from "@/components/GestureProvider";

export default function LocalVideoApp() {
  const { activeAction } = useGestures();
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  
  const lastActionTime = useRef<number>(0);
  const lastExecutedAction = useRef<string>("NONE");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setVideoUrl(url);
    }
  };

  useEffect(() => {
    if (!videoRef.current || activeAction === "NONE") return;
    
    const now = Date.now();
    const video = videoRef.current;

    // Different actions need different cooldowns.
    const isDiscreteAction = ["MEDIA_PLAY_PAUSE", "MEDIA_MUTE", "FULL_SCREEN", "EXIT_FULL_SCREEN"].includes(activeAction);
    const cooldownMs = isDiscreteAction ? 1000 : 150;

    if (now - lastActionTime.current < cooldownMs && activeAction === lastExecutedAction.current) return;

    if (activeAction === "MEDIA_PLAY_PAUSE") {
      if (video.paused) video.play();
      else video.pause();
    }
    else if (activeAction === "MEDIA_MUTE") {
      video.muted = !video.muted;
    }
    else if (activeAction === "SCROLL_UP") {
      video.volume = Math.min(1, video.volume + 0.05);
    }
    else if (activeAction === "SCROLL_DOWN") {
      video.volume = Math.max(0, video.volume - 0.05);
    }
    else if (activeAction === "ZOOM_IN" || activeAction === "GO_FORWARD") {
      video.currentTime = Math.min(video.duration, video.currentTime + 5); // Seek forward 5s
    }
    else if (activeAction === "ZOOM_OUT" || activeAction === "GO_BACK") {
      video.currentTime = Math.max(0, video.currentTime - 5); // Seek backward 5s
    }
    else if (activeAction === "FULL_SCREEN") {
      if (!document.fullscreenElement) {
        video.requestFullscreen().catch(err => console.error("Error attempting to enable full-screen mode:", err.message));
      }
    }
    else if (activeAction === "EXIT_FULL_SCREEN") {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(err => console.error("Error attempting to exit full-screen mode:", err.message));
      }
    }
    
    lastActionTime.current = now;
    lastExecutedAction.current = activeAction;
  }, [activeAction]);

  return (
    <div className="max-w-[1200px] h-[calc(100vh-120px)] flex flex-col">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="mb-6"
      >
        <div className="flex items-center gap-3 mb-2">
          <Film className="w-6 h-6 text-indigo-400" />
          <h1 className="page-title gradient-text text-3xl">Local Video</h1>
        </div>
        <p className="page-subtitle text-sm">
          Select an MP4 or WebM file from your computer and watch it with gesture controls.
        </p>
      </motion.div>

      {!videoUrl ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="flex-1 border-2 border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center bg-white/[0.02] hover:bg-white/[0.04] transition-colors cursor-pointer"
          onClick={() => fileInputRef.current?.click()}
        >
          <Upload className="w-12 h-12 text-indigo-500 mb-4 opacity-50" />
          <h2 className="text-xl font-bold text-white mb-2">Upload Video</h2>
          <p className="text-sm text-gray-500">Click to browse your local files</p>
          <input 
            type="file" 
            accept="video/mp4,video/webm,video/ogg" 
            className="hidden" 
            ref={fileInputRef}
            onChange={handleFileChange}
          />
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
          className="flex-1 bg-black rounded-2xl overflow-hidden border border-white/5 relative shadow-2xl flex items-center justify-center"
        >
          <button 
            onClick={() => setVideoUrl(null)}
            className="absolute top-4 right-4 z-10 px-4 py-2 bg-black/50 hover:bg-black/80 text-white text-xs font-bold uppercase tracking-wider rounded-lg backdrop-blur-md transition-colors"
          >
            Close Video
          </button>

          <video 
            ref={videoRef}
            src={videoUrl}
            controls
            autoPlay
            className="max-w-full max-h-full"
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
          />

          {/* Action Feedback Overlay */}
          {activeAction !== "NONE" && (
            <div className="absolute top-6 left-1/2 -translate-x-1/2 z-10 bg-black/60 backdrop-blur-md px-4 py-2 rounded-full border border-white/10 flex items-center gap-2 animate-pulse pointer-events-none">
              <CheckCircle2 className="w-4 h-4 text-indigo-400" />
              <span className="text-xs font-bold text-white tracking-widest uppercase">{activeAction}</span>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}
