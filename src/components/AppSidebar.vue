<script setup lang="ts">
import {
  IconActivityHeartbeat,
  IconBellRinging,
  IconId,
  IconLayoutDashboard,
  IconLogout,
  // IconPill, (pillbox link is commented out below)
  IconRouter,
} from '@tabler/icons-vue'
import { watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import BrandMark from '@/components/BrandMark.vue'
import { Button } from '@/components/ui/button'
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
  useSidebar,
} from '@/components/ui/sidebar'
import { useAuthStore } from '@/stores/auth'
import { useClinicStore } from '@/stores/clinic'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const clinic = useClinicStore()
const { setOpenMobile } = useSidebar()

watch(
  () => route.path,
  () => setOpenMobile(false),
)

const nav = [
  {
    to: '/',
    title: 'Tableau de Bord Patient',
    hint: 'Suivi & Constantes',
    icon: IconLayoutDashboard,
  },
  {
    to: '/examen',
    title: 'Mode Examen Express',
    hint: 'Dépistage Mini-Labo',
    icon: IconActivityHeartbeat,
  },
  // { to: '/pilulier', title: 'Gestion du Pilulier & Traitements', icon: IconPill },
  { to: '/patients', title: 'Dossiers Patients & Enrôlement RFID', icon: IconId },
  { to: '/alertes', title: 'Alertes & Recommandations', icon: IconBellRinging },
  { to: '/materiel', title: 'État du Matériel IoT', icon: IconRouter },
]

function logout() {
  auth.logout()
  router.push('/login')
}
</script>

<template>
  <Sidebar>
    <SidebarHeader class="p-5">
      <BrandMark />
    </SidebarHeader>
    <SidebarContent>
      <SidebarGroup class="px-3">
        <nav aria-label="Navigation principale">
          <SidebarMenu class="gap-1.5">
            <SidebarMenuItem v-for="item in nav" :key="item.to">
              <SidebarMenuButton
                as-child
                :is-active="route.path === item.to"
                class="h-auto min-h-11 gap-3 px-3 py-2.5"
              >
                <RouterLink :to="item.to">
                  <component :is="item.icon" class="size-5!" aria-hidden="true" />
                  <div class="pr-6 font-semibold">
                    {{ item.title }}
                    <div v-if="item.hint" class="text-xs font-normal">{{ item.hint }}</div>
                  </div>
                </RouterLink>
              </SidebarMenuButton>
              <SidebarMenuBadge
                v-if="item.to === '/alertes' && clinic.openAlerts.length"
                class="top-1/2! -translate-y-1/2 rounded-full bg-destructive text-white! dark:bg-destructive/60"
              >
                {{ clinic.openAlerts.length }}
              </SidebarMenuBadge>
            </SidebarMenuItem>
          </SidebarMenu>
        </nav>
      </SidebarGroup>
    </SidebarContent>
    <SidebarFooter class="gap-3 border-t p-4">
      <div class="rounded-lg bg-muted p-3 text-xs">
        <div class="flex justify-between font-semibold text-foreground">
          Passerelle Clinique
          <span class="flex items-center gap-1.5 text-success-foreground">
            <span class="size-2 rounded-full bg-success-solid" />Wi-Fi OK
          </span>
        </div>
        <p class="mt-1 font-mono">STATION_LAB_01 • v2.4.1</p>
      </div>
      <p class="truncate text-xs" :title="auth.user">{{ auth.user }}</p>
      <Button variant="outline" size="sm" @click="logout"><IconLogout />Se déconnecter</Button>
    </SidebarFooter>
  </Sidebar>
</template>
