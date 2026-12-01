<template>
  <svg
    ref="svgEl"
    xmlns="http://www.w3.org/2000/svg"
    :viewBox="`0 0 ${width} ${height}`"
    preserveAspectRatio="xMidYMid slice"
    class="block h-full w-full"
    aria-hidden="true"
  >
    <rect :width="width" :height="height" :fill="bg"/>

    <path v-if="shapes.path" :d="shapes.path" :fill="fg"/>

    <g v-for="(s, i) in shapes.slices" :key="`s${i}`" :transform="`translate(${s.x} ${s.y}) rotate(${s.rot})`">
      <circle :r="s.r" :fill="fg"/>
      <circle :r="s.r * 0.84" :fill="bg"/>
      <path v-for="(w, k) in s.wedges" :key="k" :d="w" :fill="accent || fg"/>
    </g>

    <circle v-for="(c, i) in shapes.dots" :key="`d${i}`" :cx="c.x" :cy="c.y" :r="c.r" :fill="fg"/>

    <g
      v-for="(row, i) in shapes.marks"
      :key="`m${i}`"
      :transform="`translate(${row.x} ${row.y}) scale(${row.scale})`"
      :fill="row.outline ? 'none' : fg"
      :stroke="row.outline ? fg : 'none'"
      :stroke-width="row.outline ? 0.6 : 0"
    >
      <g v-for="n in row.count" :key="n" :transform="`translate(${(n - 1) * row.step} 0)`">
        <path v-for="(d, k) in WORDMARK.paths" :key="k" :d="d"/>
      </g>
    </g>

    <text
      v-for="(row, i) in shapes.rows"
      :key="`w${i}`"
      :x="row.x"
      :y="row.y"
      :font-size="row.size"
      font-family="Archivo Black, Arial Black, sans-serif"
      :fill="row.outline ? 'none' : fg"
      :stroke="row.outline ? fg : 'none'"
      :stroke-width="row.size * 0.035"
    >{{ row.text }}</text>
  </svg>
</template>

<script setup>
import {WORDMARK} from '~/utils/brandMarks.js';

/**
 * Jùgo pattern generator. Every pattern is drawn from a seed, so a design
 * can be reproduced exactly: note the variant, colours and seed.
 *
 *   <BrandPattern variant="check" fg="#2B402F" bg="#FFF9EF" :seed="7"/>
 *
 * Variants: check (Warp Check), slice (Pulp Slice), drops (Drop Dots),
 * pour (Pour Stripes), words (Word Stack). Call the exposed download()
 * to save the current pattern as an SVG file.
 */
const props = defineProps({
  variant: {type: String, default: 'check'},
  fg: {type: String, default: '#2B402F'},
  bg: {type: String, default: '#FFF9EF'},
  accent: {type: String, default: ''},
  seed: {type: Number, default: 1},
  density: {type: Number, default: 1},
  intensity: {type: Number, default: 1},
  // 'logo' repeats the real wordmark; any other string is set in Archivo Black
  word: {type: String, default: 'logo'},
  outline: {type: Boolean, default: false},
  width: {type: Number, default: 400},
  height: {type: Number, default: 500},
});

const svgEl = ref(null);
const TAU = Math.PI * 2;
const r1 = (n) => Math.round(n * 10) / 10;

function rng(seed) {
  let a = (seed * 9301 + 49297) >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function check(W, H, rand) {
  const cols = Math.max(2, Math.round(6 * props.density));
  const s = W / cols;
  const rows = Math.ceil(H / s);
  const A = s * 0.3 * props.intensity;
  const [p1, p2, p3] = [rand() * TAU, rand() * TAU, rand() * TAU];
  const [f1, f2, f3] = [0.7 + rand() * 0.8, 0.7 + rand() * 0.8, 0.5 + rand()];
  const warp = (x, y) => [
    x + A * Math.sin((y / H) * TAU * f1 + p1) + A * 0.5 * Math.sin((x / W) * TAU * f3 + p3),
    y + A * Math.sin((x / W) * TAU * f2 + p2) + A * 0.4 * Math.sin((y / H) * TAU + p1),
  ];
  const N = 8;
  let d = '';
  for (let i = -1; i <= cols; i++) {
    for (let j = -1; j <= rows; j++) {
      if (((i + j) & 1) !== 0) continue;
      const x0 = i * s;
      const y0 = j * s;
      const pts = [];
      for (let t = 0; t < N; t++) pts.push(warp(x0 + (s * t) / N, y0));
      for (let t = 0; t < N; t++) pts.push(warp(x0 + s, y0 + (s * t) / N));
      for (let t = 0; t < N; t++) pts.push(warp(x0 + s - (s * t) / N, y0 + s));
      for (let t = 0; t < N; t++) pts.push(warp(x0, y0 + s - (s * t) / N));
      d += `M${pts.map(([x, y]) => `${r1(x)} ${r1(y)}`).join('L')}Z`;
    }
  }
  return {path: d};
}

function pour(W, H, rand) {
  const n = Math.max(2, Math.round(7 * props.density));
  const w = W / n;
  const amp = w * 0.24 * props.intensity;
  const k = 0.9 + rand() * 0.8;
  const ph = rand() * TAU;
  const edge = (xe, y) => xe + amp * Math.sin((y / H) * TAU * k + ph + (xe / W) * 1.6);
  const steps = 48;
  let d = '';
  for (let i = -1; i <= n; i++) {
    const a = i * w;
    const b = a + w / 2;
    const left = [];
    const right = [];
    for (let t = 0; t <= steps; t++) {
      const y = -20 + ((H + 40) * t) / steps;
      left.push(`${r1(edge(a, y))} ${r1(y)}`);
      right.unshift(`${r1(edge(b, y))} ${r1(y)}`);
    }
    d += `M${left.join('L')}L${right.join('L')}Z`;
  }
  return {path: d};
}

function slice(W, H, rand) {
  const t = W / (3 * props.density);
  const r = t * 0.38;
  const slices = [];
  const segs = 9;
  const step = TAU / segs;
  const gap = 0.06;
  const ro = r * 0.74;
  const ri = r * 0.1;
  const wedges = [];
  for (let k = 0; k < segs; k++) {
    const a1 = k * step + gap;
    const a2 = (k + 1) * step - gap;
    const p = (rad, a) => `${r1(rad * Math.cos(a))} ${r1(rad * Math.sin(a))}`;
    wedges.push(`M${p(ri, a1)}L${p(ro, a1)}A${r1(ro)} ${r1(ro)} 0 0 1 ${p(ro, a2)}L${p(ri, a2)}Z`);
  }
  const rows = Math.ceil(H / (t * 0.87)) + 1;
  for (let j = 0; j <= rows; j++) {
    const off = j % 2 ? t / 2 : 0;
    for (let x = -t + off; x <= W + t; x += t) {
      slices.push({x: r1(x), y: r1(j * t * 0.87), r, rot: Math.round(rand() * 40), wedges});
    }
  }
  return {slices};
}

function drops(W, H, rand) {
  const t = W / (4 * props.density);
  const dots = [];
  const big = t * 0.2;
  const small = t * 0.09;
  for (let j = 0; j * t * 0.8 <= H + t; j++) {
    const off = j % 2 ? t / 2 : 0;
    for (let x = -t + off; x <= W + t; x += t) {
      const cx = x + (rand() - 0.5) * t * 0.2;
      const cy = j * t * 0.8 + (rand() - 0.5) * t * 0.2;
      const ang = (0.6 + (rand() - 0.5) * 0.7);
      const dist = big + small + t * 0.05;
      dots.push({x: r1(cx), y: r1(cy), r: r1(big)});
      dots.push({x: r1(cx + dist * Math.cos(ang)), y: r1(cy + dist * Math.sin(ang)), r: r1(small)});
    }
  }
  return {dots};
}

function logoRows(W, H, rand) {
  const markW = W / (2.1 * props.density);
  const scale = markW / WORDMARK.width;
  const markH = WORDMARK.height * scale;
  const gap = markH * 0.22;
  const step = WORDMARK.width * 1.12;
  const count = Math.ceil(W / (step * scale)) + 2;
  const shift = rand() * markW;
  const marks = [];
  for (let j = 0; j * (markH + gap) <= H; j++) {
    marks.push({
      x: r1(-shift - (j % 2) * markW * 0.5),
      y: r1(j * (markH + gap) + gap / 2),
      scale: +scale.toFixed(4),
      step,
      count,
      outline: props.outline && j % 2 === 1,
    });
  }
  return {marks};
}

function words(W, H, rand) {
  if (props.word === 'logo') return logoRows(W, H, rand);
  const size = W / (4.6 * props.density);
  const lh = size * 0.96;
  const text = Array(10).fill(props.word).join(' ');
  const shift = rand() * size * 2;
  const rows = [];
  for (let j = 0; j * lh <= H + lh; j++) {
    rows.push({text, size: r1(size), y: r1((j + 1) * lh - size * 0.12), x: r1(-shift - (j % 2) * size * 1.4), outline: j % 2 === 1});
  }
  return {rows};
}

const shapes = computed(() => {
  const rand = rng(props.seed);
  const W = props.width;
  const H = props.height;
  const make = {check, pour, slice, drops, words}[props.variant] || check;
  return {path: '', slices: [], dots: [], rows: [], marks: [], ...make(W, H, rand)};
});

function download(filename) {
  if (!svgEl.value) return;
  const markup = new XMLSerializer().serializeToString(svgEl.value);
  const url = URL.createObjectURL(new Blob([markup], {type: 'image/svg+xml'}));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename || `jugo-${props.variant}-${props.seed}.svg`;
  a.click();
  URL.revokeObjectURL(url);
}

defineExpose({download});
</script>
