<script setup lang="ts">
import { IconArrowsExchange, IconDeviceWatch, IconNfc, IconUserPlus } from '@tabler/icons-vue'
import { reactive, ref, useTemplateRef } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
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
import { parseNameAge } from '@/lib/rules'
import { useClinicStore } from '@/stores/clinic'

const clinic = useClinicStore()
const form = reactive({ identity: '', condition: '', uid: '' })
const error = ref('')
const formElement = useTemplateRef('formElement')

const focusForm = () => formElement.value?.querySelector('input')?.focus()

// No reader connected: make up a UID so enrolment can be tried.
function scan() {
  const bytes = crypto.getRandomValues(new Uint8Array(4))
  form.uid = [...bytes].map((b) => b.toString(16).padStart(2, '0').toUpperCase()).join(':')
  clinic.notify('Mode démo : UID simulé, aucun lecteur RFID connecté.')
}

function submit() {
  const identity = parseNameAge(form.identity)
  if (!identity) error.value = 'Nom et âge : suivez le format « Claire Moreau, 61 ans ».'
  else if (!form.condition.trim()) error.value = 'Indiquez la pathologie suivie.'
  else if (!form.uid) error.value = 'Scannez le badge RFID du patient.'
  else if (clinic.patients.some((p) => p.uid === form.uid))
    error.value = 'Ce badge est déjà attribué. Scannez-en un autre.'
  else {
    clinic.enroll({ ...identity, condition: form.condition.trim(), uid: form.uid })
    Object.assign(form, { identity: '', condition: '', uid: '' })
    error.value = ''
    clinic.notify(`${identity.name} a été enrôlé.`)
  }
}
</script>

<template>
  <PageHeader
    title="Dossiers Patients & Enrôlement Matériel"
    subtitle="Gestion multi-utilisateurs, badges RFID et routage du bracelet partagé"
  >
    <Button size="lg" @click="focusForm"><IconUserPlus />Enrôler un nouveau patient</Button>
  </PageHeader>

  <Alert variant="info" class="p-5">
    <IconDeviceWatch />
    <AlertTitle class="line-clamp-none">
      <span class="font-mono">BRACELET_01</span> — Actuellement attribué à :
      {{ clinic.wearer?.name ?? 'personne' }}
    </AlertTitle>
    <AlertDescription>
      <p>
        Routage automatique actif : les pulsations BPM et données d'accéléromètre du bracelet sont
        enregistrées uniquement dans le dossier du porteur actif, pour éviter tout mélange de
        données.
      </p>
      <Badge variant="success" class="mt-2">
        <span class="size-2 rounded-full bg-success-solid" />Batterie 84% • BLE connecté
      </Badge>
    </AlertDescription>
  </Alert>

  <div class="overflow-hidden rounded-xl border bg-card">
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead class="px-4">Patient</TableHead>
          <TableHead>Pathologie</TableHead>
          <TableHead>Badge RFID</TableHead>
          <TableHead>Statut Bracelet</TableHead>
          <TableHead>Dernière mesure</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow v-for="p in clinic.patients" :key="p.id">
          <TableCell class="px-4 py-3">
            <p class="font-heading font-semibold">{{ p.name }}, {{ p.age }} ans</p>
            <p class="font-mono text-xs text-muted-foreground">ID : {{ p.id }}</p>
          </TableCell>
          <TableCell class="min-w-40 whitespace-normal">{{ p.condition }}</TableCell>
          <TableCell
            ><Badge variant="neutral" class="font-mono">{{ p.uid }}</Badge></TableCell
          >
          <TableCell>
            <Badge v-if="p.id === clinic.wearerId" variant="success">
              <span class="size-2 rounded-full bg-success-solid" />Porté actuellement
            </Badge>
            <Button v-else variant="outline" size="sm" @click="clinic.wearerId = p.id">
              <IconArrowsExchange />Attribuer le bracelet actif
              <span class="sr-only">à {{ p.name }}</span>
            </Button>
          </TableCell>
          <TableCell class="text-muted-foreground">{{ p.lastMeasure }}</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  </div>

  <Card>
    <CardHeader>
      <CardTitle>Enrôler un nouveau patient & associer un badge RFID</CardTitle>
      <CardDescription>
        Posez la carte RFID vierge sur la station Mini-Labo pour lire son UID
      </CardDescription>
    </CardHeader>
    <CardContent>
      <form ref="formElement" class="space-y-4" novalidate @submit.prevent="submit">
        <Alert v-if="error" variant="danger">
          <AlertDescription>{{ error }}</AlertDescription>
        </Alert>
        <div class="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div class="space-y-2">
            <Label for="identity">Nom complet & Âge</Label>
            <Input
              id="identity"
              v-model="form.identity"
              placeholder="Ex. : Claire Moreau, 61 ans"
            />
          </div>
          <div class="space-y-2">
            <Label for="condition">Pathologie suivie</Label>
            <Input
              id="condition"
              v-model="form.condition"
              placeholder="Ex. : Suivi glycémique & tension"
            />
          </div>
          <div class="space-y-2">
            <Label for="uid">UID Badge RFID attribué</Label>
            <div class="flex gap-3">
              <Input
                id="uid"
                :model-value="form.uid"
                class="font-mono"
                placeholder="En attente"
                readonly
              />
              <Button type="button" @click="scan"><IconNfc />Scanner badge RFID</Button>
            </div>
          </div>
        </div>
        <Button type="submit" variant="outline">Enregistrer le patient</Button>
      </form>
    </CardContent>
  </Card>
</template>
