<script setup>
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
const ridges = profiles.map(ridge)
</script>

<template>
  <div class="landscape" aria-hidden="true">
    <span class="moon"></span>
    <svg class="birds" viewBox="0 0 100 50">
      <path d="M2 27q8 0 12 5q3-7 14-9q-10 4-13 12Q10 29 2 27M38 9q8 1 12 6q4-5 13-5q-9 2-13 8Q45 12 38 9M74 28q6-1 10 3q3-4 11-4q-8 2-11 6Q80 30 74 28"/>
    </svg>
    <svg class="mountains" viewBox="0 0 1536 340" preserveAspectRatio="none">
      <defs>
        <path v-for="(d, i) in ridges" :id="'ridge-' + i" :key="i" :d="d"/>
        <linearGradient id="mist" x2="0" y2="1">
          <stop stop-color="currentColor"/>
          <stop offset=".78" stop-color="currentColor" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <g v-for="(_, i) in ridges" :key="i" :style="{ '--layer': i }">
        <use :href="'#ridge-' + i" fill="var(--vp-c-bg)"/>
        <use :href="'#ridge-' + i" fill="url(#mist)" :opacity=".21 + i * .115"/>
      </g>
    </svg>
  </div>
</template>

<style scoped>
.landscape {
  position: absolute;
  inset: 0 auto 0 50%;
  transform: translateX(-50%);
  width: 100vw;
  overflow: hidden;
  pointer-events: none;
  color: #42656a;
  mask-image: linear-gradient(black 74%, transparent 99%);
}
.dark .landscape { color: #8badb7; }
.moon {
  position: absolute;
  left: 77%;
  bottom: 46%;
  width: clamp(46px, 5.4vw, 92px);
  aspect-ratio: 1;
  border-radius: 50%;
  background: linear-gradient(#db8f71, #f4dbc5);
  box-shadow: 0 0 60px #e8945929;
}
.dark .moon { background: linear-gradient(#ffe9bf, #d5b395); }
.birds { position: absolute; bottom: 42%; left: 19%; width: clamp(44px, 6vw, 94px); fill: currentColor; }
.mountains { position: absolute; bottom: 0; width: 100%; height: 54%; }
@media (max-width: 720px) {
  .mountains { height: 41%; width: 135%; left: -17%; }
  .moon { bottom: 32%; left: 78%; }
  .birds { bottom: 33%; left: 12%; }
}
@media (prefers-reduced-motion: no-preference) {
  .moon { transform: translateY(calc(12svh * var(--turn))); }
  .birds { transform: translate(calc(9vw * var(--turn)), calc(-4svh * var(--turn))); }
  .mountains g { transform: translateY(calc((3 - var(--layer)) * 22px * var(--turn))); }
}
</style>
