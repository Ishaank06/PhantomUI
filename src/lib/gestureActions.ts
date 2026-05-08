/**
 * Gesture-to-action mapping and dispatch.
 *
 * Defines all supported browser actions, the default gesture→action map,
 * and the dispatch function that sends actions to the background service worker.
 */

export type GestureAction =
  | "SCROLL_UP"
  | "SCROLL_DOWN"
  | "CLICK"
  | "RIGHT_CLICK"
  | "GO_BACK"
  | "GO_FORWARD"
  | "ZOOM_IN"
  | "ZOOM_OUT"
  | "TAB_NEXT"
  | "TAB_PREV"
  | "PAGE_TOP"
  | "PAGE_BOTTOM"
  | "CURSOR_MOVE"
  | "MEDIA_PLAY_PAUSE"
  | "MEDIA_MUTE"
  | "FULL_SCREEN"
  | "EXIT_FULL_SCREEN"
  | "NONE";

export const ALL_ACTIONS: GestureAction[] = [
  "SCROLL_UP",
  "SCROLL_DOWN",
  "CLICK",
  "RIGHT_CLICK",
  "GO_BACK",
  "GO_FORWARD",
  "ZOOM_IN",
  "ZOOM_OUT",
  "TAB_NEXT",
  "TAB_PREV",
  "PAGE_TOP",
  "PAGE_BOTTOM",
  "CURSOR_MOVE",
  "MEDIA_PLAY_PAUSE",
  "MEDIA_MUTE",
  "FULL_SCREEN",
  "EXIT_FULL_SCREEN",
  "NONE",
];

export const ACTION_LABELS: Record<GestureAction, string> = {
  SCROLL_UP: "↑ Scroll Up",
  SCROLL_DOWN: "↓ Scroll Down",
  CLICK: "🖱 Click",
  RIGHT_CLICK: "🖱 Right Click",
  GO_BACK: "← Go Back",
  GO_FORWARD: "→ Go Forward",
  ZOOM_IN: "🔍 Zoom In",
  ZOOM_OUT: "🔍 Zoom Out",
  TAB_NEXT: "→ Next Tab",
  TAB_PREV: "← Previous Tab",
  PAGE_TOP: "⬆ Page Top",
  PAGE_BOTTOM: "⬇ Page Bottom",
  CURSOR_MOVE: "🎯 Move Cursor",
  MEDIA_PLAY_PAUSE: "⏯ Play/Pause Media",
  MEDIA_MUTE: "🔇 Mute/Unmute Media",
  FULL_SCREEN: "⛶ Full Screen",
  EXIT_FULL_SCREEN: "✖ Exit Full Screen",
  NONE: "— None",
};

export const GESTURE_MAP: Record<string, GestureAction> = {
  Thumb_Up: "SCROLL_UP",
  Thumb_Down: "SCROLL_DOWN",
  Closed_Fist: "MEDIA_MUTE",
  Open_Palm: "FULL_SCREEN",
  Victory: "MEDIA_PLAY_PAUSE",
  ILoveYou: "GO_FORWARD",
  SCROLL_MODE: "EXIT_FULL_SCREEN",
  CURSOR_POINT: "NONE",
  FOUR_FINGERS: "PAGE_TOP",
  PINCH_OPEN: "ZOOM_IN",
  FIST: "MEDIA_MUTE",
};

export const GESTURE_LABELS: Record<string, string> = {
  Thumb_Up: "Thumbs Up 👍",
  Thumb_Down: "Thumbs Down 👎",
  Closed_Fist: "Closed Fist ✊",
  Open_Palm: "Open Palm 🖐",
  Victory: "Peace Sign ✌️",
  ILoveYou: "I Love You 🤟",
  SCROLL_MODE: "Two Fingers ☝️☝️",
  CURSOR_POINT: "Pointing ☝️",
  FOUR_FINGERS: "Four Fingers 🖖",
  PINCH_OPEN: "Pinch Open 🤏",
  FIST: "Fist 👊",
};

