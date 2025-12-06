
<template>
  <div class="stats-page">
    <header class="header">
      <div>
        <h2>学习统计面板 · Ultra</h2>
        <p class="sub">
          最近 7 天的番茄数量与专注分钟趋势，同时给出一个「专注力雷达图」，方便在答辩时展示数据分析能力。
        </p>
      </div>
      <div class="summary">
        <div class="card">
          <span class="label">累计番茄</span>
          <span class="value">{{ totalPomodoros }}</span>
        </div>
        <div class="card">
          <span class="label">累计专注时间</span>
          <span class="value">{{ totalMinutes }} min</span>
        </div>
      </div>
    </header>

    <section class="charts">
      <div class="chart-card">
        <h3>最近 7 天番茄数量</h3>
        <div ref="barRef" class="chart"></div>
      </div>
      <div class="chart-card">
        <h3>最近 7 天专注分钟数</h3>
        <div ref="lineRef" class="chart"></div>
      </div>
      <div class="chart-card chart-wide">
        <h3>专注能力雷达图（示意）</h3>
        <div ref="radarRef" class="chart"></div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { onMounted, ref, computed } from 'vue'
import { usePomoStatsStore } from '@/stores/pomostats'
import * as echarts from 'echarts'

const statsStore = usePomoStatsStore()
statsStore.load()

const barRef = ref(null)
const lineRef = ref(null)
const radarRef = ref(null)
let barChart = null
let lineChart = null
let radarChart = null

const last7 = computed(() => statsStore.last7Days)
const totalPomodoros = computed(() =>
  Object.values(statsStore.history).reduce((s, d) => s + (d.count || 0), 0)
)
const totalMinutes = computed(() =>
  Object.values(statsStore.history).reduce((s, d) => s + (d.minutes || 0), 0)
)

const radarData = computed(() => {
  const days = last7.value
  if (!days.length) {
    return [0, 0, 0, 0, 0]
  }
  const counts = days.map(d => d.count || 0)
  const minutes = days.map(d => d.minutes || 0)
  const totalCount = counts.reduce((s, v) => s + v, 0)
  const totalMin = minutes.reduce((s, v) => s + v, 0)

  const avgCount = counts.length ? totalCount / counts.length : 0
  const avgMin = minutes.length ? totalMin / minutes.length : 0

  const stability = counts.length
    ? counts.map((c) => Math.abs(c - avgCount)).reduce((s, v) => s + v, 0) / counts.length
    : 0
  const stabilityScore = 100 - Math.min(100, stability * 25)

  const continuityScore = Math.min(100, (days.filter(d => d.count > 0).length / days.length) * 100)
  const totalScore = Math.min(100, (totalMin / 300) * 100)

  const dailyScore = Math.min(100, (avgMin / 60) * 100)
  const intensity = Math.min(100, (avgCount / 6) * 100)

  return [dailyScore, continuityScore, stabilityScore, intensity, totalScore]
})

function renderCharts() {
  const labels = last7.value.map(d => d.label)
  const counts = last7.value.map(d => d.count)
  const mins = last7.value.map(d => d.minutes)

  if (barRef.value && !barChart) {
    barChart = echarts.init(barRef.value)
  }
  if (lineRef.value && !lineChart) {
    lineChart = echarts.init(lineRef.value)
  }
  if (radarRef.value && !radarChart) {
    radarChart = echarts.init(radarRef.value)
  }

  if (barChart) {
    barChart.setOption({
      backgroundColor: 'transparent',
      tooltip: { trigger: 'axis' },
      grid: { left: 30, right: 10, top: 30, bottom: 30 },
      xAxis: {
        type: 'category',
        data: labels,
        axisLine: { lineStyle: { color: '#9fb5ff' } },
        axisLabel: { color: '#d7e3ff' }
      },
      yAxis: {
        type: 'value',
        axisLine: { lineStyle: { color: '#9fb5ff' } },
        splitLine: { lineStyle: { color: 'rgba(120,160,230,0.25)' } },
        axisLabel: { color: '#d7e3ff' }
      },
      series: [
        {
          name: '番茄数',
          type: 'bar',
          data: counts,
          barWidth: 18,
          itemStyle: {
            borderRadius: [8, 8, 2, 2]
          }
        }
      ]
    })
  }

  if (lineChart) {
    lineChart.setOption({
      backgroundColor: 'transparent',
      tooltip: { trigger: 'axis' },
      grid: { left: 30, right: 10, top: 30, bottom: 30 },
      xAxis: {
        type: 'category',
        data: labels,
        boundaryGap: false,
        axisLine: { lineStyle: { color: '#9fb5ff' } },
        axisLabel: { color: '#d7e3ff' }
      },
      yAxis: {
        type: 'value',
        axisLine: { lineStyle: { color: '#9fb5ff' } },
        splitLine: { lineStyle: { color: 'rgba(120,160,230,0.25)' } },
        axisLabel: { color: '#d7e3ff' }
      },
      series: [
        {
          name: '专注分钟',
          type: 'line',
          data: mins,
          smooth: true,
          areaStyle: {
            opacity: 0.25
          }
        }
      ]
    })
  }

  if (radarChart) {
    radarChart.setOption({
      backgroundColor: 'transparent',
      tooltip: {},
      radar: {
        indicator: [
          { name: '日均专注', max: 100 },
          { name: '持续性', max: 100 },
          { name: '稳定性', max: 100 },
          { name: '强度', max: 100 },
          { name: '总完成度', max: 100 }
        ],
        splitNumber: 4,
        axisName: { color: '#d7e3ff' },
        splitLine: { lineStyle: { color: 'rgba(150,190,255,0.6)' } },
        splitArea: { areaStyle: { color: ['rgba(30,60,120,0.4)', 'rgba(20,40,80,0.4)'] } },
        axisLine: { lineStyle: { color: 'rgba(150,190,255,0.6)' } }
      },
      series: [
        {
          type: 'radar',
          data: [
            {
              value: radarData.value,
              name: '专注能力',
              areaStyle: { opacity: 0.35 }
            }
          ]
        }
      ]
    })
  }
}

onMounted(() => {
  renderCharts()
  window.addEventListener('resize', () => {
    barChart && barChart.resize()
    lineChart && lineChart.resize()
    radarChart && radarChart.resize()
  })
})
</script>

<style scoped>
.stats-page {
  height: 100%;
  display: flex;
  flex-direction: column;
}
.header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 14px;
  margin-bottom: 14px;
}
h2 {
  margin: 0 0 4px;
}
.sub {
  margin: 0;
  font-size: 13px;
  color: rgba(200, 220, 255, 0.85);
}
.summary {
  display: flex;
  gap: 10px;
}
.card {
  min-width: 140px;
  padding: 8px 12px;
  border-radius: 14px;
  background: rgba(10, 30, 80, 0.9);
  border: 1px solid rgba(120, 180, 255, 0.9);
  display: flex;
  flex-direction: column;
}
.label {
  font-size: 11px;
  color: rgba(200, 220, 255, 0.85);
}
.value {
  font-size: 18px;
  font-weight: 600;
}
.charts {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  grid-auto-rows: 300px;
  gap: 14px;
}
.chart-card {
  border-radius: 16px;
  padding: 10px 12px;
  background: rgba(5, 20, 48, 0.96);
  border: 1px solid rgba(120, 180, 255, 0.9);
  display: flex;
  flex-direction: column;
}
.chart-card h3 {
  margin: 0 0 6px;
  font-size: 14px;
}
.chart {
  width: 100%;
  flex: 1;
}
.chart-wide {
  grid-column: 1 / span 2;
}
</style>
