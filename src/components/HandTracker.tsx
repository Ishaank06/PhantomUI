"use client";

import React, { useEffect, useRef, useState } from "react";
import { FilesetResolver, HandLandmarker } from "@mediapipe/tasks-vision";
import { detectGesture, Gesture } from "@/lib/gestureEngine";

interface HandTrackerProps {
  onGesture: (gesture: Gesture, landmarks: any[]) => void;
  isActive: boolean;
}

export const HandTracker: React.FC<HandTrackerProps> = ({ onGesture, isActive }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [landmarker, setLandmarker] = useState<HandLandmarker | null>(null);

  // Use refs for props that change frequently to prevent useEffect re-running
  const latestOnGesture = useRef(onGesture);
  const latestIsActive = useRef(isActive);

  useEffect(() => {
    latestOnGesture.current = onGesture;
    latestIsActive.current = isActive;
  }, [onGesture, isActive]);

  // 1. Initialize Landmarker ONCE
  useEffect(() => {
    let active = true;
    const initializeTracker = async () => {
      const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm"
      );
      
      const handLandmarker = await HandLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
          delegate: "GPU"
        },
        runningMode: "VIDEO",
        numHands: 1
      });
      if (active) setLandmarker(handLandmarker);
    };

    initializeTracker();
    return () => { active = false; };
  }, []);

  // 2. Handle Webcam and Prediction Loop
  useEffect(() => {
    let animationFrameId: number;
    let lastVideoTime = -1;

    const startWebcam = async () => {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: true });
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        } catch (err) {
          console.error("Webcam error:", err);
        }
      }
    };

    const predictWebcam = () => {
      const video = videoRef.current;
      if (video && landmarker && video.currentTime !== lastVideoTime && video.readyState >= 2 && video.videoWidth > 0 && video.videoHeight > 0) {
        lastVideoTime = video.currentTime;
        
        try {
          const results = landmarker.detectForVideo(video, performance.now());
          const canvas = canvasRef.current;
          const ctx = canvas?.getContext("2d");

          if (canvas && ctx) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            if (results.landmarks && results.landmarks.length > 0) {
              const landmarks = results.landmarks[0]; // first hand
              
              // Draw Hand points only if active, or just always draw them so user knows it's tracking
              ctx.fillStyle = latestIsActive.current ? "#00f3ff" : "#555";
              ctx.strokeStyle = latestIsActive.current ? "#00f3ff" : "#555";
              ctx.lineWidth = 2;
              
              for (const landmark of landmarks) {
                ctx.beginPath();
                ctx.arc(landmark.x * canvas.width, landmark.y * canvas.height, 4, 0, 2 * Math.PI);
                ctx.fill();
              }

              // Connect lines
              const connections = [
                [0,1],[1,2],[2,3],[3,4], // Thumb
                [0,5],[5,6],[6,7],[7,8], // Index
                [5,9],[9,10],[10,11],[11,12], // Middle
                [9,13],[13,14],[14,15],[15,16], // Ring
                [13,17],[17,18],[18,19],[19,20], // Pinky
                [0,17] // Palm
              ];
              
              for (const [start, end] of connections) {
                const p1 = landmarks[start];
                const p2 = landmarks[end];
                ctx.beginPath();
                ctx.moveTo(p1.x * canvas.width, p1.y * canvas.height);
                ctx.lineTo(p2.x * canvas.width, p2.y * canvas.height);
                ctx.stroke();
              }

              const gesture = detectGesture(landmarks);
              latestOnGesture.current(gesture, landmarks);
            } else {
              latestOnGesture.current("None", []);
            }
          }
        } catch (e) {
          console.error("Detection error", e);
        }
      }
      animationFrameId = requestAnimationFrame(predictWebcam);
    };

    if (landmarker) {
      startWebcam().then(() => {
        if (videoRef.current) {
          videoRef.current.addEventListener("loadeddata", predictWebcam);
        }
      });
    }

    return () => {
      cancelAnimationFrame(animationFrameId);
      if (videoRef.current) {
        videoRef.current.removeEventListener("loadeddata", predictWebcam);
      }
      // ONLY stop the webcam when the component unmounts entirely
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [landmarker]); // <-- ONLY depend on landmarker here!

  return (
    <div className="relative w-[320px] h-[240px] rounded-lg overflow-hidden neon-border shadow-[0_0_15px_#00f3ff]">
      <video
        ref={videoRef}
        autoPlay
        playsInline
        className="absolute top-0 left-0 w-full h-full object-cover transform -scale-x-100"
      />
      <canvas
        ref={canvasRef}
        width={320}
        height={240}
        className="absolute top-0 left-0 w-full h-full z-10 transform -scale-x-100"
      />
    </div>
  );
};
