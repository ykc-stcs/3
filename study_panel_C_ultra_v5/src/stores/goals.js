
import { defineStore } from 'pinia'

const KEY = 'sp_goals_ultra_v5'

export const useGoalsStore = defineStore('goals', {
  state: () => ({
    dailyMinutes: 150,
    dailyPomos: 6
  }),
  actions: {
    load() {
      const raw = localStorage.getItem(KEY)
      if (!raw) return
      try {
        const data = JSON.parse(raw)
        if (typeof data.dailyMinutes === 'number') this.dailyMinutes = data.dailyMinutes
        if (typeof data.dailyPomos === 'number') this.dailyPomos = data.dailyPomos
      } catch {}
    },
    save() {
      localStorage.setItem(KEY, JSON.stringify({
        dailyMinutes: this.dailyMinutes,
        dailyPomos: this.dailyPomos
      }))
    },
    setDailyMinutes(v) {
      this.dailyMinutes = Math.max(0, Number(v) || 0)
      this.save()
    },
    setDailyPomos(v) {
      this.dailyPomos = Math.max(0, Number(v) || 0)
      this.save()
    }
  }
})
