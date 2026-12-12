<script setup lang="ts">
import { useColorMode } from '@vueuse/core'

// Applies the saved (or system) theme to every page.
useColorMode()
</script>

<template>
  <RouterView />
</template>
