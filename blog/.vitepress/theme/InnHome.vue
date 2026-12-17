<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import Landscape from './Landscape.vue'
import { withBase } from 'vitepress'

const shelves = [
  {
    title: '开发文档', path: '/base.html',
    picks: [
      ['Zephyr 自定义 BSP', 'Zephyr RTOS', 'Zephyr RTOS/Zephyr 实战/Zephyr 自定义 BSP'],
      ['移动语义与转发', '现代 C++', '现代 C++/移动语义'],
      ['马尔科夫过程', '强化学习', '强化学习/马尔科夫过程'],
      ['STM32 外设说明', 'STM32 系列', 'STM32 系列/STM32 外设说明']
    ]
  },
  {
    title: '诗与散文', path: '/writings.html',
    picks: [
      ['五月的风', '2023.05.17'],
      ['雨夜', '2023.06.07'],
      ['日出以前', '2022.09.15'],
      ['旅行', '2022.02.18']
    ]
  }
]

const cover = ref(null)
const progress = ref(0)
function update() {
  progress.value = Math.max(0, Math.min(1, window.scrollY / (cover.value.offsetHeight * .75)))
}
onMounted(() => {
  update()
  window.addEventListener('scroll', update, { passive: true })
  window.addEventListener('resize', update)
})
onUnmounted(() => {
  window.removeEventListener('scroll', update)
  window.removeEventListener('resize', update)
})
</script>

<template>
  <main class="inn" :style="{ '--turn': progress }">
    <header ref="cover" class="cover">
      <Landscape />
      <div class="masthead">
        <h1><i>Heptari</i> 旅馆</h1>
        <a class="verse" :href="withBase('/诗与散文/五月的风.html')">是什么翻动着书页<span>，</span>五月的风<span>。</span></a>
      </div>
      <a href="#contents" class="next" aria-label="下滑阅读">
        <svg viewBox="0 0 24 52" aria-hidden="true"><path d="M12 0v50M3 40l9 10 9-10"/></svg>
      </a>
    </header>
    <div id="contents">
      <section v-for="(shelf, i) in shelves" :key="shelf.title">
        <div class="heading">
          <h2><i>0{{ i + 1 }}</i>{{ shelf.title }}</h2>
          <a :href="withBase(shelf.path)">查看全部 ↗</a>
        </div>
        <div class="list">
          <a v-for="[title, info, path] in shelf.picks" :key="title" class="entry"
             :href="withBase('/' + (path || '诗与散文/' + title) + '.html')">
            {{ title }}<small>{{ info }}</small><span>↗</span>
          </a>
        </div>
      </section>
    </div>
    <em>Just do what I love.</em>
  </main>
</template>

<style scoped>
.inn { width: min(88%, 1060px); margin: auto; font-family: var(--print); }
.cover {
  height: max(420px, 76svh);
  display: grid;
  place-items: center;
  position: relative;
}
.masthead { position: relative; text-align: center; margin-bottom: 20svh; }
h1 {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: .36em;
  font-size: clamp(39px, 6.7vw, 96px);
  font-weight: 400;
  letter-spacing: .08em;
  line-height: 1.2;
}
h1 i { font: italic 1.32em/1.2 'Times New Roman', serif; letter-spacing: -.045em; }
.verse { display: inline-block; margin-top: 24px; font-size: clamp(16px, 1.45vw, 21px); letter-spacing: .18em; }
.verse span { color: var(--accent); }
.next { position: absolute; bottom: 3%; padding: 16px; }
.next svg { width: 17px; stroke: currentColor; fill: none; stroke-width: 1.4; transition: translate .3s; }
.next:hover svg { translate: 0 8px; }
#contents { scroll-margin-top: 112px; }
section { display: grid; grid-template-columns: 38% 1fr; border-top: 1px solid var(--rule); padding: 32px 0 92px; }
.heading { align-self: start; position: sticky; top: 100px; }
h2 { font-size: clamp(26px, 3vw, 38px); line-height: 1.6; font-weight: 500; }
h2 i { font-size: 18px; color: var(--vp-c-brand-1); margin-right: 20px; vertical-align: top; }
.heading a { display: inline-block; margin: 16px 0 0 40px; font: 14px var(--vp-font-family-base); }
.entry { display: flex; align-items: center; padding: 24px 0; border-bottom: 1px solid var(--rule); font-size: clamp(18px, 1.9vw, 26px); }
small { margin-left: auto; color: var(--vp-c-text-2); font: 14px var(--vp-font-family-base); }
.entry span { margin-left: 24px; font-size: 20px; }
a { transition: color .25s; }
a:hover { color: var(--vp-c-brand-1); }
em { display: block; font-size: 28px; text-align: center; margin: 28px 0 80px; }
@media (prefers-reduced-motion: no-preference) {
  .masthead { transform: translateY(calc(9svh * var(--turn))); opacity: calc(1 - var(--turn)); }
  .next { opacity: calc(1 - var(--turn) * 2); }
  section:first-child .list { transform: translateY(calc(44px * (1 - var(--turn)))); }
  .entry { transition: padding .25s, color .25s; }
  .entry:hover { padding-left: 10px; }
  @supports (animation-timeline: view()) {
    .entry { animation: arrive linear both; animation-timeline: view(); animation-range: entry 0% entry 100%; }
    @keyframes arrive { from { opacity: .35; transform: translateY(16px); } }
  }
}
@media (max-width: 720px) {
  .cover { height: max(380px, 68svh); }
  h1 { font-size: min(11vw, 60px); }
  .masthead { margin-bottom: 16svh; }
  .verse { letter-spacing: .08em; margin-top: 26px; }
  section { display: block; padding: 18px 0 60px; }
  .heading { position: static; display: flex; align-items: center; justify-content: space-between; }
  .heading a { margin: 0; }
  .entry { padding: 20px 0; }
  small { font-size: 12px; }
  .entry span { margin-left: 10px; }
}
</style>
