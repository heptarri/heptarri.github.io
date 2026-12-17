<script setup lang="ts">
import InnHome from './InnHome.vue'
import { useData } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import './docs.css'
import { computed, nextTick, provide, ref } from 'vue'

const { isDark, page, frontmatter } = useData()

const folders = computed(() => page.value.relativePath.split('/').slice(0, -1))
const isGuide = computed(() =>
  page.value.relativePath === 'base.md' ||
  (folders.value.length > 0 && folders.value[0] !== '诗与散文')
)
const copyStatus = ref('复制链接')
async function copyLink() {
  try {
    await navigator.clipboard.writeText(location.href)
    copyStatus.value = '已复制'
  } catch {
    copyStatus.value = '复制失败'
  }
  setTimeout(() => { copyStatus.value = '复制链接' }, 1800)
}
function search() {
  document.querySelector<HTMLButtonElement>('.VPNavBarSearchButton')?.click()
}

const enableTransitions = () =>
  'startViewTransition' in document &&
  window.matchMedia('(prefers-reduced-motion: no-preference)').matches

provide('toggle-appearance', async ({ clientX: x, clientY: y }: MouseEvent) => {
  if (!enableTransitions()) {
    isDark.value = !isDark.value
    return
  }

  const clipPath = [
    `circle(0px at ${x}px ${y}px)`,
    `circle(${Math.hypot(
      Math.max(x, innerWidth - x),
      Math.max(y, innerHeight - y)
    )}px at ${x}px ${y}px)`
  ]

  await document.startViewTransition(async () => {
    isDark.value = !isDark.value
    await nextTick()
  }).ready

  document.documentElement.animate(
    { clipPath: isDark.value ? clipPath.reverse() : clipPath },
    {
      duration: 300,
      easing: 'ease-in',
      fill: 'forwards',
      pseudoElement: `::view-transition-${isDark.value ? 'old' : 'new'}(root)`
    }
  )
})
</script>

<template>
  <DefaultTheme.Layout :class="{ guide: isGuide }">
    <template #sidebar-nav-before>
      <button v-if="isGuide" class="guide-search" @click="search">
        <span class="vpi-search" />搜索文档<kbd>/</kbd>
      </button>
    </template>
    <template #home-hero-before><InnHome /></template>
    <template #doc-before>
      <div v-if="isGuide" class="guide-tools">
        <nav aria-label="文章路径">
          <a href="/base.html">开发文档</a>
          <span v-for="(folder, index) in folders" :key="index">{{ folder }}</span>
        </nav>
        <button @click="copyLink" aria-live="polite">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
            <rect x="8" y="8" width="13" height="13" rx="2"/>
            <path d="M15 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h1"/>
          </svg>{{ copyStatus }}
        </button>
      </div>
      <header v-if="page.relativePath.startsWith('诗与散文/')" class="literary-title">
        <h1>{{ page.title }}</h1>
        <time v-if="frontmatter.date">{{ String(frontmatter.date).slice(0, 10) }}</time>
      </header>
    </template>
  </DefaultTheme.Layout>
</template>

<style>
::view-transition-old(root),
::view-transition-new(root) {
  animation: none;
  mix-blend-mode: normal;
}

::view-transition-old(root),
.dark::view-transition-new(root) {
  z-index: 1;
}

::view-transition-new(root),
.dark::view-transition-old(root) {
  z-index: 9999;
}

.VPSwitchAppearance {
  width: 22px !important;
}

.VPSwitchAppearance .check {
  transform: none !important;
}
</style>