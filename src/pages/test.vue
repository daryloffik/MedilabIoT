<script setup lang="ts">
import { ref } from 'vue'
/*
 * COMPONENT CATALOGUE (/test, no login needed). Project setup and rules: README.md, DESIGN.md.
 *
 * What to do
 *  1. Before building something, look here: copy the example closest to what you need.
 *  2. Each section below has a comment: when to use the component, and how.
 *  3. Check your change in light AND dark (button at the top) and at phone width.
 *
 * When you add a component
 *  - pnpm dlx shadcn-vue@latest add <name>, then check that src/style.css was not rewritten.
 *  - Import it here, add a <section> with a comment, keep the example small and with sample data.
 */
import {
  IconActivityHeartbeat,
  IconBell,
  IconCheck,
  IconDeviceFloppy,
  IconFileTypePdf,
  IconInfoCircle,
  IconAlertTriangle,
  IconChevronDown,
  IconLayoutDashboard,
  IconMoon,
  IconPill,
  IconSun,
} from '@tabler/icons-vue'
import { useColorMode, useTimeoutFn } from '@vueuse/core'
import { apiConfigured } from '@/api/client'
import { useScaleMeasurements } from '@/api/scale'
import AppLoader from '@/components/AppLoader.vue'
import { Spinner } from '@/components/ui/spinner'
import { scaleUploadExample } from '@/types/examples'
import VisAxis from '@unovis/vue/components/axis'
import VisLine from '@unovis/vue/components/line'
import VisPlotband from '@unovis/vue/components/plotband'
import VisScatter from '@unovis/vue/components/scatter'
import VisXYContainer from '@unovis/vue/containers/xy-container'
import {
  ChartContainer,
  ChartCrosshair,
  ChartTooltip,
  ChartTooltipContent,
  componentToString,
  type ChartConfig,
} from '@/components/ui/chart'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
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
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from '@/components/ui/sidebar'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Stepper,
  StepperDescription,
  StepperIndicator,
  StepperItem,
  StepperTitle,
  StepperTrigger,
} from '@/components/ui/stepper'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'

defineOptions({ name: 'ComponentsTest' })

// --- Loader and API states (see the last section of the template) ---
// A real page does exactly this; only the device id changes.
const { data: weighings, error, isFetching } = useScaleMeasurements('SCALE_001')
const simulating = ref(false)
const { start } = useTimeoutFn(() => (simulating.value = false), 2000, { immediate: false })
function simulateLoading() {
  simulating.value = true
  start()
}

const mode = useColorMode()
const patient = ref('Marie Laurent')

const bpm = [62, 60, 63, 65, 84, 80, 68, 118, 72, 98, 69, 67].map((value, i) => ({
  hour: i * 2,
  bpm: value,
}))
const glucose = [0.9, 0.96, 0.86, 1.04, 0.95, 1.01, 1.08].map((value, day) => ({
  day,
  glucose: value,
}))
const days = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Auj.']
const bpmConfig = { bpm: { label: 'BPM', color: 'var(--chart-1)' } } satisfies ChartConfig
const glucoseConfig = {
  glucose: { label: 'Glycémie (g/L)', color: 'var(--chart-2)' },
} satisfies ChartConfig
const bpmTooltip = componentToString(bpmConfig, ChartTooltipContent, {
  labelFormatter: (hour: number | Date) => `${hour}h`,
})
const glucoseTooltip = componentToString(glucoseConfig, ChartTooltipContent, {
  labelFormatter: (day: number | Date) => days[Number(day)] ?? '',
})

// Full class names so Tailwind can see them.
const swatches = [
  ['background', 'bg-background'],
  ['card', 'bg-card'],
  ['muted', 'bg-muted'],
  ['border', 'bg-border'],
  ['foreground', 'bg-foreground'],
  ['muted-foreground', 'bg-muted-foreground'],
  ['subtle-foreground', 'bg-subtle-foreground'],
  ['primary', 'bg-primary'],
  ['info', 'bg-info'],
  ['info-foreground', 'bg-info-foreground'],
  ['info-solid', 'bg-info-solid'],
  ['success', 'bg-success'],
  ['success-foreground', 'bg-success-foreground'],
  ['success-solid', 'bg-success-solid'],
  ['warning', 'bg-warning'],
  ['warning-foreground', 'bg-warning-foreground'],
  ['warning-solid', 'bg-warning-solid'],
  ['danger', 'bg-danger'],
  ['danger-foreground', 'bg-danger-foreground'],
  ['danger-solid', 'bg-danger-solid'],
  ['destructive', 'bg-destructive'],
]

const steps = ['Identification RFID', 'Pesée en direct', 'Scan optique 10s', 'Bilan pré-diagnostic']
const stepStatus = ['Validée', 'Validée', 'En cours', 'Prête']

const patients = [
  { name: 'Marie Laurent', uid: 'A4:9F:12:8B', status: 'Porté actuellement', variant: 'success' },
  { name: 'Jean Dupont', uid: 'C8:3E:71:04', status: 'En attente', variant: 'warning' },
  { name: 'Sophie Bernard', uid: 'F2:1A:90:5C', status: 'Non attribué', variant: 'neutral' },
] as const

const nav = [
  { title: 'Tableau de Bord Patient', hint: 'Suivi & Constantes', icon: IconLayoutDashboard },
  { title: 'Mode Examen Express', hint: 'Dépistage Mini-Labo', icon: IconActivityHeartbeat },
  { title: 'Pilulier & Traitements', icon: IconPill },
  { title: 'Alertes', icon: IconBell, count: 3 },
]
</script>

<template>
  <main class="mx-auto flex max-w-5xl flex-col gap-10 px-4 py-8">
    <header class="flex items-center justify-between gap-4">
      <h1 class="text-2xl font-bold">Component check</h1>
      <Button variant="outline" @click="mode = mode === 'dark' ? 'light' : 'dark'">
        <IconSun v-if="mode === 'dark'" />
        <IconMoon v-else />
        {{ mode === 'dark' ? 'Mode clair' : 'Mode sombre' }}
      </Button>
    </header>

    <!--
      Tokens come from src/style.css. Use them as classes: bg-success, text-muted-foreground.
      Never write hex or Tailwind palette colours. Green/amber/red = state of a patient or device.
    -->
    <section class="space-y-3">
      <h2 class="text-lg font-semibold">Colors</h2>
      <ul class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <li v-for="[name, bg] in swatches" :key="name" class="text-xs">
          <div class="mb-1 h-12 rounded-md border" :class="bg" />
          {{ name }}
        </li>
      </ul>
    </section>

    <!--
      h1, h2, h3 already use the heading font. Add font-heading for large values,
      font-mono for hardware identifiers (UID, device id, timestamps).
    -->
    <section class="space-y-2">
      <h2 class="text-lg font-semibold">Typography</h2>
      <p class="font-heading text-2xl font-bold">Mode Examen Express (Plus Jakarta Sans)</p>
      <p class="text-sm text-muted-foreground">Protocole guidé en direct (Inter)</p>
      <p class="text-xs text-subtle-foreground">Lecteur RFID 13,56 MHz (subtle, white only)</p>
      <p class="font-mono text-sm">UID : A4:9F:12:8B • PAT-01 (Source Code Pro)</p>
    </section>

    <!--
      variant: default = the main action (one per area), outline = secondary, destructive = delete.
      Icon-only buttons need an aria-label. For a link styled as a button: <Button as-child>.
    -->
    <section class="space-y-3">
      <h2 class="text-lg font-semibold">Button</h2>
      <div class="flex flex-wrap items-center gap-3">
        <Button size="lg"><IconFileTypePdf />Exporter le bilan PDF</Button>
        <Button><IconDeviceFloppy />Enregistrer</Button>
        <Button variant="outline">Changer manuellement</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="link">Link</Button>
        <Button variant="destructive">Supprimer</Button>
        <Button size="sm">Small</Button>
        <Button variant="outline" size="icon" aria-label="Notifications"><IconBell /></Button>
        <Button disabled>Disabled</Button>
      </div>
    </section>

    <!--
      Short status. variant: success, warning, danger, info, neutral. Always include words,
      not only a colour. variant="destructive" is for counters.
    -->
    <section class="space-y-3">
      <h2 class="text-lg font-semibold">Badge</h2>
      <div class="flex flex-wrap gap-3">
        <Badge variant="success">
          <span class="size-2 rounded-full bg-success-solid" />Station : En ligne
        </Badge>
        <Badge variant="warning">En attente</Badge>
        <Badge variant="info">Scan 10s : 7 / 10 s</Badge>
        <Badge variant="neutral">Neutral</Badge>
        <Badge variant="destructive">3</Badge>
        <Badge variant="danger">
          <span class="size-2 rounded-full bg-danger-solid" />À vérifier
        </Badge>
        <Badge variant="outline" class="font-mono">PAT-01</Badge>
        <Badge>Default</Badge>
        <Badge variant="secondary">Secondary</Badge>
      </div>
    </section>

    <!--
      Card = one block of a page: CardHeader (CardTitle, CardDescription, CardAction),
      CardContent, CardFooter. Do not put a Card inside a Card. Progress takes 0 to 100.
    -->
    <section class="space-y-3">
      <h2 class="text-lg font-semibold">Card, Avatar, Separator, Progress</h2>
      <div class="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Identification sur la station</CardTitle>
            <CardDescription>Lecteur RFID 13,56 MHz</CardDescription>
            <CardAction><Badge variant="success">Badge scanné</Badge></CardAction>
          </CardHeader>
          <CardContent class="flex items-center gap-4">
            <Avatar class="size-12"><AvatarFallback>ML</AvatarFallback></Avatar>
            <div>
              <p class="font-semibold">Marie Laurent • 54 ans</p>
              <p class="font-mono text-xs text-muted-foreground">A4:9F:12:8B</p>
            </div>
          </CardContent>
          <Separator />
          <CardFooter class="justify-end">
            <Button variant="outline">Changer manuellement</Button>
          </CardFooter>
        </Card>
        <Card class="border-info-solid">
          <CardHeader>
            <CardTitle>Contrôle glycémique</CardTitle>
            <CardDescription>Maintenez l'index immobile</CardDescription>
          </CardHeader>
          <CardContent class="space-y-3">
            <p class="font-heading text-3xl font-bold text-primary">70%</p>
            <Progress :model-value="70" aria-label="Progression du scan" />
          </CardContent>
        </Card>
      </div>
    </section>

    <!--
      A message that stays on the page. info/muted = explanation, warning = something due,
      danger = abnormal reading, destructive = failure. Say what to do next.
    -->
    <section class="space-y-3">
      <h2 class="text-lg font-semibold">Alert</h2>
      <Alert variant="muted">
        <IconInfoCircle />
        <AlertDescription>Alerte d'oubli déclenchée après +15 min.</AlertDescription>
      </Alert>
      <Alert variant="info">
        <IconInfoCircle />
        <AlertTitle>BRACELET_01 attribué à Marie Laurent</AlertTitle>
        <AlertDescription>Routage automatique actif.</AlertDescription>
      </Alert>
      <Alert>
        <IconCheck />
        <AlertTitle>Default</AlertTitle>
        <AlertDescription>Mesure enregistrée.</AlertDescription>
      </Alert>
      <Alert variant="danger">
        <IconAlertTriangle />
        <AlertDescription>Pic à 118 BPM au repos détecté à 14h20.</AlertDescription>
      </Alert>
      <Alert variant="warning">
        <IconBell />
        <AlertTitle>Rappel prise du soir dans 45 min</AlertTitle>
        <AlertDescription>Compartiment 3 prévu à 20h00.</AlertDescription>
      </Alert>
      <Alert variant="destructive">
        <IconInfoCircle />
        <AlertTitle>Station hors ligne</AlertTitle>
        <AlertDescription>Vérifiez le Wi-Fi.</AlertDescription>
      </Alert>
    </section>

    <!--
      Every Input needs a Label with matching for/id. Bind with v-model.
      Validate on submit and show the problem in an Alert (see PatientsPage.vue).
    -->
    <section class="space-y-3">
      <h2 class="text-lg font-semibold">Input, Label</h2>
      <Card>
        <CardContent class="grid gap-4 sm:grid-cols-3">
          <div class="space-y-2">
            <Label for="name">Nom complet</Label>
            <Input id="name" placeholder="Ex. : Claire Moreau" />
          </div>
          <div class="space-y-2">
            <Label for="time">Heure prévue</Label>
            <Input id="time" type="time" default-value="08:00" />
          </div>
          <div class="space-y-2">
            <Label for="uid">UID badge</Label>
            <Input id="uid" class="font-mono" placeholder="En attente" disabled />
          </div>
        </CardContent>
      </Card>
    </section>

    <!--
      Wrap in <div class="overflow-hidden rounded-xl border bg-card">. Cells do not wrap;
      add class="whitespace-normal" for long text.
    -->
    <section class="space-y-3">
      <h2 class="text-lg font-semibold">Table</h2>
      <div class="overflow-hidden rounded-xl border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Patient</TableHead>
              <TableHead>Badge RFID</TableHead>
              <TableHead>Statut bracelet</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="p in patients" :key="p.uid">
              <TableCell class="font-medium">{{ p.name }}</TableCell>
              <TableCell class="font-mono">{{ p.uid }}</TableCell>
              <TableCell>
                <Badge :variant="p.variant">{{ p.status }}</Badge>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
    </section>

    <!--
      DropdownMenu = pick one among many (see PatientSwitcher.vue).
      Tabs = switch between a few views of the same data.
    -->
    <section class="space-y-3">
      <h2 class="text-lg font-semibold">Dropdown menu, Tabs</h2>
      <div class="flex flex-wrap items-center gap-4">
        <DropdownMenu>
          <DropdownMenuTrigger as-child>
            <Button variant="outline">{{ patient }}<IconChevronDown /></Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            <DropdownMenuLabel>Patient actif</DropdownMenuLabel>
            <DropdownMenuRadioGroup v-model="patient">
              <DropdownMenuRadioItem v-for="p in patients" :key="p.uid" :value="p.name">
                {{ p.name }}
              </DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
        <Tabs default-value="7">
          <TabsList aria-label="Période">
            <TabsTrigger value="7">7 jours</TabsTrigger>
            <TabsTrigger value="30">30 jours</TabsTrigger>
          </TabsList>
          <TabsContent value="7" class="text-sm">Vue 7 jours</TabsContent>
          <TabsContent value="30" class="text-sm">Vue 30 jours</TabsContent>
        </Tabs>
      </div>
    </section>

    <!--
      In pages use components/TrendChart.vue instead of this raw markup. One measure per chart.
      Import Unovis from subpaths only, never from "@unovis/vue".
    -->
    <section class="space-y-3">
      <h2 class="text-lg font-semibold">Chart</h2>
      <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Rythme cardiaque 24h</CardTitle>
            <CardDescription>BPM ; le point rouge signale l'alerte de 14h</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer :config="bpmConfig" class="h-56" cursor>
              <VisXYContainer :data="bpm" :y-domain="[40, 130]">
                <VisLine
                  :x="(d: (typeof bpm)[number]) => d.hour"
                  :y="(d: (typeof bpm)[number]) => d.bpm"
                  color="var(--color-bpm)"
                  curve-type="linear"
                />
                <VisScatter
                  :x="(d: (typeof bpm)[number]) => d.hour"
                  :y="(d: (typeof bpm)[number]) => (d.bpm > 100 ? d.bpm : undefined)"
                  color="var(--danger-solid)"
                  :size="9"
                />
                <VisAxis type="x" :grid-line="false" :tick-format="(h: number) => `${h}h`" />
                <VisAxis type="y" :num-ticks="3" />
                <ChartTooltip />
                <ChartCrosshair :template="bpmTooltip" color="var(--color-bpm)" />
              </VisXYContainer>
            </ChartContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Glycémie sur 7 jours</CardTitle>
            <CardDescription>g/L ; bande verte = seuil normal 0,70–1,10</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer :config="glucoseConfig" class="h-56" cursor>
              <VisXYContainer :data="glucose" :y-domain="[0.5, 1.4]" :margin="{ left: 8 }">
                <VisPlotband axis="y" :from="0.7" :to="1.1" color="var(--success)" />
                <VisLine
                  :x="(d: (typeof glucose)[number]) => d.day"
                  :y="(d: (typeof glucose)[number]) => d.glucose"
                  color="var(--color-glucose)"
                  curve-type="linear"
                />
                <VisAxis
                  type="x"
                  :grid-line="false"
                  :num-ticks="7"
                  :tick-format="(i: number) => days[i] ?? ''"
                />
                <VisAxis
                  type="y"
                  :num-ticks="4"
                  :tick-format="(v: number) => v.toFixed(1).replace('.', ',')"
                />
                <ChartTooltip />
                <ChartCrosshair :template="glucoseTooltip" color="var(--color-glucose)" />
              </VisXYContainer>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>
    </section>

    <!--
      A guided sequence. The state of each step follows :model-value / :default-value
      (see ExamPage.vue).
    -->
    <section class="space-y-3">
      <h2 class="text-lg font-semibold">Stepper</h2>
      <Stepper :default-value="3" class="grid gap-3 rounded-xl border bg-card p-4 lg:grid-cols-4">
        <StepperItem v-for="(title, i) in steps" :key="title" :step="i + 1">
          <StepperTrigger class="flex-row gap-3 p-0 text-left">
            <StepperIndicator>
              <IconCheck v-if="i < 2" class="size-4" />
              <template v-else>{{ i + 1 }}</template>
            </StepperIndicator>
            <span>
              <StepperTitle class="text-sm">Étape {{ i + 1 }} • {{ stepStatus[i] }}</StepperTitle>
              <StepperDescription class="text-xs">{{ title }}</StepperDescription>
            </span>
          </StepperTrigger>
        </StepperItem>
      </Stepper>
    </section>

    <!--
      The real one is components/AppSidebar.vue, already placed by layouts/AppLayout.vue.
      To add a page to the menu, edit its "nav" list. Do not build another sidebar.
    -->
    <section class="space-y-3">
      <h2 class="text-lg font-semibold">Sidebar</h2>
      <SidebarProvider class="min-h-0 w-72 overflow-hidden rounded-xl border">
        <Sidebar collapsible="none" class="w-full">
          <SidebarHeader class="p-4 font-heading text-lg font-bold">MediLab IoT</SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarMenu class="gap-1">
                <SidebarMenuItem v-for="(item, i) in nav" :key="item.title">
                  <SidebarMenuButton :is-active="i === 1" class="h-auto min-h-11 gap-3 px-3">
                    <component :is="item.icon" />
                    <div class="font-semibold">
                      {{ item.title }}
                      <div v-if="item.hint" class="text-xs font-normal">{{ item.hint }}</div>
                    </div>
                  </SidebarMenuButton>
                  <SidebarMenuBadge
                    v-if="item.count"
                    class="rounded-full bg-destructive text-white! dark:bg-destructive/60 peer-data-[size=default]/menu-button:top-3"
                  >
                    {{ item.count }}
                  </SidebarMenuBadge>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter class="border-t p-4">
            <div class="rounded-lg bg-muted p-3 text-xs">
              Passerelle Clinique
              <p class="font-mono">STATION_LAB_01 • v2.4.1</p>
            </div>
          </SidebarFooter>
        </Sidebar>
      </SidebarProvider>
    </section>

    <!--
      Sheet = side panel. Tooltip = extra hint, never essential information (no hover on phones).
      Skeleton = placeholder with the shape of content that is coming.
    -->
    <section class="space-y-3">
      <h2 class="text-lg font-semibold">Sheet, Tooltip, Skeleton (used by Sidebar)</h2>
      <div class="flex flex-wrap items-center gap-3">
        <Sheet>
          <SheetTrigger as-child><Button variant="outline">Open sheet</Button></SheetTrigger>
          <SheetContent side="left">
            <SheetHeader>
              <SheetTitle>Navigation</SheetTitle>
              <SheetDescription>Menu mobile de la barre latérale.</SheetDescription>
            </SheetHeader>
          </SheetContent>
        </Sheet>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger as-child><Button variant="outline">Hover me</Button></TooltipTrigger>
            <TooltipContent>Tarer à distance</TooltipContent>
          </Tooltip>
        </TooltipProvider>
        <Skeleton class="h-9 w-40" />
      </div>
    </section>

    <!--
      LOADER. Use <AppLoader label="…" /> while a page or block waits for data.
      Inside a button, use <Spinner /> and disable the button.

      API DATA. Always handle four states, in this order: loading, error, empty, data.
      1. Types: src/types/   2. Calls: src/api/   3. Server address: VITE_API_URL in .env.local.
      While VITE_API_URL is empty nothing is sent, so the sample from the spec is shown.
    -->
    <section class="space-y-3">
      <h2 class="text-lg font-semibold">Loader, API states</h2>
      <div class="flex flex-wrap items-center gap-3">
        <Button :disabled="simulating" @click="simulateLoading">
          <Spinner v-if="simulating" aria-hidden="true" />
          Simuler un chargement
        </Button>
      </div>
      <Card>
        <CardContent>
          <AppLoader v-if="simulating || isFetching" label="Chargement des pesées…" />
          <Alert v-else-if="error" variant="danger">
            <IconAlertTriangle />
            <AlertDescription>
              Impossible de charger les pesées. Vérifiez la connexion puis rechargez la page.
            </AlertDescription>
          </Alert>
          <div v-else-if="!apiConfigured" class="text-sm">
            <p class="text-muted-foreground">API non configurée. Exemple de la spécification :</p>
            <ul class="mt-2">
              <li v-for="m in scaleUploadExample.measurements" :key="m.measurement_id">
                n° {{ m.measurement_id }} : {{ m.weight_kg }} kg
              </li>
            </ul>
          </div>
          <p v-else-if="!weighings?.length" class="text-sm text-muted-foreground">Aucune pesée.</p>
          <ul v-else class="text-sm">
            <li v-for="m in weighings" :key="m.measurement_id">{{ m.weight_kg }} kg</li>
          </ul>
        </CardContent>
      </Card>
    </section>
  </main>
</template>
