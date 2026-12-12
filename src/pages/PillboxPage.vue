<script setup lang="ts">
import { IconDeviceFloppy, IconInfoCircle, IconVolume } from '@tabler/icons-vue'
import { computed, ref, watch } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardAction,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { emptyCompartments, slots, useClinicStore } from '@/stores/clinic'

const clinic = useClinicStore()
const hhmm = (time: string) => time.replace(':', 'h')

// Edit a copy so nothing changes until "Enregistrer".
const draft = ref(emptyCompartments())
watch(
  () => clinic.activeId,
  (id) => (draft.value = (clinic.pills[id] ?? emptyCompartments()).map((c) => ({ ...c }))),
  { immediate: true },
)

function save() {
  if (draft.value.some((c) => !c.time || !(Number(c.delay) >= 0))) {
    clinic.notify('Renseignez une heure et un seuil positif pour chaque compartiment.')
    return
  }
  clinic.pills[clinic.activeId] = draft.value.map((c) => ({ ...c, delay: Number(c.delay) }))
  clinic.notify('Horaires enregistrés dans ce navigateur (la station n’est pas connectée).')
}

const history = computed(() => clinic.vitals?.adherence ?? [])
const doses = computed(() => history.value.flatMap(([, ...times]) => times))
const takenDoses = computed(() => doses.value.filter(Boolean).length)
</script>

<template>
  <PageHeader
    title="Gestion du Pilulier & Traitements"
    :subtitle="`3 compartiments magnétiques de ${clinic.active.name} (${clinic.active.id}) et suivi d'observance`"
  >
    <Button variant="outline" size="lg" @click="clinic.notSent('Tester l’alarme')">
      <IconVolume />Tester l'alarme LED/Buzzer
    </Button>
    <Button size="lg" type="submit" form="pill-form">
      <IconDeviceFloppy />Enregistrer les horaires
    </Button>
  </PageHeader>

  <Alert variant="muted">
    <IconInfoCircle />
    <AlertDescription>
      Détection basée sur l'ouverture magnétique du compartiment (capteurs Reed sur STATION_LAB_01).
      Alerte d'oubli déclenchée après le seuil réglé.
    </AlertDescription>
  </Alert>

  <form id="pill-form" class="grid grid-cols-1 gap-4 lg:grid-cols-3" @submit.prevent="save">
    <Card v-for="(c, i) in draft" :key="i" :class="c.name && !c.openedAt && 'border-warning-solid'">
      <CardHeader>
        <CardTitle>Compartiment {{ i + 1 }} • {{ slots[i] }}</CardTitle>
        <CardAction>
          <Badge :variant="c.openedAt ? 'success' : c.name ? 'warning' : 'neutral'">
            {{ c.openedAt ? `Ouvert à ${c.openedAt}` : c.name ? 'En attente' : 'Vide' }}
          </Badge>
        </CardAction>
      </CardHeader>
      <CardContent class="space-y-3">
        <div class="space-y-2">
          <Label :for="`med-${i}`">Médicament & dosage</Label>
          <Input :id="`med-${i}`" v-model="c.name" />
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div class="space-y-2">
            <Label :for="`time-${i}`">Heure prévue</Label>
            <Input :id="`time-${i}`" v-model="c.time" type="time" required />
          </div>
          <div class="space-y-2">
            <Label :for="`delay-${i}`">Seuil d'alerte (min)</Label>
            <Input :id="`delay-${i}`" v-model="c.delay" type="number" min="0" required />
          </div>
        </div>
      </CardContent>
      <CardFooter class="justify-between border-t text-sm text-subtle-foreground">
        Capteur Reed #{{ i + 1 }} : Fermé
        <span :class="c.openedAt ? 'text-success-foreground' : 'text-warning-foreground'">
          {{ c.openedAt ? 'LED Verte' : `Prévu à ${hhmm(c.time)}` }}
        </span>
      </CardFooter>
    </Card>
  </form>

  <div class="flex flex-wrap items-center justify-between gap-3">
    <h2 class="text-lg font-semibold">Historique d'observance (7 derniers jours)</h2>
    <Badge v-if="doses.length" variant="success" class="px-3 py-1.5">
      Taux hebdomadaire : {{ Math.round((takenDoses / doses.length) * 100) }}% ({{ takenDoses }} /
      {{ doses.length }} prises)
    </Badge>
  </div>

  <p v-if="!history.length" class="text-sm text-muted-foreground">
    Aucune prise enregistrée pour {{ clinic.active.name }}.
  </p>
  <div v-else class="overflow-hidden rounded-xl border bg-card">
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead class="px-4">Date</TableHead>
          <TableHead v-for="slot in slots" :key="slot">{{ slot }}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow v-for="[date, ...times] in history" :key="date">
          <TableCell class="px-4 py-3 font-medium">{{ date }}</TableCell>
          <TableCell v-for="(time, i) in times" :key="i">
            <Badge v-if="!time" variant="warning">Prévu</Badge>
            <Badge v-else-if="time.startsWith('+')" variant="warning">
              Retard • {{ time.slice(1) }}
            </Badge>
            <Badge v-else variant="success">Pris • {{ time }}</Badge>
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  </div>
</template>
