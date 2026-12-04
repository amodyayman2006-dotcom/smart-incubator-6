/**
 * FUTURE HARDWARE INTEGRATION (ESP32 / Arduino)
 * ---------------------------------------------
 * The app currently runs entirely on the frontend simulation in `src/simulation`.
 * To connect a real device later, implement `SensorSource` (e.g. WebSerial, WebSocket or
 * Web Bluetooth) and feed its readings into `SimStore` instead of calling `stepSimulation`.
 * Nothing here is used at runtime today.
 */
export interface SensorReading { temperatureC: number; humidityPct: number; timestamp: number }
export interface SensorSource {
  readonly kind: 'simulation' | 'serial' | 'websocket' | 'bluetooth';
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  onReading(cb: (r: SensorReading) => void): () => void;
  setHeater?(on: boolean): Promise<void>;
}
export const ACTIVE_SOURCE: SensorSource['kind'] = 'simulation';
