"use client";

import React, { useState, useEffect, useRef } from "react";
import YouTube, { YouTubeProps } from "react-youtube";
import { motion } from "framer-motion";
import { MonitorPlay, Search, CheckCircle2 } from "lucide-react";
import { useGestures } from "@/components/GestureProvider";

export default function YouTubeApp() {
  const { activeAction, activeGesture } = useGestures();
  const [url, setUrl] = useState("https://www.youtube.com/watch?v=dQw4w9WgXcQ");
  const [videoId, setVideoId] = useState("dQw4w9WgXcQ");
  const [player, setPlayer] = useState<any>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Track last action execution to prevent rapid firing
  const lastActionTime = useRef<number>(0);
  const lastExecutedAction = useRef<string>("NONE");

  // Parse YouTube URL to get Video ID
  const extractVideoId = (inputUrl: string) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = inputUrl.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  const handleLoad = () => {
    const id = extractVideoId(url);
    if (id) setVideoId(id);
  };

  // Handle gestures coming from the global context
  useEffect(() => {
    if (!player || activeAction === "NONE") return;
    
    const now = Date.now();
    
    // Different actions need different cooldowns.
    // Play/Pause needs a long cooldown so it doesn't toggle repeatedly.
    // Volume needs a short cooldown so you can hold it to adjust.
    const isDiscreteAction = ["MEDIA_PLAY_PAUSE", "MEDIA_MUTE", "FULL_SCREEN", "EXIT_FULL_SCREEN"].includes(activeAction);
    const cooldownMs = isDiscreteAction ? 1000 : 150;
    
    if (now - lastActionTime.current < cooldownMs && activeAction === lastExecutedAction.current) return;
    
    if (activeAction === "MEDIA_PLAY_PAUSE") {
      if (isPlaying) player.pauseVideo();
      else player.playVideo();
    }
    else if (activeAction === "MEDIA_MUTE") {
      if (player.isMuted()) player.unMute();
      else player.mute();
    }
    else if (activeAction === "SCROLL_UP") { // Example: Volume up
      const vol = player.getVolume();
      player.setVolume(Math.min(100, vol + 5));
    }
    else if (activeAction === "SCROLL_DOWN") { // Example: Volume down
      const vol = player.getVolume();
      player.setVolume(Math.max(0, vol - 5));
    }
    else if (activeAction === "GO_FORWARD" || activeAction === "ZOOM_IN") {
      const current = player.getCurrentTime();
      player.seekTo(current + 5, true);
    }
    else if (activeAction === "GO_BACK" || activeAction === "ZOOM_OUT") {
      const current = player.getCurrentTime();
      player.seekTo(current - 5, true);
    }
    else if (activeAction === "FULL_SCREEN") {
      if (!document.fullscreenElement && containerRef.current) {
        containerRef.current.requestFullscreen().catch(err => console.error("Error attempting to enable full-screen mode:", err.message));
      }
    }
    else if (activeAction === "EXIT_FULL_SCREEN") {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(err => console.error("Error attempting to exit full-screen mode:", err.message));
      }
    }
    
    lastActionTime.current = now;
    lastExecutedAction.current = activeAction;
  }, [activeAction, player, isPlaying]);

  const opts: YouTubeProps['opts'] = {
    height: '100%',
    width: '100%',
    playerVars: {
      autoplay: 1,
      modestbranding: 1,
      rel: 0,
    },
  };

  return (
    <div className="max-w-[1200px] h-[calc(100vh-120px)] flex flex-col">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="mb-6"
      >
        <div className="flex items-center gap-3 mb-2">
          <MonitorPlay className="w-6 h-6 text-red-500" />
          <h1 className="page-title gradient-text text-3xl">YouTube Player</h1>
        </div>
        <p className="page-subtitle text-sm">
          Paste a YouTube link below and control playback entirely with gestures.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
        className="flex gap-3 mb-6"
      >
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleLoad()}
            placeholder="Paste YouTube URL here..."
            className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white text-sm focus:outline-none focus:border-indigo-500 transition-colors"
          />
        </div>
        <button
          onClick={handleLoad}
          className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold rounded-xl transition-colors shadow-lg shadow-indigo-500/20"
        >
          Load Video
        </button>
      </motion.div>

      <motion.div
        ref={containerRef}
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="flex-1 bg-black rounded-2xl overflow-hidden border border-white/5 relative shadow-2xl"
      >
        <YouTube 
          videoId={videoId} 
          opts={opts} 
          onReady={(e) => setPlayer(e.target)}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          className="w-full h-full absolute inset-0" 
        />
        
        {/* Overlay showing active action for feedback */}
        {activeAction !== "NONE" && (
           <div className="absolute top-6 left-1/2 -translate-x-1/2 bg-black/60 backdrop-blur-md px-4 py-2 rounded-full border border-white/10 flex items-center gap-2 animate-pulse pointer-events-none">
             <CheckCircle2 className="w-4 h-4 text-green-400" />
             <span className="text-xs font-bold text-white tracking-widest uppercase">{activeAction}</span>
           </div>
        )}
      </motion.div>
    </div>
  );
}
