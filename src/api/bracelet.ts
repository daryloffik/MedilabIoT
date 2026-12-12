// Endpoints are PROPOSED: the spec only defines the bracelet <-> API exchange. Change them here only.
import { computed, toValue, type MaybeRefOrGetter } from 'vue'
import type { BraceletProfile, BraceletProfileUpdate, BraceletReading } from '@/types/bracelet'
import { useApi, useApiGet } from './client'

const device = (id: MaybeRefOrGetter<string>) => `/devices/${encodeURIComponent(toValue(id))}`

/** GET /devices/{id}/readings/latest */
export const useLatestBraceletReading = (deviceId: MaybeRefOrGetter<string>) =>
  useApiGet<BraceletReading>(() => `${device(deviceId)}/readings/latest`)

/** GET /devices/{id}/profile */
export const useBraceletProfile = (deviceId: MaybeRefOrGetter<string>) =>
  useApiGet<BraceletProfile>(() => `${device(deviceId)}/profile`)

/**
 * PUT /devices/{id}/profile. Nothing is sent until you call execute().
 * Check apiConfigured and error before telling the user it was saved.
 */
export const useSaveBraceletProfile = (
  deviceId: MaybeRefOrGetter<string>,
  body: MaybeRefOrGetter<BraceletProfileUpdate>,
) =>
  useApi(
    computed(() => `${device(deviceId)}/profile`),
    { immediate: false },
  )
    .put(body)
    .json<BraceletProfile>()
