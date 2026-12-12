import { useStorage, useTimeoutFn } from '@vueuse/core'
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

export interface Patient {
  id: string
  name: string
  age: number
  uid: string
  condition: string
  lastMeasure: string
}

export interface Compartment {
  name: string
  time: string
  delay: number
  openedAt: string
}

export interface ClinicAlert {
  id: number
  patientId: string
  at: string
  level: 'danger' | 'warning'
  source: 'bracelet' | 'pillbox' | 'station'
  title: string
  detail: string
  ackBy: string
}

export const slots = ['Matin', 'Midi', 'Soir'] as const

export const emptyCompartments = (): Compartment[] =>
  ['08:00', '13:00', '20:00'].map((time) => ({ name: '', time, delay: 15, openedAt: '' }))

// Mock data from the design mock-ups. Only PAT-01 has sensor history.
export const demoVitals = {
  'PAT-01': {
    bpm: 76,
    weight: 68.5,
    height: 1.72,
    glucose: 1.08,
    bpm24h: [62, 60, 63, 65, 84, 80, 68, 118, 72, 98, 69, 67],
    glucose7d: [0.9, 0.96, 0.86, 1.04, 0.95, 1.01, 1.08],
    weight7d: [68.9, 68.8, 68.75, 68.7, 68.6, 68.55, 68.5],
    // [date, morning, noon, evening]; "" = not taken yet, "+" prefix = late
    adherence: [
      ["Aujourd'hui", '08h02', '13h05', ''],
      ['Hier (30 nov.)', '08h04', '13h01', '+20h18'],
      ['Sam. 29 nov.', '08h00', '13h09', '20h03'],
      ['Ven. 28 nov.', '07h58', '13h02', '20h01'],
      ['Jeu. 27 nov.', '08h01', '13h04', '20h02'],
      ['Mer. 26 nov.', '08h03', '12h58', '20h00'],
      ['Mar. 25 nov.', '07h59', '13h03', '20h04'],
    ] as const,
  },
}

const seedPatients: Patient[] = [
  {
    id: 'PAT-01',
    name: 'Marie Laurent',
    age: 54,
    uid: 'A4:9F:12:8B',
    condition: 'Diabète léger & suivi cardiaque',
    lastMeasure: '76 BPM • Il y a 1 min',
  },
  {
    id: 'PAT-02',
    name: 'Jean Dupont',
    age: 67,
    uid: 'C8:3E:71:04',
    condition: 'Diabète type 2 & HTA',
    lastMeasure: '1,42 g/L • Hier 18h15',
  },
  {
    id: 'PAT-03',
    name: 'Sophie Bernard',
    age: 42,
    uid: 'F2:1A:90:5C',
    condition: 'Suivi arythmie sinusale',
    lastMeasure: '64 BPM • Il y a 3 j',
  },
]

const seedAlerts: ClinicAlert[] = [
  {
    id: 1,
    patientId: 'PAT-01',
    at: 'Auj. 14h20',
    level: 'danger',
    source: 'bracelet',
    title: 'Tachycardie au repos : pic à 118 BPM',
    detail: 'Accéléromètre immobile pendant 12 min',
    ackBy: '',
  },
  {
    id: 2,
    patientId: 'PAT-01',
    at: 'Hier 20h15',
    level: 'warning',
    source: 'pillbox',
    title: "Oubli d'ouverture du compartiment Soir (+15 min)",
    detail: 'Alarme LED/Buzzer déclenchée sur la station • Ouvert à 20h18',
    ackBy: '',
  },
  {
    id: 3,
    patientId: 'PAT-02',
    at: 'Hier 18h15',
    level: 'warning',
    source: 'station',
    title: 'Hyperglycémie estimée : 1,42 g/L',
    detail: 'Mesure post-prandiale • Contrôle capillaire conseillé',
    ackBy: '',
  },
  {
    id: 4,
    patientId: 'PAT-03',
    at: '29 nov. 09h10',
    level: 'warning',
    source: 'bracelet',
    title: 'Variabilité sinusale brève (104 BPM)',
    detail: "Corrélée à une montée d'escalier détectée",
    ackBy: 'Dr. Martin • 29 nov.',
  },
]

// shortcut: state lives in this browser's localStorage, move it to the API once one exists.
export const useClinicStore = defineStore('clinic', () => {
  const patients = useStorage('medilab:patients', seedPatients)
  const alerts = useStorage('medilab:alerts', seedAlerts)
  const activeId = useStorage('medilab:active', 'PAT-01')
  const wearerId = useStorage('medilab:wearer', 'PAT-01')
  const pills = useStorage<Record<string, Compartment[]>>('medilab:pills', {
    'PAT-01': [
      { name: 'Metformine 500 mg', time: '08:00', delay: 15, openedAt: '08h02' },
      { name: 'Bisoprolol 2,5 mg', time: '13:00', delay: 15, openedAt: '13h05' },
      { name: 'Atorvastatine 20 mg', time: '20:00', delay: 15, openedAt: '' },
    ],
  })
  const manualSelection = ref(false)

  const findPatient = (id: string) => patients.value.find((p) => p.id === id)
  const active = computed(() => findPatient(activeId.value) ?? patients.value[0]!)
  const wearer = computed(() => findPatient(wearerId.value))
  const vitals = computed(() => demoVitals[active.value.id as keyof typeof demoVitals])
  const openAlerts = computed(() => alerts.value.filter((a) => !a.ackBy))

  function select(id: string) {
    activeId.value = id
    manualSelection.value = true
  }

  function acknowledge(id: number, by: string) {
    const alert = alerts.value.find((a) => a.id === id)
    if (alert) alert.ackBy = `${by} • Aujourd'hui`
  }

  function enroll(data: Pick<Patient, 'name' | 'age' | 'uid' | 'condition'>) {
    const next = Math.max(0, ...patients.value.map((p) => Number(p.id.slice(4)))) + 1
    const id = `PAT-${String(next).padStart(2, '0')}`
    patients.value.push({ ...data, id, lastMeasure: 'Aucune mesure' })
  }

  const notice = ref('')
  const { start } = useTimeoutFn(() => (notice.value = ''), 5000, { immediate: false })
  function notify(message: string) {
    notice.value = message
    start()
  }
  /** Hardware commands have no backend yet; say so instead of pretending. */
  const notSent = (command: string) =>
    notify(`Mode démo : « ${command} » non envoyé, aucun matériel connecté.`)

  return {
    patients,
    alerts,
    pills,
    activeId,
    wearerId,
    manualSelection,
    active,
    wearer,
    vitals,
    openAlerts,
    findPatient,
    select,
    acknowledge,
    enroll,
    notice,
    notify,
    notSent,
  }
})
