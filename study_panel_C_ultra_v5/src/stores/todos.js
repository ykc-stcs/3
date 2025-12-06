
import { defineStore } from 'pinia'

const KEY = 'sp_todos_ultra_v5'

export const useTodoStore = defineStore('todos', {
  state: () => ({
    items: []
  }),
  actions: {
    load() {
      const raw = localStorage.getItem(KEY)
      if (!raw) return
      try {
        this.items = JSON.parse(raw)
      } catch {
        this.items = []
      }
    },
    save() {
      localStorage.setItem(KEY, JSON.stringify(this.items))
    },
    add(text, tag = '考研') {
      const trimmed = (text || '').trim()
      if (!trimmed) return
      this.items.unshift({
        id: Date.now(),
        text: trimmed,
        tag,
        done: false,
        pomodoros: 0
      })
      this.save()
    },
    toggle(id) {
      const t = this.items.find(i => i.id === id)
      if (!t) return
      t.done = !t.done
      this.save()
    },
    remove(id) {
      this.items = this.items.filter(i => i.id !== id)
      this.save()
    },
    addPomodoroCount(id) {
      const t = this.items.find(i => i.id === id)
      if (!t) return
      t.pomodoros = (t.pomodoros || 0) + 1
      this.save()
    }
  }
})
