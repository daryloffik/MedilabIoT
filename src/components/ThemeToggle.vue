<script setup lang="ts">
import { IconMoon, IconSun } from '@tabler/icons-vue'
import { useColorMode } from '@vueuse/core'
import { Button } from '@/components/ui/button'

const mode = useColorMode()
</script>

<template>
  <Button
    variant="outline"
    size="icon-lg"
    :aria-label="mode === 'dark' ? 'Passer en mode clair' : 'Passer en mode sombre'"
    @click="mode = mode === 'dark' ? 'light' : 'dark'"
  >
    <IconSun v-if="mode === 'dark'" />
    <IconMoon v-else />
  </Button>
</template>
