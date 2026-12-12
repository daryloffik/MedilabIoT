// The JSON examples from the two specifications. `satisfies` makes `pnpm type-check` fail if a type
// drifts away from them. Also usable as sample data while there is no API.
import type { BraceletBatch, BraceletUploadResponse } from './bracelet'
import type { ScaleUpload, ScaleUploadResponse } from './scale'

export const scaleUploadExample = {
  schema_version: 2,
  device_id: 'SCALE_001',
  device_type: 'scale',
  sent_at: '2026-12-09T07:32:10+01:00',
  measurements: [
    {
      measurement_id: 213,
      measured_at: '2026-12-08T07:29:14+01:00',
      time_source: 'rtc_estimated',
      buffered: true,
      weight_kg: 68.31,
      stable: true,
      quality: { std_dev_kg: 0.034, samples_used: 20, stabilization_ms: 4100 },
      raw: { adc_mean: 811682, tare_offset: 84180, adc_rate_sps: 10, gain: 128 },
      calibration: { calibration_id: 3, scale_factor: 10650.0 },
      battery_percent: 92,
    },
    {
      measurement_id: 214,
      measured_at: '2026-12-09T07:31:52+01:00',
      time_source: 'ntp',
      buffered: false,
      weight_kg: 68.42,
      stable: true,
      quality: { std_dev_kg: 0.021, samples_used: 20, stabilization_ms: 3200 },
      raw: { adc_mean: 812883, tare_offset: 84210, adc_rate_sps: 10, gain: 128 },
      calibration: { calibration_id: 3, scale_factor: 10650.0 },
      battery_percent: 91,
    },
  ],
} satisfies ScaleUpload

export const scaleResponseExample = {
  ack: { last_measurement_id: 214 },
  server_time: '2026-12-09T07:32:11+01:00',
  settings: { stability_std_kg: 0.05, stability_window_s: 2, timeout_s: 10 },
} satisfies ScaleUploadResponse

export const braceletBatchExample = {
  schema_version: 2,
  device_id: 'BRACELET_001',
  batch_id: 1287,
  sent_at: '2026-12-09T07:20:30+01:00',
  buffered: false,
  profile_version: 12,
  mpu6050: {
    start_time: '2026-12-09T07:20:00.000+01:00',
    sample_rate_hz: 50,
    accel_range_g: 4,
    gyro_range_dps: 500,
    temperature_c: 32.1,
    samples: [
      { t_ms: 0, accel_g: { x: 0.02, y: 0.11, z: 0.98 }, gyro_dps: { x: 1.2, y: -0.4, z: 0.8 } },
      { t_ms: 20, accel_g: { x: 0.03, y: 0.1, z: 0.99 }, gyro_dps: { x: 1.0, y: -0.3, z: 0.7 } },
      { t_ms: 40, accel_g: { x: 0.05, y: 0.12, z: 1.01 }, gyro_dps: { x: 0.9, y: -0.5, z: 0.9 } },
    ],
  },
  max30102: {
    start_time: '2026-12-09T07:20:00.000+01:00',
    sample_rate_hz: 100,
    samples: [
      { t_ms: 0, red: 54321, ir: 67890 },
      { t_ms: 10, red: 54380, ir: 67920 },
      { t_ms: 20, red: 54402, ir: 67955 },
    ],
  },
  local_metrics: {
    steps: 1250,
    heart_rate_bpm: 78,
    spo2_percent: 98,
    spo2_valid: true,
    calories_walk_kcal: 42,
    battery_percent: 85,
  },
} satisfies BraceletBatch

export const braceletResponseExample = {
  profile_version: 12,
  updated_at: '2026-12-09T06:55:00+01:00',
  weight_kg: 68.5,
  height_cm: 170,
  goals: { daily_steps: 10000, daily_calories_kcal: 300 },
  settings: { mpu_rate_hz: 50, ppg_rate_hz: 100, batch_interval_s: 30 },
  ack: { last_batch_id: 1287 },
} satisfies BraceletUploadResponse
