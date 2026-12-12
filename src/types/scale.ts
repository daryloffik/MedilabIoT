// Source: "Spécification des données — Balance connectée" v1 (ESP32-C3 + HX711).
import type { DeviceEnvelope, IsoDateTime } from './common'

/** "unsynced": the scale rebooted without a clock, so measured_at is null */
export type TimeSource = 'ntp' | 'rtc_estimated' | 'unsynced'

export interface ScaleMeasurement {
  /** Increasing counter kept in flash. The server de-duplicates on device_id + measurement_id */
  measurement_id: number
  /** null when time_source is "unsynced": the server rebuilds it from sent_at and the order */
  measured_at: IsoDateTime | null
  time_source: TimeSource
  /** true if it waited in the offline buffer before being sent */
  buffered: boolean
  /** Valid range 2 to 180 kg, rounded to 0.01 in JSON, shown with 0.1 */
  weight_kg: number
  /** Always true for a measurement that was sent */
  stable: boolean
  quality: {
    std_dev_kg: number
    samples_used: number
    stabilization_ms: number
  }
  /** Lets the server recompute: weight = (adc_mean - tare_offset) / scale_factor */
  raw: {
    adc_mean: number
    tare_offset: number
    adc_rate_sps: number
    gain: number
  }
  calibration: {
    calibration_id: number
    /** ADC counts per kg */
    scale_factor: number
  }
  battery_percent: number
}

/** Scale -> API. Several measurements when the offline buffer is flushed. */
export interface ScaleUpload extends DeviceEnvelope {
  device_type: 'scale'
  measurements: ScaleMeasurement[]
}

/** API -> scale */
export interface ScaleUploadResponse {
  /** The scale deletes buffered measurements up to and including this id */
  ack: { last_measurement_id: number }
  server_time: IsoDateTime
  settings: {
    stability_std_kg: number
    stability_window_s: number
    timeout_s: number
  }
}
