
import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import LoginPage from '@/views/LoginPage.vue'
import ShellLayout from '@/views/ShellLayout.vue'
const WorkspaceView = () => import("../views/WorkspaceView.vue")
const StatsView = () => import("../views/StatsView.vue")
const ReportView = () => import("../views/ReportView.vue")
import SettingsView from '@/views/SettingsView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/login' },
    { path: '/login', component: LoginPage },
    {
      path: '/app',
      component: ShellLayout,
      children: [
        { path: 'workspace', component: WorkspaceView },
        { path: 'stats', component: StatsView },
        { path: 'report', component: ReportView },
        { path: 'settings', component: SettingsView },
        { path: '', redirect: '/app/workspace' }
      ]
    }
  ]
})

router.beforeEach((to, from, next) => {
  const auth = useAuthStore()
  if (!auth.currentUser && to.path.startsWith('/app')) {
    return next('/login')
  }
  if (auth.currentUser && to.path === '/login') {
    return next('/app/workspace')
  }
  next()
})

export default router
