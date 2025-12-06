
<template>
  <div class="login-wrap">
    <div class="intro">
      <h1>对未来所有的规划,首先基于你是研究生</h1>
      <p>何时葡萄先熟透，你要静候再静候；</p>
      <p>何时功成与名就，你要静心再静心。</p>
      <p class="sub">
        考研学习工作台：登录即可管理待办任务、番茄钟与学习统计。
      </p>
    </div>

    <div class="card">
      <h2>登录账号</h2>
      <p class="small">首次输入的账号会自动注册，无需单独注册页面。</p>

      <form class="form" @submit.prevent="handle">
        <label class="field">
          <span>用户名</span>
          <input v-model="username" placeholder="请输入用户名" />
        </label>
        <label class="field">
          <span>密码</span>
          <input v-model="password" type="password" placeholder="请输入密码" />
        </label>
        <button class="btn" type="submit">登录 / 注册</button>
        <p v-if="error" class="error">{{ error }}</p>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const auth = useAuthStore()

const username = ref('')
const password = ref('')
const error = ref('')

function handle() {
  error.value = ''
  try {
    auth.login(username.value, password.value)
    router.push('/app/workspace')
  } catch (e) {
    error.value = e.message || '登录失败'
  }
}
</script>

<style scoped>
.login-wrap {
  width: 100%;
  max-width: 980px;
  display: flex;
  gap: 40px;
  align-items: center;
  padding: 20px;
  margin: 0 auto;
}
.intro {
  flex: 1.2;
  color: #e5f2ff;
}
.intro h1 {
  margin: 0 0 12px;
  font-size: 32px;
}
.intro p {
  margin: 3px 0;
}
.sub {
  margin-top: 12px;
  font-size: 13px;
  opacity: 0.8;
}
.card {
  flex: 1;
  padding: 26px 28px;
  border-radius: 22px;
  backdrop-filter: blur(20px);
  background: linear-gradient(
    145deg,
    rgba(13, 32, 70, 0.96),
    rgba(12, 50, 96, 0.95)
  );
  border: 1px solid rgba(220, 236, 255, 0.4);
  box-shadow: 0 20px 48px rgba(0, 0, 0, 0.7);
  color: #e9f3ff;
}
h2 {
  margin: 0 0 6px;
}
.small {
  margin: 0 0 16px;
  font-size: 13px;
  opacity: 0.8;
}
.form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.field {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 13px;
}
input {
  padding: 8px 10px;
  border-radius: 10px;
  border: 1px solid rgba(180, 210, 255, 0.7);
  background: rgba(4, 15, 35, 0.9);
  color: #e5f2ff;
  outline: none;
}
input::placeholder {
  color: rgba(196, 220, 255, 0.6);
}
.btn {
  margin-top: 6px;
  padding: 9px 0;
  border-radius: 999px;
  border: none;
  cursor: pointer;
  background: linear-gradient(135deg, #1b96ff, #4ac5ff);
  color: white;
  font-weight: 600;
  box-shadow: 0 0 16px rgba(26, 144, 255, 0.7);
}
.btn:hover {
  filter: brightness(1.05);
}
.error {
  margin-top: 6px;
  color: #ff8f8f;
  font-size: 13px;
}
</style>
