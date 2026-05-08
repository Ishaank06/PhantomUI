"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import {
  FilesetResolver,
  GestureRecognizer,
} from "@mediapipe/tasks-vision";
import { GestureStateMachine } from "@/lib/gestureStateMachine";
import { LandmarkSmoother } from "@/lib/landmarkSmoother";
import { classifyCustomGesture } from "@/lib/customGestures";
import { checkLighting } from "@/lib/lightingCheck";

export interface GestureDetection {
  gestureName: string | null;
  confidence: number;
  landmarks: { x: number; y: number; z: number }[];
}

interface HandTrackerProps {
  onGesture: (detection: GestureDetection) => void;
  isActive: boolean;
  showSkeleton?: boolean;
  showLightingWarning?: boolean;
  compact?: boolean;
}

export const HandTracker: React.FC<HandTrackerProps> = ({
  onGesture,
  isActive,
  showSkeleton = true,
  showLightingWarning = true,
  compact = false,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [recognizer, setRecognizer] = useState<GestureRecognizer | null>(null);
  const [modelStatus, setModelStatus] = useState<
    "loading" | "ready" | "error"
  >("loading");
  const [lighting, setLighting] = useState<"good" | "low" | "unknown">(
    "unknown"
  );

  // Stable refs for frequently changing values
  const latestOnGesture = useRef(onGesture);
  const latestIsActive = useRef(isActive);
  useEffect(() => {
    latestOnGesture.current = onGesture;
    latestIsActive.current = isActive;
  }, [onGesture, isActive]);

  // Smoother + state machine refs (persist across renders)
  const smootherRef = useRef(new LandmarkSmoother());
  const stateMachineRef = useRef<GestureStateMachine | null>(null);

  // Initialize state machine
  useEffect(() => {
    stateMachineRef.current = new GestureStateMachine(4, () => {
      // State changes handled via push results in detection loop
    });
    return () => {
      stateMachineRef.current?.reset();
    };
  }, []);

  // 1. Initialize GestureRecognizer ONCE
  useEffect(() => {
    let active = true;
    const initializeRecognizer = async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm"
        );

        const gestureRecognizer = await GestureRecognizer.createFromOptions(
          vision,
          {
            baseOptions: {
              modelAssetPath:
                "https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task",
              delegate: "GPU",
            },
            runningMode: "VIDEO",
            numHands: 2,
            minHandDetectionConfidence: 0.7,
            minHandPresenceConfidence: 0.7,
            minTrackingConfidence: 0.6,
          }
        );

        if (active) {
          setRecognizer(gestureRecognizer);
          setModelStatus("ready");
        }
      } catch (err) {
        console.error("[HandTracker] Model init failed:", err);
        if (active) setModelStatus("error");
      }
    };

    initializeRecognizer();
    return () => {
      active = false;
    };
  }, []);

  // 2. Camera + Detection Loop
  useEffect(() => {
    let animationFrameId: number;
    let isDetecting = false;
    let lastDetectionTime = 0;
    let lightingCheckCount = 0;
    const DETECTION_INTERVAL_MS = 1000 / 24; // 24fps

    const startWebcam = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 1280 },
            height: { ideal: 720 },
            frameRate: { ideal: 30, min: 24 },
            facingMode: "user",
            aspectRatio: { ideal: 16 / 9 },
          },
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        if (err instanceof DOMException) {
          if (err.name === "NotAllowedError") {
            console.error("[HandTracker] Camera access denied");
          } else if (err.name === "NotFoundError") {
            console.error("[HandTracker] No camera found");
          }
        }
        console.error("[HandTracker] Webcam error:", err);
      }
    };

    const detectFrame = (timestamp: number) => {
      const video = videoRef.current;

      // 24fps throttle
      if (timestamp - lastDetectionTime < DETECTION_INTERVAL_MS) {
        animationFrameId = requestAnimationFrame(detectFrame);
        return;
      }

      if (
        !isDetecting &&
        video &&
        recognizer &&
        video.readyState >= 2 &&
        video.videoWidth > 0 &&
        video.videoHeight > 0
      ) {
        isDetecting = true;
        lastDetectionTime = timestamp;

        try {
          const results = recognizer.recognizeForVideo(
            video,
            performance.now()
          );

          const canvas = canvasRef.current;
          const ctx = canvas?.getContext("2d");

          if (canvas && ctx) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            if (results.landmarks && results.landmarks.length > 0) {
              // Smooth landmarks with Kalman filter
              const rawLandmarks = results.landmarks[0];
              const smoothed = smootherRef.current.smooth(
                rawLandmarks.map((lm) => ({
                  x: lm.x,
                  y: lm.y,
                  z: lm.z,
                }))
              );

              // Draw skeleton if enabled
              if (showSkeleton) {
                drawSkeleton(ctx, smoothed, canvas.width, canvas.height);
              }

              // Determine gesture: prefer MediaPipe built-in, fall back to custom
              let gestureName: string | null = null;
              let confidence = 0;

              if (
                results.gestures &&
                results.gestures.length > 0 &&
                results.gestures[0].length > 0
              ) {
                const best = results.gestures[0][0];
                if (
                  best.score > 0.5 &&
                  best.categoryName !== "None"
                ) {
                  gestureName = best.categoryName;
                  confidence = best.score;
                }
              }

              if (!gestureName) {
                gestureName = classifyCustomGesture(smoothed);
                confidence = gestureName ? 0.75 : 0;
              }

              // Push through state machine for temporal smoothing
              stateMachineRef.current?.push(gestureName);

              latestOnGesture.current({
                gestureName:
                  stateMachineRef.current?.getCurrent() ?? null,
                confidence,
                landmarks: smoothed,
              });
            } else {
              stateMachineRef.current?.push(null);
              latestOnGesture.current({
                gestureName: null,
                confidence: 0,
                landmarks: [],
              });
            }

            // Periodic lighting check (~every 2s)
            lightingCheckCount++;
            if (
              lightingCheckCount >= 48 &&
              showLightingWarning &&
              video
            ) {
              lightingCheckCount = 0;
              setLighting(checkLighting(video));
            }
          }
        } catch (e) {
          console.error("[HandTracker] Detection error:", e);
        } finally {
          isDetecting = false;
        }
      }

      animationFrameId = requestAnimationFrame(detectFrame);
    };

    if (recognizer) {
      startWebcam().then(() => {
        if (videoRef.current) {
          videoRef.current.addEventListener("loadeddata", () => {
            animationFrameId = requestAnimationFrame(detectFrame);
          });
        }
      });
    }

    return () => {
      cancelAnimationFrame(animationFrameId);
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [recognizer, showSkeleton, showLightingWarning]);

  const drawSkeleton = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      landmarks: { x: number; y: number; z: number }[],
      w: number,
      h: number
    ) => {
      const connections = [
        [0, 1], [1, 2], [2, 3], [3, 4], // Thumb
        [0, 5], [5, 6], [6, 7], [7, 8], // Index
        [5, 9], [9, 10], [10, 11], [11, 12], // Middle
        [9, 13], [13, 14], [14, 15], [15, 16], // Ring
        [13, 17], [17, 18], [18, 19], [19, 20], // Pinky
        [0, 17], // Palm
      ];

      const activeColor = latestIsActive.current;

      ctx.strokeStyle = activeColor ? "#6366f1" : "#4b5563";
      ctx.lineWidth = 2;
      for (const [s, e] of connections) {
        ctx.beginPath();
        ctx.moveTo(landmarks[s].x * w, landmarks[s].y * h);
        ctx.lineTo(landmarks[e].x * w, landmarks[e].y * h);
        ctx.stroke();
      }

      ctx.fillStyle = activeColor ? "#a5b4fc" : "#6b7280";
      for (const lm of landmarks) {
        ctx.beginPath();
        ctx.arc(lm.x * w, lm.y * h, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    []
  );

  const containerSize = compact
    ? "w-[280px] h-[160px]"
    : "w-full max-w-[640px] aspect-video";

  return (
    <div className="relative">
      <div
        className={`relative ${containerSize} rounded-xl overflow-hidden border border-white/[0.06] 
        shadow-[0_0_30px_rgba(99,102,241,0.08)]`}
      >
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="absolute inset-0 w-full h-full object-cover transform -scale-x-100"
        />
        <canvas
          ref={canvasRef}
          width={compact ? 280 : 640}
          height={compact ? 160 : 360}
          className="absolute inset-0 w-full h-full z-10 transform -scale-x-100"
        />

        {/* Scanline effect */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(99,102,241,0.03)_50%,transparent_50%)] bg-[length:100%_4px] pointer-events-none opacity-30 z-20" />

        {/* Status badge */}
        <div className="absolute top-3 left-3 z-30">
          <div
            className={`px-2.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider backdrop-blur-md 
            ${
              modelStatus === "ready"
                ? "bg-green-500/10 text-green-400 border border-green-500/20"
                : modelStatus === "error"
                  ? "bg-red-500/10 text-red-400 border border-red-500/20"
                  : "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20"
            }`}
          >
            {modelStatus === "ready"
              ? "● Live"
              : modelStatus === "error"
                ? "✕ Error"
                : "◌ Loading…"}
          </div>
        </div>
      </div>

      {/* Lighting warning */}
      {showLightingWarning && lighting === "low" && (
        <div className="mt-3 px-4 py-2.5 rounded-lg bg-amber-500/[0.06] border border-amber-500/[0.12] text-[11px] text-amber-400 font-medium">
          ⚠️ Low lighting detected — gesture detection may be less
          accurate
        </div>
      )}
    </div>
  );
};
