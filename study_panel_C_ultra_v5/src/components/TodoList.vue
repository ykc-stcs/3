
<template>
  <div class="wrap">
    <header class="header">
      <div>
        <h2>任务清单</h2>
        <p class="sub">
          点击某一任务即可与右侧番茄钟绑定，完成后会自动记录到该任务。
        </p>
      </div>
      <div class="summary">
        <span>总任务：{{ total }}</span>
        <span>已完成：{{ doneCount }}</span>
      </div>
    </header>

    <form class="add-row" @submit.prevent="addTask">
      <input
        v-model="text"
        class="task-input"
        placeholder="输入新的任务，例如：复习 408 操作系统章节"
      />
      <select v-model="tag" class="tag-select">
        <option value="考研">考研</option>
        <option value="专业课">专业课</option>
        <option value="英语">英语</option>
        <option value="复盘">复盘</option>
        <option value="其他">其他</option>
      </select>
      <button class="btn-add" type="submit">添加</button>
    </form>

    <ul class="list">
      <li
        v-for="item in items"
        :key="item.id"
        class="item-row"
        :class="{ selected: item.id === selectedId }"
        @click="selectTask(item)"
      >
        <label class="left">
          <input
            type="checkbox"
            :checked="item.done"
            @click.stop="toggleDone(item.id)"
          />
          <div class="text-block">
            <div class="title-row">
              <span class="task-text" :class="{ done: item.done }">
                {{ item.text }}
              </span>
              <span class="tag">{{ item.tag }}</span>
            </div>
            <p class="meta">
              已完成番茄：{{ item.pomodoros || 0 }}
            </p>
          </div>
        </label>
        <button class="btn-del" @click.stop="removeTask(item.id)">
          删
        </button>
      </li>
    </ul>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useTodoStore } from '@/stores/todos'

const props = defineProps({
  selectedId: {
    type: [Number, String, null],
    default: null
  }
})

const emit = defineEmits(['select-task'])
const todoStore = useTodoStore()

const text = ref('')
const tag = ref('考研')

const items = computed(() => todoStore.items)
const total = computed(() => items.value.length)
const doneCount = computed(() => items.value.filter(i => i.done).length)

function addTask() {
  if (!text.value.trim()) return
  todoStore.add(text.value, tag.value)
  text.value = ''
}

function toggleDone(id) {
  todoStore.toggle(id)
}

function removeTask(id) {
  todoStore.remove(id)
}

function selectTask(item) {
  emit('select-task', item)
}
</script>

<style scoped>
.wrap {
  display: flex;
  flex-direction: column;
  height: 100%;
}
.header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
  gap: 16px;
}
h2 {
  margin: 0 0 4px;
}
.sub {
  margin: 0;
  font-size: 13px;
  color: rgba(200, 220, 255, 0.8);
}
.summary {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  font-size: 13px;
  color: rgba(200, 220, 255, 0.9);
  gap: 3px;
}
.add-row {
  display: flex;
  gap: 8px;
  margin-bottom: 14px;
}
.task-input {
  flex: 1;
  padding: 8px 12px;
  border-radius: 999px;
  border: 1px solid rgba(144, 198, 255, 0.9);
  background: rgba(4, 20, 40, 0.85);
  color: #cbe4ff;
  outline: none;
}
.task-input::placeholder {
  color: rgba(180, 210, 255, 0.6);
}
.tag-select {
  padding: 8px 10px;
  border-radius: 999px;
  border: 1px solid rgba(144, 198, 255, 0.9);
  background: rgba(4, 20, 40, 0.85);
  color: #cbe4ff;
}
.btn-add {
  padding: 8px 16px;
  border-radius: 999px;
  border: none;
  cursor: pointer;
  background: linear-gradient(135deg, #1b96ff, #44c0ff);
  color: #fff;
  font-weight: 600;
}
.list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  overflow: auto;
}
.item-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 10px;
  border-radius: 14px;
  backdrop-filter: blur(12px);
  background: rgba(3, 18, 36, 0.9);
  border: 1px solid rgba(130, 187, 255, 0.5);
  cursor: pointer;
  transition: box-shadow 0.15s ease, transform 0.12s ease, border-color 0.12s ease;
}
.item-row:hover {
  box-shadow: 0 0 14px rgba(60, 170, 255, 0.7);
  transform: translateY(-1px);
}
.item-row.selected {
  border-color: rgba(64, 190, 255, 1);
  box-shadow: 0 0 18px rgba(64, 190, 255, 0.9);
}
.left {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 1;
}
.left input[type='checkbox'] {
  width: 16px;
  height: 16px;
}
.text-block {
  flex: 1;
}
.title-row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 8px;
}
.task-text {
  color: #cbe4ff;
}
.task-text.done {
  color: rgba(200, 220, 240, 0.5);
  text-decoration: line-through;
}
.tag {
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 999px;
  border: 1px solid rgba(150, 210, 255, 0.9);
  color: rgba(210, 230, 255, 0.95);
}
.meta {
  margin: 4px 0 0;
  font-size: 12px;
  color: rgba(190, 210, 240, 0.8);
}
.btn-del {
  padding: 4px 9px;
  border-radius: 999px;
  border: none;
  cursor: pointer;
  background: #ff6b7a;
  color: #fff;
  font-size: 12px;
}
</style>
