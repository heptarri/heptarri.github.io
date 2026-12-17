<script setup>
// 纸雕山谷：每一层都放在各自的深度上，封面随指针倾斜时各层产生视差。
// 每层先按透视反向放大，抵消透视缩小，静止时与屏幕 1:1 对齐。
const DEPTH = 1400
const scale = z => (DEPTH - z) / DEPTH

// Fixed profiles keep the valley open under the poem, including on small screens.
const profiles = [
  [124, 108, 141, 97, 152, 127, 170, 145, 173, 138, 91, 116, 57, 104, 74, 100, 83],
  [86, 129, 117, 156, 143, 164, 186, 195, 178, 171, 159, 135, 148, 117, 107, 73, 108],
  [122, 151, 163, 184, 172, 194, 210, 216, 201, 191, 168, 187, 167, 147, 150, 121, 98],
  [150, 172, 198, 207, 224, 227, 244, 259, 250, 239, 222, 208, 189, 199, 172, 168, 133]
]

// Subdivide each ridge with progressively smaller, deterministic variations.
function ridge(points, layer) {
  let seed = layer + 7
  for (let level = 0; level < 5; level++) {
    const next = [points[0]]
    for (let i = 1; i < points.length; i++) {
      seed = (seed * 16807) % 2147483647
      const offset = (seed / 2147483647 - .5) * (32 - layer * 5) * .59 ** level
      next.push((points[i - 1] + points[i]) / 2 + offset, points[i])
    }
    points = next
  }
  return 'M0 340 L' + points.map((y, i) => i * 3 + ' ' + y.toFixed(1)).join(' ') + ' V340Z'
}

// 由远及近：日月、飞鸟、四层山脊，山脊之间夹着流动的雾。
const planes = [
  { name: 'moon', z: -300 },
  { name: 'birds', z: -230 },
  { name: 'ridge', z: -200, layer: 0 },
  { name: 'fog', z: -165, x: 30, y: 16, w: 62, time: 41 },
  { name: 'ridge', z: -130, layer: 1 },
  { name: 'fog', z: -95, x: 68, y: 9, w: 70, time: 34 },
  { name: 'ridge', z: -60, layer: 2 },
  { name: 'fog', z: -30, x: 44, y: 2, w: 76, time: 47 },
  { name: 'ridge', z: 0, layer: 3 }
].map(p => ({ ...p, s: scale(p.z), d: p.layer === undefined ? '' : ridge(profiles[p.layer], p.layer) }))
</script>

<template>
  <div class="landscape" aria-hidden="true">
    <div v-for="(p, k) in planes" :key="k" class="plane"
         :style="{ '--z': p.z + 'px', '--s': p.s, '--layer': p.layer ?? 0, '--x': p.x, '--y': p.y, '--w': p.w, '--time': p.time + 's' }">
      <!-- 日月位置由 --sun-x / --sun-y 决定，天空着色器里的光晕读取同一组变量 -->
      <span v-if="p.name === 'moon'" class="moon"></span>
      <svg v-else-if="p.name === 'birds'" class="birds" viewBox="0 0 100 50">
        <path d="M2 27q8 0 12 5q3-7 14-9q-10 4-13 12Q10 29 2 27M38 9q8 1 12 6q4-5 13-5q-9 2-13 8Q45 12 38 9M74 28q6-1 10 3q3-4 11-4q-8 2-11 6Q80 30 74 28"/>
      </svg>
      <span v-else-if="p.name === 'fog'" class="fog"></span>
      <svg v-else class="mountains" viewBox="0 0 1536 340" preserveAspectRatio="none">
        <defs>
          <linearGradient :id="'ridge-mist-' + p.layer" x2="0" y2="1">
            <stop stop-color="currentColor"/>
            <stop offset=".78" stop-color="currentColor" stop-opacity="0"/>
          </linearGradient>
        </defs>
        <path :d="p.d" fill="var(--vp-c-bg)"/>
        <path :d="p.d" :fill="'url(#ridge-mist-' + p.layer + ')'" :opacity=".21 + p.layer * .115"/>
      </svg>
    </div>
  </div>
</template>

<style scoped>
.landscape {
  position: absolute;
  inset: 0;
  transform-style: preserve-3d;
  pointer-events: none;
  color: #42656a;
}
.dark .landscape { color: #8badb7; }
.plane {
  position: absolute;
  inset: 0;
  transform-origin: 50% 100%;
  /* 滚动时远层下沉得更慢，山脊之间因此被拉开 */
  transform: translate3d(0, calc((3 - var(--layer)) * 22px * var(--turn, 0)), var(--z)) scale(var(--s));
}
.moon {
  position: absolute;
  left: var(--sun-x);
  bottom: var(--sun-y);
  width: clamp(46px, 5.4vw, 92px);
  aspect-ratio: 1;
  border-radius: 50%;
  background: linear-gradient(#db8f71, #f4dbc5);
  box-shadow: 0 0 60px #e8945929;
}
.dark .moon { background: linear-gradient(#ffe9bf, #d5b395); }
.birds {
  position: absolute;
  left: 19%;
  bottom: 42%;
  width: clamp(44px, 6vw, 94px);
  fill: currentColor;
}
.mountains {
  position: absolute;
  left: -6%;
  bottom: 0;
  width: 112%;
  height: 54%;
  /* 越远的山越模糊，像隔着水汽 */
  filter: blur(calc((3 - var(--layer)) * .9px));
}
.fog {
  position: absolute;
  left: calc(var(--x) - var(--w) / 2);
  bottom: var(--y);
  width: var(--w);
  height: 30%;
}
.fog::before {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(closest-side, var(--vp-c-bg), transparent);
  opacity: .8;
  animation: drift var(--time) ease-in-out infinite alternate;
}
@keyframes drift {
  from { transform: translate3d(-9%, 0, 0); }
  to { transform: translate3d(9%, 0, 0); }
}
@media (max-width: 720px) {
  .mountains { height: 41%; width: 136%; left: -18%; }
  .moon { width: clamp(40px, 12vw, 64px); }
}
@media (prefers-reduced-motion: no-preference) {
  .moon { translate: 0 calc(12svh * var(--turn, 0)); }
  .birds { translate: calc(9vw * var(--turn, 0)) calc(-4svh * var(--turn, 0)); }
}
@media (prefers-reduced-motion: reduce) {
  .fog::before { animation: none; }
}
</style>
