<script setup lang="ts">
import {
  IconBroadcast,
  IconCheck,
  IconClipboardCheck,
  IconDeviceFloppy,
  IconFingerprint,
  IconNfc,
  IconPlayerPlay,
  IconRefresh,
  IconScale,
} from '@tabler/icons-vue'
import { useIntervalFn } from '@vueuse/core'
import { computed, ref, watch } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import PatientSwitcher from '@/components/PatientSwitcher.vue'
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
import { Progress } from '@/components/ui/progress'
import {
  Stepper,
  StepperDescription,
  StepperIndicator,
  StepperItem,
  StepperTitle,
  StepperTrigger,
} from '@/components/ui/stepper'
import { bmi, fr } from '@/lib/rules'
import { useClinicStore } from '@/stores/clinic'

const clinic = useClinicStore()
const vitals = computed(() => clinic.vitals)
const evening = computed(() => clinic.pills[clinic.activeId]?.[2])

// The scan is simulated: it just counts to 10 seconds.
const seconds = ref(7)
const { pause, resume } = useIntervalFn(() => {
  if (++seconds.value >= 10) pause()
}, 1000)
const scanned = computed(() => !!vitals.value && seconds.value >= 10)

function restart() {
  seconds.value = 0
  resume()
}
watch(() => clinic.activeId, restart)

// 1 identification, 2 weighing, 3 scan, 4 report
const step = computed(() => (!vitals.value ? 2 : scanned.value ? 4 : 3))
const steps = ['Identification RFID', 'Pesée en direct', 'Scan optique 10s', 'Bilan Pré-diagnostic']
const status = (n: number) =>
  n < step.value ? 'Validée' : n === step.value ? 'En cours' : 'À venir'
</script>

<template>
  <PageHeader
    title="Mode Examen Express (Dépistage Mini-Labo)"
    subtitle="Protocole guidé lors du passage du patient sur la station centrale"
  >
    <Badge variant="info" class="px-3 py-1.5">
      <IconBroadcast />Flux télémétrique temps réel actif
    </Badge>
  </PageHeader>

  <Stepper
    :model-value="step"
    class="grid grid-cols-1 gap-3 rounded-xl border bg-card p-4 lg:grid-cols-4"
  >
    <StepperItem v-for="(title, i) in steps" :key="title" :step="i + 1">
      <!-- Progress indicator only: steps advance from the sensors, not from clicks -->
      <StepperTrigger class="pointer-events-none flex-row gap-3 p-0 text-left" tabindex="-1">
        <StepperIndicator>
          <IconCheck v-if="i + 1 < step" class="size-4" />
          <template v-else>{{ i + 1 }}</template>
        </StepperIndicator>
        <span>
          <StepperTitle class="text-sm">Étape {{ i + 1 }} • {{ status(i + 1) }}</StepperTitle>
          <StepperDescription class="text-xs">{{ title }}</StepperDescription>
        </span>
      </StepperTrigger>
    </StepperItem>
  </Stepper>

  <div class="grid grid-cols-1 gap-4 xl:grid-cols-2">
    <Card>
      <CardHeader>
        <CardTitle class="flex items-center gap-2">
          <IconNfc class="size-5 text-success-solid" aria-hidden="true" />1. Identification sur la
          station
        </CardTitle>
        <CardAction><Badge variant="success">Identifié</Badge></CardAction>
      </CardHeader>
      <CardContent class="flex-1">
        <div class="rounded-lg border bg-background p-4">
          <p class="font-heading font-semibold">
            {{ clinic.active.name }} • {{ clinic.active.age }} ans
          </p>
          <p class="font-mono text-sm text-muted-foreground">
            UID RFID : {{ clinic.active.uid }} • ID : {{ clinic.active.id }}
          </p>
          <p class="text-sm text-muted-foreground">
            {{
              clinic.wearerId === clinic.activeId
                ? `Bracelet associé : BRACELET_01${vitals ? ` (${vitals.bpm} BPM en direct)` : ''}`
                : 'Aucun bracelet associé'
            }}
          </p>
        </div>
      </CardContent>
      <CardFooter class="flex-wrap justify-between gap-3 border-t text-sm text-subtle-foreground">
        Lecteur RFID 13,56 MHz • Détection automatique
        <PatientSwitcher>
          <Button variant="outline">Changer manuellement</Button>
        </PatientSwitcher>
      </CardFooter>
    </Card>

    <Card>
      <CardHeader>
        <CardTitle class="flex items-center gap-2">
          <IconScale class="size-5 text-success-solid" aria-hidden="true" />2. Pesée en direct
          (Balance ESP-NOW)
        </CardTitle>
        <CardAction>
          <Badge :variant="vitals ? 'success' : 'warning'">
            {{ vitals ? 'Poids stabilisé' : 'En attente' }}
          </Badge>
        </CardAction>
      </CardHeader>
      <CardContent class="flex-1">
        <div
          class="flex flex-wrap items-end justify-between gap-4 rounded-lg border bg-background p-4"
        >
          <div>
            <p class="text-sm text-muted-foreground">Masse corporelle mesurée</p>
            <p>
              <span class="font-heading text-4xl font-bold">
                {{ vitals ? fr(vitals.weight) : '—' }}
              </span>
              <span class="ml-1 text-muted-foreground">kg</span>
            </p>
          </div>
          <div v-if="vitals" class="text-right">
            <p class="text-sm text-muted-foreground">IMC calculé ({{ fr(vitals.height, 2) }} m)</p>
            <p class="font-heading text-2xl font-bold text-success-foreground">
              {{ fr(bmi(vitals.weight, vitals.height)) }} (Normal)
            </p>
          </div>
        </div>
      </CardContent>
      <CardFooter class="flex-wrap justify-between gap-3 border-t text-sm text-subtle-foreground">
        {{ vitals ? 'Transmission ESP-NOW validée à 11h34' : 'Montez sur la balance' }}
        <Button variant="outline" @click="clinic.notSent('Nouvelle pesée')">
          <IconRefresh />Nouvelle pesée
        </Button>
      </CardFooter>
    </Card>

    <Card :class="step === 3 && 'border-info-solid'">
      <CardHeader>
        <CardTitle class="flex items-center gap-2">
          <IconFingerprint class="size-5 text-info-solid" aria-hidden="true" />3. Contrôle
          glycémique optique au doigt
        </CardTitle>
        <CardAction>
          <Badge variant="info">{{ vitals ? `Scan : ${seconds} / 10 s` : 'En attente' }}</Badge>
        </CardAction>
      </CardHeader>
      <CardContent class="flex-1">
        <div class="space-y-3 rounded-lg border bg-background p-4">
          <div class="flex items-center justify-between gap-4">
            <div>
              <p class="font-heading font-semibold">
                {{ scanned ? 'Acquisition terminée' : 'Acquisition spectrophotométrique' }}
              </p>
              <p class="text-sm text-muted-foreground">
                Maintenez l'index immobile sur le capteur optique
              </p>
            </div>
            <p class="font-heading text-3xl font-bold text-primary tabular-nums">
              {{ vitals ? seconds * 10 : 0 }}%
            </p>
          </div>
          <Progress :model-value="vitals ? seconds * 10 : 0" aria-label="Progression du scan" />
          <p class="text-xs text-subtle-foreground">Estimation optique d'aide au suivi</p>
        </div>
      </CardContent>
      <CardFooter class="flex-wrap justify-between gap-3 border-t text-sm text-subtle-foreground">
        Durée de calibration : 10 secondes
        <Button :disabled="!vitals" @click="restart"><IconPlayerPlay />Relancer scan 10s</Button>
      </CardFooter>
    </Card>

    <Card>
      <CardHeader>
        <CardTitle class="flex items-center gap-2">
          <IconClipboardCheck class="size-5 text-success-solid" aria-hidden="true" />4. Bilan de
          Pré-diagnostic Instantané
        </CardTitle>
        <CardAction>
          <Badge :variant="scanned ? 'success' : 'neutral'">
            {{ scanned ? 'Synthèse prête' : 'En attente' }}
          </Badge>
        </CardAction>
      </CardHeader>
      <CardContent class="flex-1">
        <div v-if="scanned && vitals" class="space-y-3 rounded-lg border bg-background p-4">
          <dl class="grid grid-cols-3 gap-3 border-b pb-3">
            <div>
              <dt class="text-sm text-muted-foreground">Fréq. Cardiaque</dt>
              <dd class="font-semibold">{{ vitals.bpm }} BPM</dd>
            </div>
            <div>
              <dt class="text-sm text-muted-foreground">Poids / IMC</dt>
              <dd class="font-semibold">
                {{ fr(vitals.weight) }} kg ({{ fr(bmi(vitals.weight, vitals.height)) }})
              </dd>
            </div>
            <div>
              <dt class="text-sm text-muted-foreground">Glycémie optique</dt>
              <dd class="font-semibold text-success-foreground">{{ fr(vitals.glucose, 2) }} g/L</dd>
            </div>
          </dl>
          <p class="text-sm">
            Recommandation : Constantes cardiovasculaires et métaboliques conformes aux objectifs.
            <template v-if="evening?.name && !evening.openedAt">
              Poursuivre le traitement du soir à {{ evening.time.replace(':', 'h') }} ({{
                evening.name
              }}).
            </template>
            Maintenir le suivi du pic cardiaque ponctuel de 14h20.
          </p>
        </div>
        <p v-else class="text-sm text-muted-foreground">
          Le bilan s'affiche à la fin du scan optique.
        </p>
      </CardContent>
      <CardFooter class="justify-end border-t">
        <Button size="lg" :disabled="!scanned" @click="clinic.notSent('Enregistrer le bilan')">
          <IconDeviceFloppy />Enregistrer dans le dossier
        </Button>
      </CardFooter>
    </Card>
  </div>
</template>
