/**
 * Lighting quality checker for webcam feed.
 *
 * Downsamples the video frame to 64×64 and computes the weighted
 * luminance average to warn users when lighting is too dark for
 * reliable gesture detection.
 */

export function checkLighting(
  video: HTMLVideoElement
): "good" | "low" | "unknown" {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "unknown";

  ctx.drawImage(video, 0, 0, 64, 64);
  const data = ctx.getImageData(0, 0, 64, 64).data;
  let total = 0;
  for (let i = 0; i < data.length; i += 4) {
    // ITU-R BT.601 luminance weights
    total += 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
  }
  const avg = total / (64 * 64);
  return avg < 60 ? "low" : "good";
}
