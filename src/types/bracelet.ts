// Source: "Spécification des données — MPU-6050 + GY-MAX30102" v3 (batch format).
import type { DeviceEnvelope, IsoDateTime } from './common'

export interface Vector3 {
  x: number
  y: number
  z: number
}

export interface ImuSample {
  /** Offset from the sensor's start_time, in milliseconds */
  t_ms: number
  accel_g: Vector3
  gyro_dps: Vector3
}

export interface PpgSample {
  t_ms: number
  /** Raw 18-bit values. These are NOT heart rate or SpO2 */
  red: number
  ir: number
}

export interface Mpu6050Batch {
  start_time: IsoDateTime
  sample_rate_hz: number
  accel_range_g: number
  gyro_range_dps: number
  /** Chip temperature, not body temperature */
  temperature_c: number
  samples: ImuSample[]
}

export interface Max30102Batch {
  start_time: IsoDateTime
  sample_rate_hz: number
  samples: PpgSample[]
}

/** Computed on the bracelet. Calories and SpO2 are estimates, not certified measurements */
export interface LocalMetrics {
  /** Cumulative counter */
  steps: number
  heart_rate_bpm: number
  /** May be missing; only trust it when spo2_valid is true */
  spo2_percent?: number
  spo2_valid: boolean
  calories_walk_kcal: number
  battery_percent: number
}

/** Bracelet -> API */
export interface BraceletBatch extends DeviceEnvelope {
  /** Not in the v3 spec, but the scale spec expects it to tell devices apart */
  device_type?: 'bracelet'
  /** Increasing counter. The server de-duplicates on device_id + batch_id */
  batch_id: number
  buffered: boolean
  profile_version: number
  mpu6050: Mpu6050Batch
  max30102: Max30102Batch
  local_metrics: LocalMetrics
}

export interface BraceletProfile {
  /** The bracelet ignores a version lower than or equal to its own */
  profile_version: number
  updated_at: IsoDateTime
  weight_kg: number
  height_cm: number
  goals: {
    daily_steps: number
    daily_calories_kcal: number
  }
  settings: {
    mpu_rate_hz: number
    ppg_rate_hz: number
    batch_interval_s: number
  }
}

/** API -> bracelet. The profile comes at connection and when it changed; the ack always */
export type BraceletUploadResponse = Partial<BraceletProfile> & {
  ack: { last_batch_id: number }
}

// --- For the website. Not in the spec: proposed, confirm with whoever builds the API ---

/** Latest values, without the raw samples (about 4500 per 30 s batch) */
export type BraceletReading = Pick<
  BraceletBatch,
  'device_id' | 'batch_id' | 'sent_at' | 'buffered' | 'local_metrics'
>

/** What a clinician may edit; the server bumps profile_version */
export type BraceletProfileUpdate = Pick<BraceletProfile, 'weight_kg' | 'height_cm' | 'goals'>
