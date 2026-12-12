<script setup lang="ts">
import { IconBell, IconChevronDown, IconFileTypePdf } from '@tabler/icons-vue'
import { RouterLink } from 'vue-router'
import PatientSwitcher from '@/components/PatientSwitcher.vue'
import ThemeToggle from '@/components/ThemeToggle.vue'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { useClinicStore } from '@/stores/clinic'

const clinic = useClinicStore()
const initials = (name: string) =>
  name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)

// shortcut: the PDF is the browser's "Save as PDF" print dialog, not a server-made report.
const exportPdf = () => window.print()
</script>

<template>
  <header class="flex flex-col gap-3 border-b bg-card px-4 py-3 md:px-6 print:hidden">
    <div class="flex items-center gap-3">
      <SidebarTrigger class="size-10" aria-label="Afficher ou masquer le menu" />
      <PatientSwitcher>
        <button
          type="button"
          class="flex min-w-0 items-center gap-3 rounded-xl border bg-muted px-3 py-2 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <Avatar class="size-10">
            <AvatarFallback class="bg-card">{{ initials(clinic.active.name) }}</AvatarFallback>
          </Avatar>
          <span class="min-w-0">
            <span class="flex flex-wrap items-center gap-x-3">
              <span class="font-heading font-semibold">
                {{ clinic.active.name }}, {{ clinic.active.age }} ans
              </span>
              <Badge variant="outline" class="hidden bg-card font-mono sm:inline-flex">
                {{ clinic.active.id }} • {{ clinic.active.uid }}
              </Badge>
            </span>
            <span class="flex items-center gap-1.5 text-xs text-success-foreground">
              <span class="size-2 rounded-full bg-success-solid" />
              {{ clinic.manualSelection ? 'Sélection manuelle' : 'Session active via Badge RFID' }}
            </span>
          </span>
          <IconChevronDown class="size-4 shrink-0" aria-hidden="true" />
        </button>
      </PatientSwitcher>
    </div>
    <div class="flex flex-wrap items-center gap-3">
      <Badge variant="success" class="hidden px-3 py-1.5 sm:inline-flex">
        <span class="size-2 rounded-full bg-success-solid" />Bracelet BLE (BRACELET_01 • 84%)
      </Badge>
      <Badge variant="success" class="hidden px-3 py-1.5 sm:inline-flex">
        <span class="size-2 rounded-full bg-success-solid" />Station Mini-Labo : En ligne
      </Badge>
      <Badge variant="success" class="hidden px-3 py-1.5 sm:inline-flex">
        <span class="size-2 rounded-full bg-success-solid" />Balance : En veille prêt
      </Badge>
      <Button variant="outline" size="icon-lg" class="relative" as-child>
        <RouterLink to="/alertes" :aria-label="`Alertes : ${clinic.openAlerts.length} à vérifier`">
          <IconBell />
          <Badge
            v-if="clinic.openAlerts.length"
            variant="destructive"
            class="absolute -top-2 -right-2 px-1.5"
          >
            {{ clinic.openAlerts.length }}
          </Badge>
        </RouterLink>
      </Button>
      <ThemeToggle />
      <Button size="lg" @click="exportPdf"><IconFileTypePdf />Exporter le bilan PDF</Button>
    </div>
  </header>
</template>
