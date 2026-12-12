<script setup lang="ts">
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useClinicStore } from '@/stores/clinic'

const clinic = useClinicStore()
</script>

<template>
  <DropdownMenu>
    <DropdownMenuTrigger as-child>
      <slot />
    </DropdownMenuTrigger>
    <DropdownMenuContent align="start" class="min-w-60">
      <DropdownMenuLabel>Patient actif</DropdownMenuLabel>
      <DropdownMenuRadioGroup
        :model-value="clinic.activeId"
        @update:model-value="clinic.select(String($event))"
      >
        <DropdownMenuRadioItem v-for="p in clinic.patients" :key="p.id" :value="p.id">
          {{ p.name }} <span class="ml-auto font-mono text-xs">{{ p.id }}</span>
        </DropdownMenuRadioItem>
      </DropdownMenuRadioGroup>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
