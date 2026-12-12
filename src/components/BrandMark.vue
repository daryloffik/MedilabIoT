<script setup lang="ts">
import { IconHeartbeat } from '@tabler/icons-vue'
</script>

<template>
  <div class="flex items-center gap-3">
    <div class="grid size-10 place-items-center rounded-lg bg-primary text-primary-foreground">
      <IconHeartbeat class="size-6" aria-hidden="true" />
    </div>
    <div>
      <p class="font-heading text-lg leading-tight font-bold text-foreground">MediLab IoT</p>
      <p class="text-xs text-muted-foreground">Télésurveillance Médicale</p>
    </div>
  </div>
</template>
