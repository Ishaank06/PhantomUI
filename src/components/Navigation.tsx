"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Hand,
  Settings,
  Target,
  BarChart3,
  Fingerprint,
  MonitorPlay,
  Film,
  FileText
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/", label: "Getting Started", icon: Hand },
  { href: "/configure", label: "Configure", icon: Settings },
  { href: "/calibrate", label: "Calibrate", icon: Target },
  { href: "/stats", label: "Statistics", icon: BarChart3 },
];

const NAV_APPS = [
  { href: "/apps/youtube", label: "YouTube Player", icon: MonitorPlay },
  { href: "/apps/local-video", label: "Local Video", icon: Film },
  { href: "/apps/text-viewer", label: "Text Viewer", icon: FileText },
];

import { useGestures } from "@/components/GestureProvider";

export function Navigation() {
  const pathname = usePathname();
  const { isTracking } = useGestures();

  return (
    <nav className="fixed top-0 left-0 h-full w-[240px] bg-[#08080c]/90 backdrop-blur-xl border-r border-white/[0.04] z-50 flex flex-col">
      {/* Logo */}
      <div className="p-6 pb-2">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <Fingerprint className="w-5 h-5 text-white" />
            </div>
            <div className="absolute inset-0 rounded-xl bg-indigo-500/20 blur-lg" />
          </div>
          <div>
            <h1 className="text-[15px] font-extrabold tracking-[0.15em] uppercase text-white">
              Phantom
            </h1>
            <p className="text-[9px] font-mono text-indigo-400/70 tracking-[0.2em] uppercase">
              v3.0 Gesture OS
            </p>
          </div>
        </div>
      </div>

      {/* Divider */}
      <div className="mx-6 h-px bg-gradient-to-r from-transparent via-white/[0.06] to-transparent my-4" />

      {/* Nav Links */}
      <div className="flex-1 px-3 space-y-1">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`
                group flex items-center gap-3 px-4 py-3 rounded-xl
                text-[13px] font-semibold transition-all duration-200
                ${
                  isActive
                    ? "bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 shadow-[0_0_20px_rgba(99,102,241,0.08)]"
                    : "text-gray-500 hover:text-gray-300 hover:bg-white/[0.02] border border-transparent"
                }
              `}
            >
              <Icon
                className={`w-[18px] h-[18px] transition-colors ${
                  isActive
                    ? "text-indigo-400"
                    : "text-gray-600 group-hover:text-gray-400"
                }`}
              />
              {label}
              {isActive && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-400 shadow-[0_0_6px_rgba(129,140,248,0.6)]" />
              )}
            </Link>
          );
        })}
      </div>

      <div className="mx-6 h-px bg-gradient-to-r from-transparent via-white/[0.06] to-transparent my-4" />
      <div className="px-6 mb-2">
        <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Built-in Apps</p>
      </div>
      <div className="px-3 space-y-1 mb-4">
        {NAV_APPS.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`
                group flex items-center gap-3 px-4 py-3 rounded-xl
                text-[13px] font-semibold transition-all duration-200
                ${
                  isActive
                    ? "bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 shadow-[0_0_20px_rgba(99,102,241,0.08)]"
                    : "text-gray-500 hover:text-gray-300 hover:bg-white/[0.02] border border-transparent"
                }
              `}
            >
              <Icon
                className={`w-[18px] h-[18px] transition-colors ${
                  isActive
                    ? "text-indigo-400"
                    : "text-gray-600 group-hover:text-gray-400"
                }`}
              />
              {label}
              {isActive && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-400 shadow-[0_0_6px_rgba(129,140,248,0.6)]" />
              )}
            </Link>
          );
        })}
      </div>

      {/* Footer */}
      <div className="p-6 pt-2 mt-auto">
        <div className="px-4 py-3 rounded-xl bg-white/[0.02] border border-white/[0.04]">
          <p className="text-[10px] text-gray-600 font-mono">
            Camera Tracking
          </p>
          <p className={`text-[11px] font-bold mt-1 ${isTracking ? "text-green-400" : "text-gray-500"}`}>
            {isTracking ? "● Active" : "○ Inactive"}
          </p>
        </div>
      </div>
    </nav>
  );
}
