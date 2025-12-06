
<template>
  <div class="report-page">
    <h2>学习日报 · Ultra</h2>
    <p class="sub">
      根据今日番茄记录，自动统计各任务的专注时间分布，并生成一段可用于打卡 / 复盘的文字。
    </p>

    <section class="top">
      <div class="chart-card">
        <h3>今日任务时间占比</h3>
        <div ref="donutRef" class="chart"></div>
      </div>
      <div class="summary">
        <p>今日总番茄：{{ todaySummary.count }} 个</p>
        <p>今日总专注：{{ todaySummary.minutes }} 分钟</p>
      </div>
    </section>

    <section class="text">
      <h3>自动生成学习日报（可复制）</h3>
      <textarea
        class="report-text"
        :value="generatedText"
        readonly
      ></textarea>
    </section>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import * as echarts from 'echarts'
import { usePomoStatsStore } from '@/stores/pomostats'
import { useTodoStore } from '@/stores/todos'

const statsStore = usePomoStatsStore()
const todoStore = useTodoStore()
statsStore.load()
todoStore.load()

const donutRef = ref(null)
let donutChart = null

const todayKey = new Date().toISOString().slice(0, 10)
const todaySummary = computed(
  () => statsStore.history[todayKey] || { minutes: 0, count: 0 }
)

const taskMap = computed(() => {
  const map = {}
  statsStore.logs
    .filter(l => l.date === todayKey && l.taskId)
    .forEach(l => {
      if (!map[l.taskId]) map[l.taskId] = 0
      map[l.taskId] += l.minutes || 0
    })
  return map
})

const donutData = computed(() => {
  const arr = []
  for (const [taskId, mins] of Object.entries(taskMap.value)) {
    const t = todoStore.items.find(i => i.id == taskId)
    const name = t ? t.text : '未命名任务'
    arr.push({ name, value: mins })
  }
  if (!arr.length && todaySummary.value.minutes) {
    arr.push({ name: '未绑定任务', value: todaySummary.value.minutes })
  }
  return arr
})

const generatedText = computed(() => {
  if (!todaySummary.value.count) {
    return '今天尚未完成任何番茄，可以从一个小任务开始，先专注 25 分钟。'
  }
  let parts = []
  if (donutData.value.length) {
    donutData.value.forEach(d => {
      parts.push(`${d.name} 约 ${d.value} 分钟`)
    })
  }
  const detail = parts.length
    ? parts.join('；')
    : '主要专注在未绑定的临时任务上'
  return `今日共完成 ${todaySummary.value.count} 个番茄，总专注时长约 ${todaySummary.value.minutes} 分钟。主要投入在：${detail}。整体来看，专注节奏还不错，建议继续保持稳定输出，并在睡前进行一次 5 分钟的简要复盘。`
})

function renderDonut() {
  if (!donutRef.value) return
  if (!donutChart) {
    donutChart = echarts.init(donutRef.value)
  }
  donutChart.setOption({
    backgroundColor: 'transparent',
    tooltip: { trigger: 'item' },
    series: [
      {
        type: 'pie',
        radius: ['45%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 8,
          borderColor: '#050816',
          borderWidth: 2
        },
        label: { show: false },
        emphasis: {
          label: { show: true, fontSize: 14, fontWeight: 'bold' }
        },
        data: donutData.value
      }
    ]
  })
}

onMounted(() => {
  renderDonut()
  window.addEventListener('resize', () => {
    donutChart && donutChart.resize()
  })
})
</script>

<style scoped>
.report-page {
  height: 100%;
  display: flex;
  flex-direction: column;
}
h2 {
  margin: 0 0 4px;
}
.sub {
  margin: 0 0 14px;
  font-size: 13px;
  color: rgba(200, 220, 255, 0.85);
}
.top {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 14px;
  margin-bottom: 16px;
}
.chart-card {
  border-radius: 16px;
  padding: 10px 12px;
  background: rgba(5, 20, 48, 0.95);
  border: 1px solid rgba(120, 180, 255, 0.8);
}
.chart {
  width: 100%;
  height: 260px;
}
.summary {
  border-radius: 16px;
  padding: 12px 14px;
  background: rgba(6, 22, 54, 0.96);
  border: 1px solid rgba(140, 195, 255, 0.8);
  font-size: 14px;
  color: rgba(210, 230, 255, 0.95);
  display: flex;
  flex-direction: column;
  gap: 6px;
  justify-content: center;
}
.text h3 {
  margin: 0 0 6px;
}
.report-text {
  width: 100%;
  min-height: 120px;
  border-radius: 14px;
  border: 1px solid rgba(150, 205, 255, 0.9);
  background: rgba(5, 18, 40, 0.95);
  color: #e5f2ff;
  padding: 10px 12px;
  font-size: 13px;
  resize: vertical;
}
</style>
