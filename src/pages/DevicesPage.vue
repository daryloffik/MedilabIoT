<script setup lang="ts">
import { IconDeviceWatch, IconMicroscope, IconScale } from '@tabler/icons-vue'
import { computed } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useClinicStore } from '@/stores/clinic'

const clinic = useClinicStore()

const devices = computed(() => [
  {
    icon: IconDeviceWatch,
    name: 'Bracelet Intelligent',
    id: 'BRACELET_01 • BLE 5.0',
    status: 'Connecté',
    stats: [
      ['Porteur actif', clinic.wearer?.name ?? 'Aucun'],
      ['Batterie', '84%'],
      ['Signal RSSI', '-58 dBm'],
      ['Firmware', 'v1.8.3'],
    ],
    about: 'Capteurs : PPG optique continu (100 Hz) et accéléromètre 3 axes.',
    since: 'Sync : il y a 1 min',
    action: 'Synchroniser',
  },
  {
    icon: IconScale,
    name: 'Balance Connectée',
    id: 'BALANCE_ESP_01 • ESP-NOW',
    status: 'En veille prêt',
    stats: [
      ['Dernière mesure', '68,5 kg'],
      ['Batterie', '76%'],
      ['Signal ESP-NOW', '-62 dBm'],
      ['Firmware', 'v1.2.0'],
    ],
    about: '4 jauges de contrainte HX711, réveil automatique par pression.',
    since: 'Pesée : 07h48',
    action: 'Tarer à distance',
  },
  {
    icon: IconMicroscope,
    name: 'Station Mini-Labo',
    id: 'STATION_LAB_01 • Wi-Fi',
    status: 'En ligne',
    stats: [
      ['Alimentation', 'Secteur 5V'],
      ['Latence API', '18 ms'],
      ['Signal Wi-Fi', '-44 dBm'],
      ['Firmware', 'v2.4.1'],
    ],
    about: 'Modules : capteur optique, lecteur RFID 13,56 MHz, 3 capteurs Reed.',
    since: 'Uptime : 14j 06h',
    action: 'Diagnostiquer',
  },
])

const log = [
  ['11h35:12', 'BRACELET_01', 'BLE GATT', 'Paquet télémétrique BPM (76) routé vers PAT-01', 12],
  ['11h34:05', 'STATION_LAB_01', 'Wi-Fi / MQTT', 'Lecture badge RFID A4:9F:12:8B confirmée', 18],
  [
    '07h48:20',
    'BALANCE_ESP_01',
    'ESP-NOW',
    'Trame poids stabilisé (68,5 kg) reçue par la station',
    9,
  ],
] as const
</script>

<template>
  <PageHeader
    title="État du Matériel IoT (Système)"
    subtitle="Supervision de la connectivité BLE, ESP-NOW et Wi-Fi des trois dispositifs"
  >
    <Badge variant="success" class="px-3 py-1.5">
      <span class="size-2 rounded-full bg-success-solid" />3 / 3 dispositifs opérationnels
    </Badge>
  </PageHeader>

  <div class="grid grid-cols-1 gap-4 lg:grid-cols-3">
    <Card v-for="device in devices" :key="device.id">
      <CardHeader>
        <component :is="device.icon" class="mb-1 size-7 text-primary" aria-hidden="true" />
        <CardTitle>{{ device.name }}</CardTitle>
        <CardDescription class="font-mono text-xs">{{ device.id }}</CardDescription>
        <CardAction
          ><Badge variant="success">{{ device.status }}</Badge></CardAction
        >
      </CardHeader>
      <CardContent class="flex-1 space-y-4">
        <dl class="grid grid-cols-2 gap-3 rounded-lg border bg-background p-4">
          <div v-for="[term, value] in device.stats" :key="term">
            <dt class="text-sm text-muted-foreground">{{ term }}</dt>
            <dd class="font-semibold">{{ value }}</dd>
          </div>
        </dl>
        <p class="text-sm text-muted-foreground">{{ device.about }}</p>
      </CardContent>
      <CardFooter class="flex-wrap justify-between gap-3 border-t text-sm text-subtle-foreground">
        {{ device.since }}
        <Button variant="outline" @click="clinic.notSent(device.action)">{{
          device.action
        }}</Button>
      </CardFooter>
    </Card>
  </div>

  <h2 class="text-lg font-semibold">Journal de télémétrie matérielle</h2>
  <div class="overflow-hidden rounded-xl border bg-card">
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead class="px-4">Heure</TableHead>
          <TableHead>Dispositif</TableHead>
          <TableHead>Protocole</TableHead>
          <TableHead>Événement système</TableHead>
          <TableHead>Statut</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow v-for="[time, device, protocol, event, ms] in log" :key="time">
          <TableCell class="px-4 py-3 font-mono">{{ time }}</TableCell>
          <TableCell class="font-mono">{{ device }}</TableCell>
          <TableCell class="text-muted-foreground">{{ protocol }}</TableCell>
          <TableCell class="min-w-64 whitespace-normal">{{ event }}</TableCell>
          <TableCell
            ><Badge variant="success">OK ({{ ms }} ms)</Badge></TableCell
          >
        </TableRow>
      </TableBody>
    </Table>
  </div>
</template>
