<script setup lang="ts">
import { IconDeviceWatch, IconDroplet, IconPill } from '@tabler/icons-vue'
import PageHeader from '@/components/PageHeader.vue'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useAuthStore } from '@/stores/auth'
import { useClinicStore } from '@/stores/clinic'

const clinic = useClinicStore()
const auth = useAuthStore()

const sources = {
  bracelet: { label: 'BRACELET_01 (BLE)', icon: IconDeviceWatch, color: 'text-info-solid' },
  pillbox: { label: 'Pilulier (Capteur Reed)', icon: IconPill, color: 'text-warning-solid' },
  station: { label: 'Station Mini-Labo (Optique)', icon: IconDroplet, color: 'text-info-solid' },
}
</script>

<template>
  <PageHeader
    title="Journal des Alertes & Anomalies Croisées"
    subtitle="Historique chronologique du Bracelet Intelligent et de la Station Mini-Labo"
  >
    <Badge :variant="clinic.openAlerts.length ? 'danger' : 'success'" class="px-3 py-1.5">
      <span
        class="size-2 rounded-full"
        :class="clinic.openAlerts.length ? 'bg-danger-solid' : 'bg-success-solid'"
      />
      {{
        clinic.openAlerts.length ? `${clinic.openAlerts.length} à vérifier` : 'Tout est acquitté'
      }}
    </Badge>
  </PageHeader>

  <div class="overflow-hidden rounded-xl border bg-card">
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead class="px-4">Horodatage</TableHead>
          <TableHead>Patient</TableHead>
          <TableHead>Source IoT</TableHead>
          <TableHead>Anomalie détectée</TableHead>
          <TableHead>Statut</TableHead>
          <TableHead class="pr-4 text-right">Action</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow v-for="alert in clinic.alerts" :key="alert.id">
          <TableCell class="px-4 py-4 font-mono">{{ alert.at }}</TableCell>
          <TableCell class="font-heading font-semibold">
            {{ clinic.findPatient(alert.patientId)?.name }} ({{ alert.patientId }})
          </TableCell>
          <TableCell>
            <span class="flex items-center gap-2 text-muted-foreground">
              <component
                :is="sources[alert.source].icon"
                class="size-5"
                :class="sources[alert.source].color"
                aria-hidden="true"
              />
              {{ sources[alert.source].label }}
            </span>
          </TableCell>
          <TableCell class="min-w-64 whitespace-normal">
            <p class="font-medium">{{ alert.title }}</p>
            <p class="text-muted-foreground">{{ alert.detail }}</p>
          </TableCell>
          <TableCell>
            <Badge :variant="alert.ackBy ? 'success' : alert.level">
              {{ alert.ackBy ? 'Acquittée' : 'À vérifier' }}
            </Badge>
          </TableCell>
          <TableCell class="pr-4 text-right">
            <span v-if="alert.ackBy" class="text-muted-foreground">{{ alert.ackBy }}</span>
            <Button v-else size="sm" @click="clinic.acknowledge(alert.id, auth.user)">
              Acquitter <span class="sr-only">: {{ alert.title }}</span>
            </Button>
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  </div>
</template>
