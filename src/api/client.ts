// The single place that knows how to talk to the server. Set VITE_API_URL in .env.local.
import { createFetch } from '@vueuse/core'
import { computed, watch } from 'vue'

export const apiBaseUrl = import.meta.env.VITE_API_URL?.replace(/\/+$/, '') ?? ''
export const apiConfigured = apiBaseUrl !== ''

export const useApi = createFetch({
  baseUrl: apiBaseUrl,
  options: {
    timeout: 10_000,
    beforeFetch({ cancel }) {
      // No server yet: send nothing, instead of hitting the Vite dev server.
      if (!apiConfigured) cancel()
      // When real login exists, add the Authorization header here.
    },
  },
  fetchOptions: { headers: { Accept: 'application/json' } },
})

/**
 * Reactive GET. Refetches when the path changes.
 * useFetch keeps the previous response while loading the next URL and after a network error, so it
 * is cleared here: otherwise one patient's readings could show under another patient's name.
 */
export function useApiGet<T>(path: () => string) {
  const url = computed(path)
  const request = useApi(url, { refetch: true }).get().json<T>()
  watch(url, () => (request.data.value = null), { flush: 'sync' })
  return request
}
