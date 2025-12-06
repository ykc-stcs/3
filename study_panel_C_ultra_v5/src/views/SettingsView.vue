
<template>
  <div class="wrap">
    <h2>设置与说明</h2>
   

    <section class="goal-sec">
      <h3>每日专注目标</h3>
      <p class="sub">
        修改后的目标会影响工作台下方进度条以及统计页中的完成度计算。
      </p>
      <div class="form-row">
        <label>
          今日目标专注分钟数
          <input
            type="number"
            min="0"
            v-model.number="minutes"
            @change="updateMinutes"
          />
        </label>
        <label>
          今日目标番茄次数
          <input
            type="number"
            min="0"
            v-model.number="pomos"
            @change="updatePomos"
          />
        </label>
      </div>
    </section>

   
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useGoalsStore } from '@/stores/goals'

const goals = useGoalsStore()
goals.load()

const minutes = ref(goals.dailyMinutes)
const pomos = ref(goals.dailyPomos)

function updateMinutes() {
  goals.setDailyMinutes(minutes.value)
}
function updatePomos() {
  goals.setDailyPomos(pomos.value)
}
</script>

<style scoped>
.wrap {
  max-width: 760px;
}
h2 {
  margin-top: 0;
}
.goal-sec {
  margin-top: 12px;
  margin-bottom: 18px;
}
.sub {
  font-size: 13px;
  color: rgba(200, 220, 255, 0.85);
}
.form-row {
  margin-top: 8px;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}
label {
  display: flex;
  flex-direction: column;
  font-size: 13px;
  color: #e5f2ff;
}
input {
  margin-top: 4px;
  padding: 6px 8px;
  border-radius: 10px;
  border: 1px solid rgba(150, 200, 255, 0.9);
  background: rgba(4, 16, 36, 0.96);
  color: #e5f2ff;
}
.desc ul {
  font-size: 14px;
}
</style>
