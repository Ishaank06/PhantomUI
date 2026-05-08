declare module "kalmanjs" {
  interface KalmanOptions {
    R?: number;
    Q?: number;
    A?: number;
    B?: number;
    C?: number;
  }

  class KalmanFilter {
    constructor(options?: KalmanOptions);
    filter(measurement: number, control?: number): number;
    predict(control?: number): number;
    uncertainty(): number;
    lastMeasurement(): number;
    lastPrediction(): number;
  }

  export default KalmanFilter;
}
