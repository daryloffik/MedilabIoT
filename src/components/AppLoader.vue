<script setup lang="ts">
// Use for any wait on data: <AppLoader v-if="isFetching" label="Chargement des pesées…" />
import { Spinner } from '@/components/ui/spinner'

withDefaults(defineProps<{ label?: string }>(), { label: 'Chargement…' })
</script>

<template>
  <div
    role="status"
    class="flex items-center justify-center gap-3 p-6 text-sm text-muted-foreground"
  >
    <Spinner class="size-5 text-info-solid" aria-hidden="true" />
    {{ label }}
  </div>
</template>
