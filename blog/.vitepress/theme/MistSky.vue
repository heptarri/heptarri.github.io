<script setup>
// 封面天空：WebGL 着色器画出缓慢流动的晨雾与日晕，2D 画布叠加一层带景深的光斑。
// 配色全部来自 CSS 变量，主题切换时重新读取；不支持 WebGL 时退化为 CSS 渐变。
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { useData } from 'vitepress'

const props = defineProps({ pointer: { type: Object, required: true } })
const { isDark } = useData()

const root = ref(null)
const sky = ref(null)
const motes = ref(null)

const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * .5 + .5;
  gl_Position = vec4(aPos, 0., 1.);
}`

const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uPointer;
uniform vec2 uSun;
uniform vec3 uTop;
uniform vec3 uMid;
uniform vec3 uLow;
uniform vec3 uGlow;
uniform vec3 uCloud;
uniform vec3 uRose;
varying vec2 vUv;

float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * .1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), u.x),
             mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0., a = .5;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = mat2(1.6, 1.2, -1.2, 1.6) * p;
    a *= .5;
  }
  return v;
}

void main() {
  float aspect = uRes.x / uRes.y;
  vec2 p = vec2(vUv.x * aspect, vUv.y);
  float t = uTime;

  // 自下而上：纸色 -> 暖色 -> 雾蓝
  vec3 col = mix(uLow, uMid, smoothstep(0., .5, vUv.y));
  col = mix(col, uTop, smoothstep(.42, 1.05, vUv.y));

  // 域扭曲噪声：缓慢翻涌的雾
  vec2 q = p * 1.2 + vec2(t * .011, t * .004) + uPointer * .045;
  vec2 warp = vec2(fbm(q + vec2(0., t * .021)), fbm(q + vec2(5.2, 1.3) - t * .017));
  float n = fbm(q + 1.9 * warp);
  float band = smoothstep(.1, .52, vUv.y);
  col = mix(col, uCloud, smoothstep(.36, .78, n) * band * .6);
  col = mix(col, uRose, smoothstep(.52, .9, fbm(q * 2.2 + warp * 2.6 + 9.)) * band * .28);

  // 日晕，与远山组件里的日月同心
  float d = distance(p, vec2(uSun.x * aspect, uSun.y));
  col = mix(col, uGlow, .42 * exp(-d * d * 8.) + .14 * exp(-d * 2.4));

  // 颗粒，避免渐变出现色带
  col += (hash(gl_FragCoord.xy + fract(t) * 61.) - .5) * .012;
  gl_FragColor = vec4(col, 1.);
}`

const COUNT = 24
const size = { w: 1, h: 1, dpr: 1 }
const points = []
let sprites = []
let gl = null, program = null, uniforms = null, ctx = null
let raf = 0, last = 0, start = 0, visible = true, calm = false, dark = false
let ro = null, io = null, calmQuery = null

function hex(value, fallback) {
  let h = value.replace('#', '')
  if (h.length === 3) h = h.split('').map(c => c + c).join('')
  const n = parseInt(h, 16)
  return h.length === 6 && Number.isFinite(n) ? [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255] : fallback
}

function initSky() {
  gl = sky.value.getContext('webgl', { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'low-power' })
  if (!gl) return
  const compile = (type, source) => {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    return shader
  }
  const vs = compile(gl.VERTEX_SHADER, VERT), fs = compile(gl.FRAGMENT_SHADER, FRAG)
  if (!gl.getShaderParameter(vs, gl.COMPILE_STATUS) || !gl.getShaderParameter(fs, gl.COMPILE_STATUS)) { gl = null; return }
  program = gl.createProgram()
  gl.attachShader(program, vs)
  gl.attachShader(program, fs)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { gl = null; return }
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const loc = gl.getAttribLocation(program, 'aPos')
  gl.enableVertexAttribArray(loc)
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
  uniforms = Object.fromEntries(['uRes', 'uTime', 'uPointer', 'uSun', 'uTop', 'uMid', 'uLow', 'uGlow', 'uCloud', 'uRose']
    .map(name => [name, gl.getUniformLocation(program, name)]))
}

// 光斑按远近分两种画法：近处是失焦的光圈，远处是柔和的光点。
function buildSprites(colors) {
  sprites = colors.map(([r, g, b]) => {
    const make = stops => {
      const c = document.createElement('canvas')
      c.width = c.height = 96
      const g2 = c.getContext('2d')
      const grad = g2.createRadialGradient(48, 48, 0, 48, 48, 48)
      for (const [at, alpha] of stops) grad.addColorStop(at, `rgba(${r},${g},${b},${alpha})`)
      g2.fillStyle = grad
      g2.fillRect(0, 0, 96, 96)
      return c
    }
    return {
      glow: make([[0, 1], [.25, .7], [.6, .22], [1, 0]]),
      disc: make([[0, .4], [.55, .34], [.8, .38], [1, 0]])
    }
  })
}

function seed() {
  let s = 20260517
  const rnd = () => (s = s * 16807 % 2147483647) / 2147483647
  for (let i = 0; i < COUNT; i++) {
    points.push({
      u: rnd() * 2.2 - 1.1, v: rnd() * 2.4 - 1.2, z: .45 + rnd() * 2.35,
      r: 10 + rnd() * 16, vy: .012 + rnd() * .028, sway: .03 + rnd() * .08,
      phase: rnd() * 6.283, rate: .15 + rnd() * .35, tint: i % 3, a: .6 + rnd() * .4
    })
  }
}

function drawSky(t) {
  gl.viewport(0, 0, sky.value.width, sky.value.height)
  gl.uniform2f(uniforms.uRes, sky.value.width, sky.value.height)
  gl.uniform1f(uniforms.uTime, t)
  gl.uniform2f(uniforms.uPointer, props.pointer.x, props.pointer.y)
  gl.drawArrays(gl.TRIANGLES, 0, 3)
}

function drawMotes(t) {
  const { w, h, dpr } = size
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, w, h)
  ctx.globalCompositeOperation = dark ? 'lighter' : 'source-over'
  const scroll = window.scrollY
  const zoom = Math.max(.6, w / 1440)
  for (const p of points) {
    const r = p.r * zoom / p.z
    const x = w / 2 + w / 2 * (p.u + Math.sin(t * p.rate + p.phase) * p.sway) - props.pointer.x * 70 / p.z
    const v = ((p.v - t * p.vy) % 2.4 + 2.4) % 2.4 - 1.2
    const y = h / 2 + v * h / 2 - scroll / p.z
    if (y < -r * 2 || y > h + r * 2) continue
    ctx.globalAlpha = Math.min(1, (.14 + .17 * p.z) * p.a)
    ctx.drawImage(p.z < .9 ? sprites[p.tint].disc : sprites[p.tint].glow, x - r, y - r, r * 2, r * 2)
  }
}

// 读取主题配色、重设画布尺寸，并画出一帧（减少动态效果时只画这一帧）。
function paint() {
  if (!root.value) return
  const css = getComputedStyle(root.value)
  const rgb = (name, fallback) => hex(css.getPropertyValue(name).trim(), fallback)
  if (gl) {
    const sun = (name, fallback) => { const v = parseFloat(css.getPropertyValue(name)); return Number.isFinite(v) ? v / 100 : fallback }
    gl.uniform2f(uniforms.uSun, sun('--sun-x', .77), sun('--sun-y', .46))
    gl.uniform3fv(uniforms.uTop, rgb('--sky-top', [.78, .85, .86]))
    gl.uniform3fv(uniforms.uMid, rgb('--sky-mid', [.96, .89, .82]))
    gl.uniform3fv(uniforms.uLow, rgb('--sky-low', [.98, .976, .96]))
    gl.uniform3fv(uniforms.uGlow, rgb('--sky-glow', [.94, .64, .49]))
    gl.uniform3fv(uniforms.uCloud, rgb('--sky-cloud', [1, .98, .95]))
    gl.uniform3fv(uniforms.uRose, rgb('--sky-rose', [.94, .75, .66]))
  }
  dark = document.documentElement.classList.contains('dark')
  buildSprites([1, 2, 3].map(n => rgb('--mote-' + n, [.91, .58, .44]).map(v => Math.round(v * 255))))
  const w = root.value.clientWidth, h = root.value.clientHeight
  if (!w || !h) return
  size.w = w
  size.h = h
  size.dpr = Math.min(window.devicePixelRatio || 1, 2)
  // 雾本身就很柔和，半分辨率渲染足够，也省电
  sky.value.width = Math.max(1, Math.round(w * .5))
  sky.value.height = Math.max(1, Math.round(h * .5))
  motes.value.width = Math.round(w * size.dpr)
  motes.value.height = Math.round(h * size.dpr)
  const t = calm ? 14 : (performance.now() - start) / 1000
  if (gl) drawSky(t)
  drawMotes(t)
}

function frame(now) {
  raf = requestAnimationFrame(frame)
  if (!visible) { halt(); return }
  // 天空变化很慢，30 帧足够；光斑每帧更新以保持视差顺滑
  if (gl && now - last > 30) { last = now; drawSky((now - start) / 1000) }
  drawMotes((now - start) / 1000)
}
function run() { if (!raf && !calm) raf = requestAnimationFrame(frame) }
function halt() { if (raf) cancelAnimationFrame(raf); raf = 0 }
function onCalm(e) { calm = e.matches; calm ? halt() : run(); paint() }
function onRestored() { initSky(); paint() }

onMounted(() => {
  calmQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  calm = calmQuery.matches
  calmQuery.addEventListener('change', onCalm)
  initSky()
  if (!gl) sky.value.style.display = 'none'
  sky.value.addEventListener('webglcontextrestored', onRestored)
  ctx = motes.value.getContext('2d')
  start = performance.now()
  seed()
  paint()
  ro = new ResizeObserver(paint)
  ro.observe(root.value)
  io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    visible ? run() : halt()
  })
  io.observe(root.value)
  run()
})

onUnmounted(() => {
  halt()
  ro?.disconnect()
  io?.disconnect()
  calmQuery?.removeEventListener('change', onCalm)
  sky.value?.removeEventListener('webglcontextrestored', onRestored)
  gl?.getExtension('WEBGL_lose_context')?.loseContext()
})

watch(isDark, () => nextTick(paint))
</script>

<template>
  <div ref="root" class="mist" aria-hidden="true">
    <canvas ref="sky" class="sky"></canvas>
    <canvas ref="motes" class="motes"></canvas>
  </div>
</template>

<style scoped>
.mist {
  position: absolute;
  inset: 0;
  overflow: hidden;
  background: linear-gradient(to top, var(--sky-low), var(--sky-mid) 52%, var(--sky-top));
}
.sky, .motes { position: absolute; inset: 0; width: 100%; height: 100%; }
.motes {
  pointer-events: none;
  mask-image: linear-gradient(to bottom, #000 52%, transparent 97%);
  -webkit-mask-image: linear-gradient(to bottom, #000 52%, transparent 97%);
}
</style>
