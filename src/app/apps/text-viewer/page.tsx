"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { FileText, Upload, AlignLeft } from "lucide-react";
import { useGestures } from "@/components/GestureProvider";

export default function TextViewerApp() {
  const { activeAction } = useGestures();
  const [textContent, setTextContent] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>("");
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
      const reader = new FileReader();
      reader.onload = (event) => {
        setTextContent(event.target?.result as string);
      };
      reader.readAsText(file);
    }
  };

  const lastActionTime = useRef<number>(0);
  const lastExecutedAction = useRef<string>("NONE");

  useEffect(() => {
    if (!scrollContainerRef.current || activeAction === "NONE") return;
    
    const container = scrollContainerRef.current;
    const now = Date.now();
    
    const isDiscreteAction = ["PAGE_TOP", "PAGE_BOTTOM"].includes(activeAction);
    const cooldownMs = isDiscreteAction ? 1000 : 50; // Text scrolling should be very fast/smooth
    
    if (now - lastActionTime.current < cooldownMs && activeAction === lastExecutedAction.current) return;

    if (activeAction === "SCROLL_UP") {
      container.scrollBy({ top: -60, behavior: "auto" });
    }
    else if (activeAction === "SCROLL_DOWN") {
      container.scrollBy({ top: 60, behavior: "auto" });
    }
    else if (activeAction === "PAGE_TOP") {
      container.scrollTo({ top: 0, behavior: "smooth" });
    }
    else if (activeAction === "PAGE_BOTTOM") {
      container.scrollTo({ top: container.scrollHeight, behavior: "smooth" });
    }
    
    lastActionTime.current = now;
    lastExecutedAction.current = activeAction;
  }, [activeAction]);

  return (
    <div className="max-w-[900px] mx-auto h-[calc(100vh-120px)] flex flex-col">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="mb-6 flex items-center justify-between"
      >
        <div>
          <div className="flex items-center gap-3 mb-2">
            <FileText className="w-6 h-6 text-cyan-400" />
            <h1 className="page-title gradient-text text-3xl">Text Viewer</h1>
          </div>
          <p className="page-subtitle text-sm">
            Read text documents without touching your mouse or keyboard.
          </p>
        </div>
        
        {textContent && (
          <button 
            onClick={() => setTextContent(null)}
            className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white text-xs font-bold uppercase tracking-wider rounded-lg backdrop-blur-md transition-colors"
          >
            Close File
          </button>
        )}
      </motion.div>

      {!textContent ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="flex-1 border-2 border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center bg-white/[0.02] hover:bg-white/[0.04] transition-colors cursor-pointer"
          onClick={() => fileInputRef.current?.click()}
        >
          <Upload className="w-12 h-12 text-cyan-500 mb-4 opacity-50" />
          <h2 className="text-xl font-bold text-white mb-2">Upload Text File</h2>
          <p className="text-sm text-gray-500">Supports .txt, .md, .log</p>
          <input 
            type="file" 
            accept=".txt,.md,.log,.csv" 
            className="hidden" 
            ref={fileInputRef}
            onChange={handleFileChange}
          />
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex-1 flex flex-col min-h-0 bg-[#0a0a0f] rounded-2xl border border-white/5 shadow-2xl overflow-hidden"
        >
          <div className="bg-white/5 px-6 py-3 border-b border-white/5 flex items-center gap-3">
             <AlignLeft className="w-4 h-4 text-cyan-500" />
             <span className="text-sm font-mono text-gray-400">{fileName}</span>
          </div>
          <div 
            ref={scrollContainerRef}
            className="flex-1 overflow-y-auto p-8 custom-scrollbar"
          >
            <pre className="text-[15px] leading-relaxed text-gray-300 font-sans whitespace-pre-wrap max-w-3xl mx-auto">
              {textContent}
            </pre>
          </div>
        </motion.div>
      )}
    </div>
  );
}
