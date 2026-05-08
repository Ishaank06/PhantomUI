/**
 * Custom gesture classifier using finger angles from raw hand landmarks.
 *
 * Supplements MediaPipe's built-in 7-gesture classifier with additional
 * gestures derived from the 21 hand landmark positions using angular analysis.
 */

export type Landmark = { x: number; y: number; z: number };

function fingerAngle(a: Landmark, b: Landmark, c: Landmark): number {
  const ab = { x: b.x - a.x, y: b.y - a.y };
  const cb = { x: b.x - c.x, y: b.y - c.y };
  const dot = ab.x * cb.x + ab.y * cb.y;
  const cross = ab.x * cb.y - ab.y * cb.x;
  return Math.atan2(Math.abs(cross), dot) * (180 / Math.PI);
}

function isFingerExtended(
  tip: Landmark,
  pip: Landmark,
  mcp: Landmark
): boolean {
  return fingerAngle(tip, pip, mcp) > 160;
}

export function classifyCustomGesture(landmarks: Landmark[]): string | null {
  if (landmarks.length < 21) return null;

  const [
    _wrist,
    _thumbCmc,
    thumbMcp,
    thumbIp,
    thumbTip,
    _indexMcp,
    indexPip,
    indexDip,
    indexTip,
    _middleMcp,
    middlePip,
    middleDip,
    middleTip,
    _ringMcp,
    ringPip,
    ringDip,
    ringTip,
    _pinkyMcp,
    pinkyPip,
    pinkyDip,
    pinkyTip,
  ] = landmarks;

  const thumb = isFingerExtended(thumbTip, thumbIp, thumbMcp);
  const index = isFingerExtended(indexTip, indexDip, indexPip);
  const middle = isFingerExtended(middleTip, middleDip, middlePip);
  const ring = isFingerExtended(ringTip, ringDip, ringPip);
  const pinky = isFingerExtended(pinkyTip, pinkyDip, pinkyPip);

  // Two fingers up → scroll mode
  if (index && middle && !ring && !pinky) return "SCROLL_MODE";
  // Only index finger → cursor / pointing
  if (index && !middle && !ring && !pinky) return "CURSOR_POINT";
  // Only thumb extended → thumbs up
  if (!index && !middle && !ring && !pinky && thumb) return "THUMB_UP";
  // Thumb + index → pinch open / L-shape
  if (thumb && index && !middle && !ring && !pinky) return "PINCH_OPEN";
  // All fingers closed → fist
  if (!thumb && !index && !middle && !ring && !pinky) return "FIST";
  // Four fingers (no thumb) → four fingers
  if (index && middle && ring && pinky && !thumb) return "FOUR_FINGERS";
  // All five extended → open palm
  if (thumb && index && middle && ring && pinky) return "OPEN_PALM";

  return null;
}
