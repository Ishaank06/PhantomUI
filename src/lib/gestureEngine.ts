export type Gesture = "None" | "V-Sign" | "Pinch" | "Fist" | "OpenHand" | "L-Shape" | "ThumbsUp" | "ThumbsDown" | "Pointing";

interface Point {
  x: number;
  y: number;
  z: number;
}

export const detectGesture = (landmarks: Point[]): Gesture => {
  if (!landmarks || landmarks.length !== 21) return "None";

  const thumbTip = landmarks[4];
  const thumbIp = landmarks[3];
  const thumbMcp = landmarks[2];
  
  const indexTip = landmarks[8];
  const middleTip = landmarks[12];
  const ringTip = landmarks[16];
  const pinkyTip = landmarks[20];
  
  const indexMcp = landmarks[5];
  const middleMcp = landmarks[9];
  const ringMcp = landmarks[13];
  const pinkyMcp = landmarks[17];

  const isExtended = (tip: Point, mcp: Point) => tip.y < mcp.y; 

  const indexIsExtended = isExtended(indexTip, indexMcp);
  const middleIsExtended = isExtended(middleTip, middleMcp);
  const ringIsExtended = isExtended(ringTip, ringMcp);
  const pinkyIsExtended = isExtended(pinkyTip, pinkyMcp);

  // Thumbs up / down logic
  // If all other fingers are folded, and thumb is pointing up or down
  const fingersFolded = !indexIsExtended && !middleIsExtended && !ringIsExtended && !pinkyIsExtended;
  
  if (fingersFolded) {
    if (thumbTip.y < thumbMcp.y - 0.05) return "ThumbsUp";
    if (thumbTip.y > thumbMcp.y + 0.05) return "ThumbsDown";
    return "Fist";
  }

  // Pointing: Only index finger extended
  if (indexIsExtended && !middleIsExtended && !ringIsExtended && !pinkyIsExtended) {
    return "Pointing";
  }

  // Pinch
  const dx = thumbTip.x - indexTip.x;
  const dy = thumbTip.y - indexTip.y;
  const pinchDistance = Math.sqrt(dx * dx + dy * dy);
  
  if (pinchDistance < 0.05) return "Pinch";

  // V-Sign
  if (indexIsExtended && middleIsExtended && !ringIsExtended && !pinkyIsExtended) return "V-Sign";
  
  // L-Shape
  if (indexIsExtended && !middleIsExtended && !ringIsExtended && !pinkyIsExtended && thumbTip.x < indexMcp.x) return "L-Shape";

  // Open Hand
  if (indexIsExtended && middleIsExtended && ringIsExtended && pinkyIsExtended) return "OpenHand";

  return "None";
};
