import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior: () => ({ top: 0 }),
  routes: [
    { path: '/login', component: () => import('@/pages/LoginPage.vue'), meta: { public: true } },
    {
      path: '/',
      component: () => import('@/layouts/AppLayout.vue'),
      children: [
        { path: '', component: () => import('@/pages/DashboardPage.vue') },
        { path: 'examen', component: () => import('@/pages/ExamPage.vue') },
        //{ path: 'pilulier', component: () => import('@/pages/PillboxPage.vue') },
        { path: 'patients', component: () => import('@/pages/PatientsPage.vue') },
        { path: 'alertes', component: () => import('@/pages/AlertsPage.vue') },
        { path: 'materiel', component: () => import('@/pages/DevicesPage.vue') },
      ],
    },
    { path: '/test', component: () => import('@/pages/test.vue'), meta: { public: true } },
    { path: '/:unknown(.*)*', redirect: '/' },
  ],
})

router.beforeEach((to) => {
  const { user } = useAuthStore()
  if (!user && !to.meta.public) return { path: '/login', query: { redirect: to.fullPath } }
  if (user && to.path === '/login') return '/'
})

export default router
