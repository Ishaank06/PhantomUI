/**
 * LandmarkSmoother — Kalman filtering for hand landmark coordinates.
 *
 * Creates a grid of Kalman filters (21 landmarks × 3 dimensions = 63 filters)
 * to smooth out jittery raw landmark positions from MediaPipe.
 */
import KalmanFilter from "kalmanjs";

export class LandmarkSmoother {
  private filters: KalmanFilter[][];

  constructor(numLandmarks = 21, dimensions = 3) {
    this.filters = Array.from({ length: numLandmarks }, () =>
      Array.from(
        { length: dimensions },
        () => new KalmanFilter({ R: 0.01, Q: 3 })
      )
    );
  }

  smooth(landmarks: { x: number; y: number; z: number }[]) {
    return landmarks.map((lm, i) => ({
      x: this.filters[i][0].filter(lm.x),
      y: this.filters[i][1].filter(lm.y),
      z: this.filters[i][2].filter(lm.z),
    }));
  }

  reset() {
    this.filters = Array.from({ length: this.filters.length }, () =>
      Array.from(
        { length: this.filters[0].length },
        () => new KalmanFilter({ R: 0.01, Q: 3 })
      )
    );
  }
}
