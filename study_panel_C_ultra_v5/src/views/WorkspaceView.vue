
<template>
  <div class="workspace">
    <section class="left">
      <TodoList
        :selected-id="focusStore.currentTaskId"
        @select-task="handleSelectTask"
      />
    </section>
    <section class="right">
      <PomodoroPanel :task="currentTask" />
    </section>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useTodoStore } from '@/stores/todos'
import { useFocusStore } from '@/stores/focus'
import TodoList from '@/components/TodoList.vue'
import PomodoroPanel from '@/components/PomodoroPanel.vue'

const todoStore = useTodoStore()
const focusStore = useFocusStore()

onMounted(() => {
  todoStore.load()
})

const currentTask = computed(() =>
  todoStore.items.find(t => t.id === focusStore.currentTaskId) || null
)

function handleSelectTask(task) {
  focusStore.setTask(task?.id ?? null)
}
</script>

<style scoped>
.workspace {
  height: 100%;
  display: grid;
  grid-template-columns: 1.4fr 1fr;
  gap: 18px;
}
.left,
.right {
  border-radius: 20px;
  padding: 16px 18px;
  backdrop-filter: blur(22px);
  background: rgba(5, 18, 40, 0.96);
  border: 1px solid rgba(150, 200, 255, 0.75);
  overflow: hidden;
}
.left {
  display: flex;
  flex-direction: column;
}
.right {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
}
</style>
