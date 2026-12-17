<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { withBase } from 'vitepress'
import Landscape from './Landscape.vue'
import MistSky from './MistSky.vue'

// 摘录均出自原文。
const shelves = [
  {
    no: '01', title: '开发文档', note: '嵌入式 · 自动驾驶 · 编程语言', path: '/base.html',
    picks: [
      { title: 'Zephyr 自定义 BSP', meta: 'Zephyr RTOS', path: 'Zephyr RTOS/Zephyr 实战/Zephyr 自定义 BSP', excerpt: '通过 Device Tree 的方式配置外设，与 Linux 相似。' },
      { title: '移动语义与转发', meta: '现代 C++', path: '现代 C++/移动语义', excerpt: '当一个对象不再需要保留原有资源时，能不能把资源直接交给新对象？' },
      { title: '马尔科夫过程', meta: '强化学习', path: '强化学习/马尔科夫过程', excerpt: '在“探索拉杆的获奖概率”和“根据经验选择获奖最多的拉杆”中进行权衡。' },
      { title: 'STM32 外设说明', meta: 'STM32 系列', path: 'STM32 系列/STM32 外设说明', excerpt: '对各外设的作用原理、系统架构等进行描述。' }
    ]
  },
  {
    no: '02', title: '诗与散文', note: '碎笔 · 小诗 · 议论', path: '/writings.html',
    picks: [
      { title: '五月的风', meta: '2023.05.17', path: '诗与散文/五月的风', excerpt: '鸣蝉与飞鸟，白云\n呼啸的银色飞机\n淡淡的尾迹' },
      { title: '雨夜', meta: '2023.06.07', path: '诗与散文/雨夜', excerpt: '是什么\n打散了树叶的歌\n欲舞于路灯之上' },
      { title: '日出以前', meta: '2022.09.15', path: '诗与散文/日出以前', excerpt: '像一滴蓝色的墨水落入水中。' },
      { title: '旅行', meta: '2022.02.18', path: '诗与散文/旅行', excerpt: '抬头便是婀娜的云，岂不美哉？' }
    ]
  }
]

const inn = ref(null)
const cover = ref(null)
const progress = ref(0)
// 平滑后的指针位置，供封面的 3D 场景与光斑共用（不做响应式，避免每帧重渲染）
const pointer = { x: 0, y: 0 }
const target = { x: 0, y: 0 }
let raf = 0, hovering = false, fine = false, calm = false
let hero = null, reveal = null

function update() {
  progress.value = Math.max(0, Math.min(1, window.scrollY / (cover.value.offsetHeight * .75)))
}

function onMove(e) {
  if (e.pointerType === 'touch') return
  hovering = true
  target.x = e.clientX / innerWidth * 2 - 1
  target.y = e.clientY / innerHeight * 2 - 1
}
function onLeave() { hovering = false }

function tick(now) {
  raf = requestAnimationFrame(tick)
  const t = now / 1000
  // 没有指针时也轻轻摇曳，让纸雕般的纵深一直可见
  const tx = (hovering ? target.x : 0) + Math.sin(t * .21) * .2
  const ty = (hovering ? target.y : 0) + Math.sin(t * .16 + 1.7) * .12
  pointer.x += (tx - pointer.x) * .045
  pointer.y += (ty - pointer.y) * .045
  cover.value.style.setProperty('--mx', pointer.x.toFixed(4))
  cover.value.style.setProperty('--my', pointer.y.toFixed(4))
}
function run() { if (!raf && !calm) raf = requestAnimationFrame(tick) }
function halt() { if (raf) cancelAnimationFrame(raf); raf = 0 }

// 卡片随指针向光源方向倾斜，并让高光跟随指针
function tilt(e) {
  if (!fine || calm) return
  const el = e.currentTarget, r = el.getBoundingClientRect()
  const px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5
  el.style.setProperty('--rx', (-py * 7).toFixed(2) + 'deg')
  el.style.setProperty('--ry', (px * 7).toFixed(2) + 'deg')
  el.style.setProperty('--gx', ((px + .5) * 100).toFixed(1) + '%')
  el.style.setProperty('--gy', ((py + .5) * 100).toFixed(1) + '%')
}
function untilt(e) {
  e.currentTarget.style.setProperty('--rx', '0deg')
  e.currentTarget.style.setProperty('--ry', '0deg')
}

onMounted(() => {
  calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
  update()
  window.addEventListener('scroll', update, { passive: true })
  window.addEventListener('resize', update)
  if (calm) return
  window.addEventListener('pointermove', onMove, { passive: true })
  document.documentElement.addEventListener('pointerleave', onLeave)
  window.addEventListener('blur', onLeave)
  hero = new IntersectionObserver(([entry]) => entry.isIntersecting ? run() : halt())
  hero.observe(cover.value)
  // 卡片进入视口后从雾里浮现
  inn.value.classList.add('js')
  reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      entry.target.classList.add('is-in')
      reveal.unobserve(entry.target)
    }
  }, { threshold: .15 })
  inn.value.querySelectorAll('.card, .coda').forEach(el => reveal.observe(el))
})

onUnmounted(() => {
  halt()
  hero?.disconnect()
  reveal?.disconnect()
  window.removeEventListener('scroll', update)
  window.removeEventListener('resize', update)
  window.removeEventListener('pointermove', onMove)
  document.documentElement.removeEventListener('pointerleave', onLeave)
  window.removeEventListener('blur', onLeave)
})
</script>

<template>
  <main ref="inn" class="inn" :style="{ '--turn': progress }">
    <header ref="cover" class="cover">
      <MistSky :pointer="pointer" />
      <div class="stage"><Landscape /></div>
      <div class="masthead">
        <p class="eyebrow">给远道而来的客人</p>
        <h1><i>Heptari</i> 旅馆</h1>
        <a class="verse" :href="withBase('/诗与散文/五月的风.html')">是什么翻动着书页<span>，</span>五月的风<span>。</span></a>
      </div>
      <a href="#contents" class="next" aria-label="下滑阅读"><span></span></a>
    </header>

    <div id="contents">
      <div class="ambience" aria-hidden="true"><i></i><i></i><i></i></div>
      <section v-for="shelf in shelves" :key="shelf.title" class="shelf">
        <div class="heading">
          <div>
            <h2><i>{{ shelf.no }}</i>{{ shelf.title }}</h2>
            <p>{{ shelf.note }}</p>
          </div>
          <a :href="withBase(shelf.path)">查看全部 <span aria-hidden="true">↗</span></a>
        </div>
        <div class="grid">
          <a v-for="(pick, n) in shelf.picks" :key="pick.title" class="card" :class="{ poem: shelf.no === '02' }"
             :style="{ '--n': n }" :href="withBase('/' + pick.path + '.html')"
             @pointermove="tilt" @pointerleave="untilt">
            <span class="meta">{{ pick.meta }}</span>
            <h3>{{ pick.title }}</h3>
            <p>{{ pick.excerpt }}</p>
            <span class="go" aria-hidden="true">↗</span>
          </a>
        </div>
      </section>
      <em class="coda">Just do what I love.</em>
    </div>
  </main>
</template>

<style scoped>
.inn {
  font-family: var(--print);
  --sun-x: 77%;
  --sun-y: 46%;
  --sky-top: #c7d8dc;
  --sky-mid: #f5e2d2;
  --sky-low: var(--vp-c-bg);
  --sky-glow: #f0a27c;
  --sky-cloud: #fffaf2;
  --sky-rose: #f0bfa9;
  --mote-1: #f3bda0;
  --mote-2: #fbe6d6;
  --mote-3: #eeb09a;
  --wash-1: #f4c9b4;
  --wash-2: #bcd5d6;
  --wash-3: #f6dfb9;
  --card-bg: linear-gradient(140deg, rgba(255, 255, 255, .74), rgba(255, 255, 255, .42));
  --card-line: rgba(37, 37, 34, .07);
  --card-line-hover: rgba(170, 61, 37, .28);
  --card-shadow: 0 1px 0 rgba(255, 255, 255, .7) inset, 0 22px 44px -30px rgba(66, 101, 106, .45);
  --card-shadow-hover: 0 1px 0 rgba(255, 255, 255, .8) inset, 0 34px 60px -30px rgba(66, 101, 106, .6);
  --card-sheen: rgba(255, 244, 232, .85);
}
.dark .inn {
  --sky-top: #0f141b;
  --sky-mid: #272830;
  --sky-glow: #c79a6c;
  --sky-cloud: #414a5c;
  --sky-rose: #5a4550;
  --mote-1: #ffe2b0;
  --mote-2: #f3c59a;
  --mote-3: #b9d3df;
  --wash-1: #4a3238;
  --wash-2: #24383d;
  --wash-3: #463a28;
  --card-bg: linear-gradient(140deg, rgba(52, 52, 48, .62), rgba(38, 38, 35, .44));
  --card-line: rgba(255, 255, 255, .07);
  --card-line-hover: rgba(255, 153, 122, .3);
  --card-shadow: 0 1px 0 rgba(255, 255, 255, .05) inset, 0 22px 44px -30px rgba(0, 0, 0, .7);
  --card-shadow-hover: 0 1px 0 rgba(255, 255, 255, .08) inset, 0 34px 60px -28px rgba(0, 0, 0, .8);
  --card-sheen: rgba(255, 214, 180, .1);
}

/* 封面：整屏的天空、远山与标题 */
.cover {
  --mx: 0;
  --my: 0;
  position: relative;
  /* 向上延伸到导航栏底下，让天空铺满整个首屏 */
  margin-top: calc(var(--vp-nav-height) * -1);
  height: max(520px, 100svh);
  overflow: hidden;
  perspective: 1400px;
  perspective-origin: 50% 100%;
}
.stage {
  position: absolute;
  inset: 0;
  transform-style: preserve-3d;
  transform-origin: 50% 100%;
  transform: translateZ(calc(var(--turn) * 50px)) rotateX(calc(var(--my) * -2.4deg)) rotateY(calc(var(--mx) * 5deg));
}
.masthead {
  position: relative;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding-bottom: 14svh;
  text-align: center;
}
.eyebrow {
  display: flex;
  align-items: center;
  gap: 18px;
  font-size: 13px;
  letter-spacing: .5em;
  color: var(--vp-c-text-2);
}
.eyebrow::before, .eyebrow::after {
  content: '';
  width: 44px;
  height: 1px;
  background: currentColor;
  opacity: .45;
}
h1 {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: .36em;
  margin-top: 22px;
  font-size: clamp(39px, 6.7vw, 96px);
  font-weight: 400;
  letter-spacing: .08em;
  line-height: 1.2;
}
h1 i { font: italic 1.32em/1.2 'Times New Roman', serif; letter-spacing: -.045em; }
.verse { margin-top: 26px; font-size: clamp(16px, 1.45vw, 21px); letter-spacing: .18em; }
.verse span { color: var(--accent); }
.next {
  position: absolute;
  left: 50%;
  bottom: 3.5%;
  width: 1px;
  height: 54px;
  background: linear-gradient(to bottom, transparent, var(--vp-c-text-2));
  opacity: calc(.7 - var(--turn) * 1.5);
}
.next span {
  position: absolute;
  left: -2px;
  top: 0;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--accent);
}

/* 正文：两个书架 */
#contents {
  position: relative;
  width: min(88%, 1060px);
  margin: 0 auto;
  scroll-margin-top: 96px;
}
.ambience {
  position: absolute;
  inset: 0;
  overflow: clip;
  pointer-events: none;
}
/* 水彩般的色晕，衬在磨砂卡片后面 */
.ambience i {
  position: absolute;
  width: min(52vw, 760px);
  aspect-ratio: 1;
  border-radius: 50%;
  background: radial-gradient(closest-side, var(--c), transparent);
  opacity: var(--o);
  animation: wander 26s ease-in-out infinite alternate;
}
.ambience i:nth-child(1) { --c: var(--wash-1); --o: .5; top: 2%; left: -14%; }
.ambience i:nth-child(2) { --c: var(--wash-2); --o: .45; top: 34%; right: -18%; animation-duration: 32s; animation-direction: alternate-reverse; }
.ambience i:nth-child(3) { --c: var(--wash-3); --o: .5; bottom: 4%; left: 22%; animation-duration: 38s; }
.shelf { position: relative; padding-top: 84px; }
.heading {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
  padding-bottom: 20px;
  border-bottom: 1px solid var(--rule);
}
h2 { font-size: clamp(27px, 3vw, 38px); line-height: 1.4; font-weight: 500; }
h2 i { margin-right: 18px; font-size: 18px; color: var(--vp-c-brand-1); vertical-align: top; }
.heading p { margin-top: 8px; font-size: 13.5px; letter-spacing: .24em; color: var(--vp-c-text-2); }
.heading a { padding-bottom: 6px; font: 14px var(--vp-font-family-base); white-space: nowrap; }
.grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 22px;
  margin-top: 30px;
}
.card {
  --rx: 0deg;
  --ry: 0deg;
  --gx: 50%;
  --gy: 50%;
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: 228px;
  padding: 28px 30px 26px;
  border: 1px solid var(--card-line);
  border-radius: 20px;
  background: var(--card-bg);
  -webkit-backdrop-filter: blur(22px) saturate(1.2);
  backdrop-filter: blur(22px) saturate(1.2);
  box-shadow: var(--card-shadow);
  transform: perspective(900px) rotateX(var(--rx)) rotateY(var(--ry));
  transition: transform .45s cubic-bezier(.2, .7, .2, 1), box-shadow .45s, border-color .3s;
}
.card:hover {
  border-color: var(--card-line-hover);
  box-shadow: var(--card-shadow-hover);
  transition-duration: .12s, .45s, .3s;
}
.card::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: radial-gradient(380px circle at var(--gx) var(--gy), var(--card-sheen), transparent 62%);
  opacity: 0;
  transition: opacity .45s;
  pointer-events: none;
}
.card:hover::before { opacity: 1; }
.card:focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 3px; }
.meta { font: 12.5px/1.4 var(--vp-font-family-base); letter-spacing: .16em; color: var(--vp-c-text-2); }
.card h3 { margin-top: 14px; font-size: clamp(20px, 2vw, 24px); font-weight: 500; line-height: 1.5; transition: color .3s; }
.card p { margin-top: 12px; padding-right: 36px; font: 15px/1.9 var(--print); color: var(--vp-c-text-2); }
.card.poem p {
  padding-left: 16px;
  border-left: 1px solid var(--rule);
  font-size: 16px;
  line-height: 2;
  white-space: pre-line;
  color: color-mix(in srgb, var(--vp-c-text-1) 78%, transparent);
}
.go {
  position: absolute;
  right: 26px;
  bottom: 22px;
  font: 16px var(--vp-font-family-base);
  color: var(--vp-c-text-2);
  transition: transform .35s, color .3s;
}
.card:hover h3 { color: var(--vp-c-brand-1); }
.card:hover .go { transform: translate(3px, -3px); color: var(--vp-c-brand-1); }
.coda { display: block; margin: 110px 0 40px; font-size: clamp(22px, 2.4vw, 30px); text-align: center; }

@keyframes wander {
  to { transform: translate3d(6%, -8%, 0) scale(1.08); }
}
@keyframes emerge {
  from { opacity: 0; translate: 0 26px; filter: blur(10px); }
  to { opacity: 1; translate: 0 0; filter: none; }
}
.inn.js .card, .inn.js .coda { opacity: 0; }
.inn.js .is-in { animation: emerge 1s cubic-bezier(.2, .7, .2, 1) both; }
.inn.js .card.is-in { animation-delay: calc(var(--n) * 90ms); }

@media (prefers-reduced-motion: no-preference) {
  .masthead { transform: translateY(calc(9svh * var(--turn))); opacity: calc(1 - var(--turn)); }
  .next span { animation: fall 2.6s ease-in-out infinite; }
  @keyframes fall {
    0% { transform: translateY(0); opacity: 0; }
    20%, 80% { opacity: 1; }
    100% { transform: translateY(50px); opacity: 0; }
  }
}
@media (max-width: 720px) {
  .cover { height: max(460px, 100svh); }
  /* 窄屏把日月挪到右侧山尖上方，避免压住诗句 */
  .inn { --sun-x: 78%; --sun-y: 40%; }
  h1 { font-size: min(11vw, 60px); }
  .eyebrow { gap: 12px; font-size: 12px; letter-spacing: .3em; }
  .eyebrow::before, .eyebrow::after { width: 24px; }
  .verse { margin-top: 22px; letter-spacing: .08em; }
  .shelf { padding-top: 60px; }
  .heading { align-items: center; }
  .heading p { letter-spacing: .16em; }
  .grid { grid-template-columns: 1fr; gap: 16px; }
  .card { min-height: 0; padding: 24px 24px 22px; }
  .coda { margin: 72px 0 24px; }
}
</style>

<style>
/* 首页的导航栏透明地浮在天空上；窄屏滚过首屏后补上底色，避免压在正文上 */
@media (max-width: 959px) {
  .VPNavBar.home:not(.top) { background-color: var(--vp-nav-bg-color); }
  .VPNavBar.home:not(.top) .divider-line { background-color: var(--vp-c-gutter); }
}
</style>
