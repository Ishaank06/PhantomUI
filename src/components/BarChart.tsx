"use client";

import React, { useRef, useEffect } from "react";

interface BarChartProps {
  data: { label: string; value: number; color?: string }[];
  height?: number;
}

export function BarChart({ data, height = 240 }: BarChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || data.length === 0) return;

    const ctx = canvas.getContext("2d")!;
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();

    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const w = rect.width;
    const h = rect.height;
    const padding = { top: 20, right: 20, bottom: 60, left: 50 };
    const chartW = w - padding.left - padding.right;
    const chartH = h - padding.top - padding.bottom;

    // Clear
    ctx.clearRect(0, 0, w, h);

    const max = Math.max(...data.map((d) => d.value), 1);
    const barGap = 8;
    const barW = Math.min(
      40,
      (chartW - barGap * (data.length - 1)) / data.length
    );
    const totalBarsW =
      barW * data.length + barGap * (data.length - 1);
    const offsetX = padding.left + (chartW - totalBarsW) / 2;

    // Grid lines
    ctx.strokeStyle = "rgba(255,255,255,0.03)";
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = padding.top + (chartH / 4) * i;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(w - padding.right, y);
      ctx.stroke();

      // Y-axis labels
      ctx.fillStyle = "#4b5563";
      ctx.font = "10px Inter, system-ui, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(
        String(Math.round(max - (max / 4) * i)),
        padding.left - 8,
        y + 4
      );
    }

    // Bars
    data.forEach((d, i) => {
      const x = offsetX + i * (barW + barGap);
      const barH = (d.value / max) * chartH;
      const y = padding.top + chartH - barH;

      // Bar gradient
      const grad = ctx.createLinearGradient(x, y, x, y + barH);
      const baseColor = d.color || "#6366f1";
      grad.addColorStop(0, baseColor);
      grad.addColorStop(1, baseColor + "40");

      // Rounded top
      const radius = Math.min(4, barW / 2);
      ctx.beginPath();
      ctx.moveTo(x + radius, y);
      ctx.lineTo(x + barW - radius, y);
      ctx.quadraticCurveTo(x + barW, y, x + barW, y + radius);
      ctx.lineTo(x + barW, y + barH);
      ctx.lineTo(x, y + barH);
      ctx.lineTo(x, y + radius);
      ctx.quadraticCurveTo(x, y, x + radius, y);
      ctx.fillStyle = grad;
      ctx.fill();

      // Glow
      ctx.shadowColor = baseColor;
      ctx.shadowBlur = 12;
      ctx.fillRect(x, y, barW, 2);
      ctx.shadowBlur = 0;

      // Value label on top
      ctx.fillStyle = "#a5b4fc";
      ctx.font = "bold 10px Inter, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(String(d.value), x + barW / 2, y - 6);

      // X-axis label (rotated)
      ctx.save();
      ctx.translate(x + barW / 2, padding.top + chartH + 12);
      ctx.rotate(-Math.PI / 6);
      ctx.fillStyle = "#64748b";
      ctx.font = "9px Inter, system-ui, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(d.label, 0, 0);
      ctx.restore();
    });
  }, [data, height]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: "100%", height: `${height}px` }}
      className="rounded-xl"
    />
  );
}
