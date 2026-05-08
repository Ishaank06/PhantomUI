/**
 * GestureStateMachine — Temporal smoothing for gesture detection.
 *
 * Raw per-frame detections are noisy. A gesture must be confirmed across
 * multiple consecutive frames before it triggers an action. Only dispatches
 * via `onGestureChange` when a gesture is stable for `confirmFrames` frames.
 */
export class GestureStateMachine {
  private buffer: (string | null)[] = [];
  private current: string | null = null;
  private readonly confirmFrames: number;
  private readonly onGestureChange: (gesture: string | null) => void;

  constructor(confirmFrames = 4, onGestureChange: (g: string | null) => void) {
    this.confirmFrames = confirmFrames;
    this.onGestureChange = onGestureChange;
  }

  push(detected: string | null) {
    this.buffer.push(detected);
    if (this.buffer.length > this.confirmFrames) this.buffer.shift();

    if (this.buffer.length < this.confirmFrames) return;

    const allSame = this.buffer.every((g) => g === this.buffer[0]);
    if (allSame && this.buffer[0] !== this.current) {
      this.current = this.buffer[0];
      this.onGestureChange(this.current);
    }
  }

  getCurrent(): string | null {
    return this.current;
  }

  reset() {
    this.buffer = [];
    this.current = null;
  }
}
