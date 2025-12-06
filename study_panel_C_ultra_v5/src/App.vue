
<template>
  <div class="app-bg">
    <router-view />
  </div>
</template>

<script setup>
</script>

<style>
:root {
  --blue-main: #1b96ff;
  --blue-soft: #44c0ff;
  --blue-neon: #22e0ff;
  --text-main: #e5f2ff;
  --text-soft: #a9bcdd;
  --panel-bg: rgba(5, 18, 40, 0.96);
  --panel-border: rgba(160, 210, 255, 0.8);
}

*,
*::before,
*::after {
  box-sizing: border-box;
}

html,
body {
  margin: 0;
  padding: 0;
  height: 100%;
}

body {
  font-family: "Segoe UI", -apple-system, BlinkMacSystemFont, system-ui, sans-serif;
  background:
    radial-gradient(circle at 0% 0%, rgba(0, 198, 255, 0.24), transparent 60%),
    radial-gradient(circle at 100% 100%, rgba(0, 114, 255, 0.22), transparent 60%),
    linear-gradient(145deg, #050816, #02030a 70%);
  color: var(--text-main);
  color-scheme: dark;
}

.app-bg {
  min-height: 100vh;
  display: flex;
  align-items: stretch;
  justify-content: center;
  padding: 20px;
}
</style>
