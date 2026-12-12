<script setup lang="ts">
import {
  IconAlertTriangle,
  IconBellRinging,
  IconCircleCheck,
  IconClock,
  IconDroplet,
  IconHeart,
  IconInfoCircle,
  IconPill,
  IconRefresh,
  IconRosetteDiscountCheck,
  IconScale,
  IconVolume,
  IconWalk,
} from '@tabler/icons-vue'
import { computed, ref } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import TrendChart from '@/components/TrendChart.vue'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { bmi, fr } from '@/lib/rules'
import { slots, useClinicStore } from '@/stores/clinic'

const clinic = useClinicStore()
const vitals = computed(() => clinic.vitals)
const compartments = computed(() => clinic.pills[clinic.activeId] ?? [])
const taken = computed(() => compartments.value.filter((c) => c.openedAt).length)
const hhmm = (time: string) => time.replace(':', 'h')
const period = ref('7')
// The reminder follows the saved schedule; hidden once the evening dose is taken or if empty.
const evening = computed(() => compartments.value[2])

const hours = ['00h', '02h', '04h', '06h', '08h', '10h', '12h', '14h20', '16h', '18h', '20h', '22h']
const days = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Auj.']
const activity = [
  { from: 3.5, to: 5.5, label: 'Marche' },
  { from: 8.5, to: 9.5, label: 'Effort' },
]
</script>

<template>
  <PageHeader
    title="Tableau de Bord Patient"
    :subtitle="`Suivi multi-capteurs de ${clinic.active.name} (ID : ${clinic.active.id}) — ${clinic.active.condition}`"
  />

  <Card v-if="!vitals">
    <CardHeader>
      <CardTitle>Pas encore de mesures pour {{ clinic.active.name }}</CardTitle>
      <CardDescription>
        Dernière valeur connue : {{ clinic.active.lastMeasure }}. Attribuez le bracelet ou passez le
        patient sur la station pour alimenter le tableau de bord.
      </CardDescription>
    </CardHeader>
  </Card>

  <template v-else>
    <p class="flex items-center gap-2 text-sm text-muted-foreground">
      <IconRefresh class="size-4 text-success-solid" aria-hidden="true" />
      Dernière synchronisation globale : il y a 1 min
    </p>

    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Card>
        <CardHeader>
          <CardTitle class="flex items-center gap-2">
            <IconHeart class="size-5 text-info-solid" aria-hidden="true" />Fréquence Cardiaque
          </CardTitle>
          <CardAction><Badge variant="success">Normal</Badge></CardAction>
        </CardHeader>
        <CardContent class="flex flex-1 items-end justify-between gap-3">
          <p>
            <span class="font-heading text-4xl font-bold">{{ vitals.bpm }}</span>
            <span class="ml-1 text-muted-foreground">BPM au repos</span>
          </p>
          <svg viewBox="0 0 120 32" class="h-8 w-24 text-info-solid" aria-hidden="true">
            <polyline
              points="0,18 22,18 28,10 34,22 40,16 48,18 54,2 60,30 66,12 74,18 90,18 98,13 106,18 120,18"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            />
          </svg>
        </CardContent>
        <CardFooter class="border-t text-xs text-subtle-foreground">
          Synchronisé il y a 1 min via BRACELET_01
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle class="flex items-center gap-2">
            <IconScale class="size-5 text-success-solid" aria-hidden="true" />Poids & IMC
          </CardTitle>
          <CardAction>
            <Badge variant="success">IMC {{ fr(bmi(vitals.weight, vitals.height)) }}</Badge>
          </CardAction>
        </CardHeader>
        <CardContent class="flex-1">
          <p>
            <span class="font-heading text-4xl font-bold">{{ fr(vitals.weight) }}</span>
            <span class="ml-1 text-muted-foreground">kg</span>
          </p>
          <p class="text-sm text-success-foreground">Normal • Variation -0,4 kg cette semaine</p>
        </CardContent>
        <CardFooter class="border-t text-xs text-subtle-foreground">
          Balance ESP-NOW • Mesure ce matin 07h48
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle class="flex items-center gap-2">
            <IconDroplet class="size-5 text-info-solid" aria-hidden="true" />Glycémie Estimée
          </CardTitle>
          <CardAction><Badge variant="success">À jeun</Badge></CardAction>
        </CardHeader>
        <CardContent class="flex-1">
          <p>
            <span class="font-heading text-4xl font-bold">{{ fr(vitals.glucose, 2) }}</span>
            <span class="ml-1 text-muted-foreground">g/L</span>
          </p>
          <p class="text-sm text-muted-foreground">Statut : Normal (cible 0,70–1,10 g/L)</p>
        </CardContent>
        <CardFooter class="border-t text-xs text-subtle-foreground">
          Estimation optique d'aide au suivi
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle class="flex items-center gap-2">
            <IconPill class="size-5 text-success-solid" aria-hidden="true" />Observance du Jour
          </CardTitle>
          <CardAction
            ><Badge variant="info">{{ taken }} / 3 prises</Badge></CardAction
          >
        </CardHeader>
        <CardContent class="flex-1">
          <ul class="space-y-2 text-sm">
            <li v-for="(c, i) in compartments" :key="i" class="flex justify-between gap-2">
              {{ slots[i] }} :
              {{ c.openedAt ? `Pris à ${c.openedAt}` : `Prévu à ${hhmm(c.time)}` }}
              <IconCircleCheck v-if="c.openedAt" class="size-5 shrink-0 text-success-solid" />
              <IconClock v-else class="size-5 shrink-0 text-warning-solid" />
            </li>
          </ul>
        </CardContent>
        <CardFooter class="border-t text-xs text-subtle-foreground">
          Pilulier connecté • Station Mini-Labo
        </CardFooter>
      </Card>
    </div>

    <div class="grid grid-cols-1 gap-4 xl:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Rythme Cardiaque 24h & Activité</CardTitle>
          <CardDescription>
            Courbe BPM (BRACELET_01) croisée avec l'accéléromètre. Point rouge : alerte.
          </CardDescription>
        </CardHeader>
        <CardContent class="space-y-4">
          <Alert variant="danger">
            <IconAlertTriangle />
            <AlertDescription>
              Pic à 118 BPM au repos détecté à 14h20 — Vérification recommandée
            </AlertDescription>
          </Alert>
          <TrendChart
            :values="vitals.bpm24h"
            :labels="hours"
            label="BPM"
            color="var(--chart-1)"
            :y-domain="[40, 130]"
            :alert-above="100"
            :spans="activity"
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Évolution Poids & Glycémie</CardTitle>
          <CardDescription>La bande verte marque le seuil normal de glycémie.</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs v-model="period">
            <TabsList aria-label="Période">
              <TabsTrigger value="7">7 jours</TabsTrigger>
              <TabsTrigger value="30">30 jours</TabsTrigger>
            </TabsList>
            <TabsContent value="7" class="space-y-4 pt-2">
              <p class="text-sm font-medium">Glycémie (g/L)</p>
              <TrendChart
                :values="vitals.glucose7d"
                :labels="days"
                label="Glycémie (g/L)"
                color="var(--chart-2)"
                :y-domain="[0.5, 1.4]"
                :digits="1"
                :normal="[0.7, 1.1]"
              />
              <p class="text-sm font-medium">Poids (kg)</p>
              <TrendChart
                :values="vitals.weight7d"
                :labels="days"
                label="Poids (kg)"
                color="var(--chart-1)"
                :y-domain="[67, 70]"
                :digits="1"
              />
            </TabsContent>
            <TabsContent value="30" class="py-8 text-sm text-muted-foreground">
              Pas encore 30 jours de mesures.
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Pilulier Intelligent à 3 Compartiments</CardTitle>
          <CardDescription>Capteurs magnétiques Reed sur la station Mini-Labo</CardDescription>
          <CardAction><Badge variant="success">Connecté</Badge></CardAction>
        </CardHeader>
        <CardContent class="space-y-4">
          <ul class="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <li
              v-for="(c, i) in compartments"
              :key="i"
              class="flex flex-col gap-1 rounded-lg border p-4 text-sm"
              :class="
                c.openedAt
                  ? 'bg-background'
                  : 'border-warning-solid bg-warning text-warning-foreground'
              "
            >
              <span class="flex justify-between font-semibold">
                {{ i + 1 }} • {{ slots[i] }}
                <IconCircleCheck v-if="c.openedAt" class="size-5 text-success-solid" />
                <IconClock v-else class="size-5" />
              </span>
              <span class="font-heading text-base font-semibold">{{ c.name || 'Vide' }}</span>
              <span>Prévu : {{ hhmm(c.time) }}</span>
              <span class="mt-2 border-t pt-2">
                {{ c.openedAt ? `Couvercle ouvert à ${c.openedAt}` : 'Capteur Reed : En attente' }}
              </span>
            </li>
          </ul>
          <Alert variant="muted">
            <IconInfoCircle />
            <AlertDescription>
              Détection basée sur l'ouverture magnétique du compartiment.
            </AlertDescription>
          </Alert>
        </CardContent>
        <CardFooter class="justify-end border-t">
          <Button variant="outline" @click="clinic.notSent('Tester l’alarme')">
            <IconVolume />Tester l'alarme LED/Buzzer
          </Button>
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recommandations Personnalisées</CardTitle>
          <CardDescription>Générées par croisement des capteurs</CardDescription>
        </CardHeader>
        <CardContent class="space-y-3">
          <Alert variant="muted">
            <IconRosetteDiscountCheck />
            <AlertTitle class="line-clamp-none text-foreground">
              Corrélation Cœur / Repos : Stable
            </AlertTitle>
            <AlertDescription>
              Aucune anomalie critique détectée depuis 14h20. Le rythme actuel (76 BPM) est revenu
              dans la plage de repos habituelle.
            </AlertDescription>
          </Alert>
          <Alert variant="muted">
            <IconWalk />
            <AlertTitle class="line-clamp-none text-foreground">
              Hydratation & Activité Physique
            </AlertTitle>
            <AlertDescription>
              32 min de marche enregistrées ce matin. Maintenir une hydratation régulière (1,5
              L/jour) pour accompagner la glycémie optique stable à 1,08 g/L.
            </AlertDescription>
          </Alert>
          <Alert v-if="evening?.name && !evening.openedAt" variant="warning">
            <IconBellRinging />
            <AlertTitle class="line-clamp-none">
              Rappel prise du soir à {{ hhmm(evening.time) }}
            </AlertTitle>
            <AlertDescription>
              Compartiment 3 ({{ evening.name }}). La LED orange de la station s'allumera
              automatiquement à l'échéance.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    </div>
  </template>
</template>
