<script setup lang="ts">
import { RouterView } from 'vue-router'
import AppHeader from '@/components/AppHeader.vue'
import AppSidebar from '@/components/AppSidebar.vue'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { useClinicStore } from '@/stores/clinic'

const clinic = useClinicStore()
</script>

<template>
  <SidebarProvider :style="{ '--sidebar-width': '18rem' }">
    <AppSidebar />
    <SidebarInset class="min-w-0">
      <AppHeader />
      <div class="mx-auto flex w-full max-w-7xl flex-col gap-6 p-4 md:p-6">
        <RouterView />
      </div>
    </SidebarInset>
    <div role="status" class="fixed right-4 bottom-4 z-50 max-w-sm">
      <p v-if="clinic.notice" class="rounded-lg border bg-popover p-4 text-sm shadow-lg">
        {{ clinic.notice }}
      </p>
    </div>
  </SidebarProvider>
</template>
