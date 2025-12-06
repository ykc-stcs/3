
import { defineStore } from 'pinia'

export const useFocusStore = defineStore('focus', {
  state: () => ({
    currentTaskId: null
  }),
  actions: {
    setTask(id) {
      this.currentTaskId = id
    }
  }
})
