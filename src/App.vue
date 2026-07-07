<template>
  <!-- 根组件：路由视图挂载点，管理后台所有页面通过路由切换 -->
  <router-view />
</template>

<script setup lang="ts">
import { useThemeStore } from '@/stores/theme'
import { onMounted } from 'vue'

const themeStore = useThemeStore()

// 组件挂载时初始化主题（暗色/亮色模式）
onMounted(() => {
  themeStore.initTheme()
})
</script>

<style>
/* 全局样式重置 */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body, #app {
  height: 100%;
  width: 100%;
}

/* 自定义滚动条 */
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}

/* 暗色主题样式 */
html.dark {
  color-scheme: dark;
}

html.dark ::-webkit-scrollbar-track {
  background: #1f1f1f;
}

html.dark ::-webkit-scrollbar-thumb {
  background: #4a4a4a;
}

html.dark ::-webkit-scrollbar-thumb:hover {
  background: #6b6b6b;
}
</style>