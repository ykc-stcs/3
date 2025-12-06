
<template>
  <div class="shell">
    <aside class="side">
      <h1 class="logo">StudyPanel · Workstation</h1>
      <nav class="nav">
        <button
          class="nav-btn"
          :class="{ active: $route.path.startsWith('/app/workspace') }"
          @click="go('/app/workspace')"
        >
          工作台
        </button>
        <button
          class="nav-btn"
          :class="{ active: $route.path.startsWith('/app/stats') }"
          @click="go('/app/stats')"
        >
          统计总览
        </button>
        <button
          class="nav-btn"
          :class="{ active: $route.path.startsWith('/app/report') }"
          @click="go('/app/report')"
        >
          学习日报
        </button>
        <button
          class="nav-btn"
          :class="{ active: $route.path.startsWith('/app/settings') }"
          @click="go('/app/settings')"
        >
          设置 / 关于
        </button>
      </nav>
      <div class="bottom">
        <p v-if="auth.currentUser" class="user">
          当前：{{ auth.currentUser }}
        </p>
        <button class="logout" @click="doLogout">退出</button>
      </div>
    </aside>
    <main class="main">
      <router-view />
    </main>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const auth = useAuthStore()

function go(path) {
  router.push(path)
}
function doLogout() {
  auth.logout()
  router.push('/login')
}
</script>

<style scoped>
.shell {
  width: 1120px;
  max-width: 100%;
  display: grid;
  grid-template-columns: 230px minmax(0, 1fr);
  gap: 18px;
}
.side {
  border-radius: 20px;
  padding: 16px 16px 14px;
  backdrop-filter: blur(20px);
  background: linear-gradient(
    160deg,
    rgba(5, 20, 45, 0.96),
    rgba(12, 40, 78, 0.96)
  );
  border: 1px solid rgba(150, 200, 255, 0.75);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.logo {
  margin: 0 0 14px;
  font-size: 18px;
}
.nav {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.nav-btn {
  padding: 7px 10px;
  border-radius: 999px;
  border: 1px solid rgba(140, 190, 255, 0.9);
  background: rgba(5, 22, 50, 0.9);
  color: var(--text-main);
  cursor: pointer;
  font-size: 14px;
  text-align: left;
  transition: background 0.15s ease, transform 0.12s ease, box-shadow 0.12s ease;
}
.nav-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 8px 18px rgba(0, 0, 0, 0.6);
}
.nav-btn.active {
  background: linear-gradient(135deg, var(--blue-main), var(--blue-soft));
  border-color: transparent;
  box-shadow: 0 0 16px rgba(40, 170, 255, 0.9);
}
.bottom {
  margin-top: 12px;
}
.user {
  margin: 0 0 6px;
  font-size: 13px;
  color: var(--text-soft);
}
.logout {
  padding: 6px 10px;
  border-radius: 999px;
  border: none;
  background: #ff6b7a;
  color: #fff;
  font-size: 13px;
  cursor: pointer;
}
.main {
  border-radius: 20px;
  padding: 16px 18px;
  backdrop-filter: blur(22px);
  background: linear-gradient(
    135deg,
    rgba(255, 255, 255, 0.06),
    rgba(255, 255, 255, 0.02)
  );
  border: 1px solid rgba(200, 225, 255, 0.55);
  box-shadow: 0 18px 45px rgba(0, 0, 0, 0.7);
}
</style>
