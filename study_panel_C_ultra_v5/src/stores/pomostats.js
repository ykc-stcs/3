
import { defineStore } from 'pinia'

const KEY = 'sp_pomo_stats_ultra_v5'

export const usePomoStatsStore = defineStore('pomostats', {
  state: () => ({
    history: {},
    logs: []
  }),
  actions: {
    load() {
      const raw = localStorage.getItem(KEY)
      if (!raw) return
      try {
        const data = JSON.parse(raw)
        this.history = data.history || {}
        this.logs = data.logs || []
      } catch {
        this.history = {}
        this.logs = []
      }
    },
    save() {
      localStorage.setItem(KEY, JSON.stringify({
        history: this.history,
        logs: this.logs
      }))
    },
    logPomodoro(minutes, taskId, mode) {
      const m = Number(minutes) || 0
      const now = new Date()
      const dateKey = now.toISOString().slice(0, 10)
      if (!this.history[dateKey]) {
        this.history[dateKey] = { minutes: 0, count: 0 }
      }
      this.history[dateKey].minutes += m
      this.history[dateKey].count += 1
      this.logs.push({
        id: Date.now(),
        date: dateKey,
        minutes: m,
        taskId,
        mode,
        ts: now.toISOString()
      })
      this.save()
    }
  },
  getters: {
    last7Days(state) {
      const res = []
      const today = new Date()
      for (let i = 6; i >= 0; i--) {
        const d = new Date(today)
        d.setDate(today.getDate() - i)
        const key = d.toISOString().slice(0, 10)
        const label = `${d.getMonth() + 1}/${d.getDate()}`
        const day = state.history[key] || { minutes: 0, count: 0 }
        res.push({ key, label, ...day })
      }
      return res
    }
  }
})
