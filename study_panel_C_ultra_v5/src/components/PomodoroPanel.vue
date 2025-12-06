
<template>
  <div class="pomo">
    <h2 class="title">
      番茄钟
      <span class="mini">· {{ focusMinutes }} 分钟</span>
      <label class="duration">
        时长
        <input
          type="number"
          min="1"
          max="180"
          v-model.number="focusMinutes"
        />
        分
      </label>
    </h2>

    <p v-if="task" class="bind">
      当前任务：{{ task.text }}
      <span class="hint">（左侧点击任务即可切换）</span>
    </p>
    <p v-else class="bind bind--empty">
      当前未绑定任务，可在左侧 Todo 列表中点击某一项进行绑定。
    </p>

    <div class="circle-wrap">
      <svg viewBox="0 0 100 100">
        <defs>
          <linearGradient id="blueGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#33b7ff" />
            <stop offset="100%" stop-color="#1c75ff" />
          </linearGradient>
        </defs>

        <circle class="bg" cx="50" cy="50" r="45" />
        <circle
          class="progress"
          cx="50"
          cy="50"
          r="45"
          :style="{ strokeDashoffset: dashOffset }"
        />
      </svg>

      <div class="time-block">
        <div class="time">{{ formatted }}</div>
        <div class="phase">{{ phaseLabel }}</div>
        <div v-if="countdown > 0" class="countdown">
          {{ countdown }}
        </div>
      </div>
    </div>

    <div class="btn-row">
      <button class="btn main" @click="toggle">
        {{ running ? "暂停" : "开始" }}
      </button>
      <button class="btn sub" @click="reset">
        重置
      </button>
      <button class="btn sub" @click="enterFullscreen">
        番茄全屏 (F)
      </button>
    </div>

    <div class="stats">
      <div class="stats-row">
        <span>今日番茄</span>
        <span>{{ todayCount }} 个 · {{ todayMinutes }} 分钟</span>
      </div>
      <div class="bar">
        <div class="bar-inner" :style="{ width: progressPercent + '%' }"></div>
      </div>
      <p class="stats-small">
        目标 {{ dailyGoal }} 分钟 · 已完成 {{ todayMinutes }} 分钟
        （{{ progressPercent }}%）
      </p>
    </div>

    <div
      v-if="fullscreen"
      class="fullscreen-overlay"
      @click="exitFullscreen"
    >
      <div class="fullscreen-timer" @click.stop>
        <div class="fs-time">{{ formatted }}</div>
        <p v-if="task" class="fs-task">当前任务：{{ task.text }}</p>
        <p class="fs-hint">按 ESC 或单击空白区域退出番茄全屏</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { usePomoStatsStore } from '@/stores/pomostats'
import { useTodoStore } from '@/stores/todos'
import { useGoalsStore } from '@/stores/goals'

const props = defineProps({
  task: {
    type: Object,
    default: null
  }
})

const focusMinutes = ref(25)
const TOTAL = computed(() => focusMinutes.value * 60)
const left = ref(TOTAL.value)
const running = ref(false)
const phase = ref('focus') // focus / break
let timer = null
const countdown = ref(0)

const formatted = computed(() => {
  const m = String(Math.floor(left.value / 60)).padStart(2, '0')
  const s = String(left.value % 60).padStart(2, '0')
  return `${m}:${s}`
})

const circumference = 2 * Math.PI * 45
const dashOffset = computed(
  () => circumference * (1 - left.value / TOTAL.value)
)

const phaseLabel = computed(() =>
  phase.value === 'focus' ? '专注中' : '休息中'
)

const statsStore = usePomoStatsStore()
const todoStore = useTodoStore()
const goals = useGoalsStore()
statsStore.load()
goals.load()

const todayCount = ref(0)
const todayMinutes = ref(0)
const dailyGoal = ref(goals.dailyMinutes)
const STATS_KEY = 'sp_simple_stats_ultra_v5'

function loadSimpleStats() {
  const raw = localStorage.getItem(STATS_KEY)
  if (!raw) return
  try {
    const data = JSON.parse(raw)
    const today = new Date().toISOString().slice(0, 10)
    if (data.date === today) {
      todayCount.value = data.count || 0
      todayMinutes.value = data.minutes || 0
    }
    if (typeof data.dailyGoal === 'number') {
      dailyGoal.value = data.dailyGoal
    } else {
      dailyGoal.value = goals.dailyMinutes
    }
  } catch {}
}

function saveSimpleStats() {
  const today = new Date().toISOString().slice(0, 10)
  localStorage.setItem(
    STATS_KEY,
    JSON.stringify({
      date: today,
      count: todayCount.value,
      minutes: todayMinutes.value,
      dailyGoal: dailyGoal.value
    })
  )
}

function recordOnePomodoro() {
  todayCount.value += 1
  todayMinutes.value += focusMinutes.value
  saveSimpleStats()
  statsStore.logPomodoro(focusMinutes.value, props.task?.id ?? null, 'focus')
  if (props.task?.id) {
    todoStore.addPomodoroCount(props.task.id)
  }
}

const progressPercent = computed(() => {
  if (!dailyGoal.value) return 0
  const p = Math.round((todayMinutes.value / dailyGoal.value) * 100)
  return p > 100 ? 100 : p
})

function startTimer() {
  running.value = true
  timer = setInterval(() => {
    if (left.value > 0) {
      left.value--
      return
    }
    clearInterval(timer)
    running.value = false
    if (phase.value === 'focus') {
      recordOnePomodoro()
      phase.value = 'break'
      left.value = 5 * 60
    } else {
      phase.value = 'focus'
      left.value = TOTAL.value
    }
  }, 1000)
}

function toggle() {
  if (running.value) {
    running.value = false
    clearInterval(timer)
    return
  }
  if (left.value === TOTAL.value && phase.value === 'focus') {
    countdown.value = 3
    const cid = setInterval(() => {
      countdown.value--
      if (countdown.value <= 0) {
        clearInterval(cid)
        startTimer()
      }
    }, 1000)
  } else {
    startTimer()
  }
}

function reset() {
  clearInterval(timer)
  running.value = false
  phase.value = 'focus'
  left.value = TOTAL.value
  countdown.value = 0
}

watch(focusMinutes, () => {
  if (!running.value && phase.value === 'focus') {
    left.value = TOTAL.value
  }
})

const fullscreen = ref(false)

function enterFullscreen() {
  fullscreen.value = true
  document.body.style.overflow = 'hidden'
}

function exitFullscreen() {
  fullscreen.value = false
  document.body.style.overflow = 'auto'
}

function onKey(e) {
  if (e.key === 'f' || e.key === 'F') enterFullscreen()
  if (e.key === 'Escape') exitFullscreen()
}

onMounted(() => {
  loadSimpleStats()
  window.addEventListener('keydown', onKey)
})

onUnmounted(() => {
  clearInterval(timer)
  window.removeEventListener('keydown', onKey)
})
</script>

<style scoped>
.pomo {
  display: flex;
  flex-direction: column;
  align-items: center;
}
.title {
  margin-top: 0;
  margin-bottom: 8px;
  color: #e8f3ff;
  display: flex;
  align-items: center;
  gap: 10px;
}
.mini {
  font-size: 14px;
  color: #c7ddff;
}
.duration {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 999px;
  border: 1px solid rgba(144, 200, 255, 0.9);
  background: rgba(4, 20, 40, 0.85);
  color: #d3e6ff;
}
.duration input {
  width: 52px;
  padding: 2px 4px;
  border-radius: 6px;
  border: none;
  outline: none;
  background: transparent;
  color: inherit;
  text-align: center;
}
.bind {
  font-size: 13px;
  color: #c7ddff;
  margin: 0 0 10px;
}
.bind--empty {
  opacity: 0.8;
}
.hint {
  margin-left: 4px;
  opacity: 0.7;
  font-size: 12px;
}
.circle-wrap {
  position: relative;
  width: 230px;
  height: 230px;
}
svg {
  width: 230px;
  height: 230px;
  transform: rotate(-90deg);
}
circle {
  fill: none;
  stroke-width: 10;
  stroke-linecap: round;
}
.bg {
  stroke: rgba(200, 220, 255, 0.14);
}
.progress {
  stroke: url(#blueGrad);
  stroke-dasharray: 282.6;
  filter: drop-shadow(0 0 14px rgba(64, 180, 255, 0.8));
  transition: stroke-dashoffset 0.35s linear;
}
.time-block {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
.time {
  font-size: 40px;
  color: #f5fbff;
}
.phase {
  margin-top: 4px;
  font-size: 13px;
  color: rgba(210, 224, 255, 0.85);
}
.countdown {
  margin-top: 6px;
  font-size: 20px;
  color: #ffeb9a;
}
.btn-row {
  margin-top: 18px;
  display: flex;
  gap: 14px;
}
.btn {
  padding: 9px 20px;
  border-radius: 999px;
  border: none;
  cursor: pointer;
  color: #fff;
  font-weight: 600;
}
.main {
  background: linear-gradient(135deg, #1b96ff, #33c5ff);
  box-shadow: 0 0 16px rgba(64, 187, 255, 0.8);
}
.sub {
  background: rgba(150, 190, 255, 0.4);
}
.stats {
  margin-top: 18px;
  width: 100%;
  max-width: 320px;
  font-size: 13px;
  color: rgba(210, 230, 255, 0.9);
}
.stats-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 6px;
}
.bar {
  width: 100%;
  height: 6px;
  border-radius: 999px;
  background: rgba(40, 70, 110, 0.9);
  overflow: hidden;
}
.bar-inner {
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #27e0ff, #4af5c5);
  transition: width 0.3s ease-out;
}
.stats-small {
  margin-top: 6px;
  font-size: 12px;
  color: rgba(200, 220, 255, 0.85);
}
.fullscreen-overlay {
  position: fixed;
  inset: 0;
  background:
    radial-gradient(circle at 0% 0%, rgba(0, 198, 255, 0.24), transparent 60%),
    radial-gradient(circle at 100% 100%, rgba(0, 114, 255, 0.22), transparent 60%),
    linear-gradient(145deg, #050816, #02030a 70%);
  display: flex;
  align-items: center;
  justify-content: center;
  animation: fadeIn 0.25s ease-out;
  z-index: 9999;
}
.fullscreen-timer {
  text-align: center;
  animation: zoomIn 0.3s ease-out;
}
.fs-time {
  font-size: 120px;
  font-weight: bold;
  color: #4ac5ff;
  text-shadow: 0 0 20px rgba(80, 200, 255, 0.6);
}
.fs-task {
  margin-top: 10px;
  color: #cbe8ff;
  font-size: 18px;
  opacity: 0.9;
}
.fs-hint {
  margin-top: 6px;
  font-size: 13px;
  color: rgba(190, 210, 240, 0.8);
}
@keyframes fadeIn {
  from { opacity: 0; }
  to   { opacity: 1; }
}
@keyframes zoomIn {
  from { transform: scale(0.75); opacity: 0; }
  to   { transform: scale(1); opacity: 1; }
}
</style>
