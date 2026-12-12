// Endpoints are PROPOSED: the spec only defines what the scale sends. Change them here only.
import { toValue, type MaybeRefOrGetter } from 'vue'
import type { ScaleMeasurement } from '@/types/scale'
import { useApiGet } from './client'

/** GET /devices/{id}/measurements */
export const useScaleMeasurements = (deviceId: MaybeRefOrGetter<string>) =>
  useApiGet<ScaleMeasurement[]>(
    () => `/devices/${encodeURIComponent(toValue(deviceId))}/measurements`,
  )
