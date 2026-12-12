// Shared by both device specifications. Field names are snake_case on purpose: they match the JSON.

/** ISO 8601 with offset, e.g. "2026-12-09T07:32:10+01:00" */
export type IsoDateTime = string

export interface DeviceEnvelope {
  /** Format version, so the API can evolve without breaking old firmware */
  schema_version: number
  device_id: string
  /** When the request was sent (not when the data was measured) */
  sent_at: IsoDateTime
}
