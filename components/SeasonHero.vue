<script setup lang="ts">
const props = defineProps<{
  season: number
  year: string
  episodes: number
  minutes: number
  guests: number
  scheduled: number
}>()
const stats = computed(() => [
  { count: props.episodes, label: props.episodes === 1 ? 'episode' : 'episodes' },
  { count: props.scheduled, label: 'scheduled' },
  { count: props.guests, label: props.guests === 1 ? 'guest' : 'guests' },
  props.minutes < 60
    ? { count: props.minutes, label: 'min' }
    : { count: Math.floor(props.minutes / 60), label: 'hr ' + props.minutes % 60 + ' min' },
].filter(item => item.count))
const wave = [8, 19, 13, 27, 41, 18, 54, 76, 42, 22, 37, 85, 57, 26, 40, 17, 10]
</script>

<template>
  <header class="season-header relative isolate overflow-hidden text-white">
    <div class="container-wide grid items-center gap-8 py-9 sm:py-12 md:grid-cols-[1.35fr_1fr]">
      <div class="hero-copy">
        <div class="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-widest text-[#bcfa91] sm:text-sm">
          Spring Office Hours <span v-if="year">/ {{ year }}</span>
        </div>
        <h1 class="mt-3 text-5xl font-extrabold tracking-tight sm:text-6xl lg:text-7xl">Season {{ season }}</h1>
        <p class="mt-4 max-w-[55ch] text-pretty text-base/7 text-green-50 sm:text-lg/8">{{ seasonIntro(season) }}</p>
        <ul class="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium text-green-50 sm:text-base">
          <li v-for="stat in stats" :key="stat.label">
            <strong class="font-bold text-[#bcfa91]">{{ stat.count }}</strong> {{ stat.label }}
          </li>
          <li v-if="scheduled"><NuxtLink to="/schedule" class="font-semibold text-[#bcfa91] hover:underline">Full schedule →</NuxtLink></li>
        </ul>
      </div>
      <svg viewBox="0 0 480 245" aria-hidden="true" class="hidden w-full max-w-lg justify-self-end overflow-visible md:block">
        <g fill="none" stroke="#bcfa91">
          <circle v-for="n in 10" :key="n" cx="240" cy="122" :r="96 + n * 12" :opacity="(12 - n) / 36" />
          <g class="hero-wave" v-for="side in [1, -1]" :key="side" :transform="side === 1 ? '' : 'translate(480 0) scale(-1 1)'">
            <line v-for="(height, i) in wave" :key="i" :style="{ '--bar': (wave.length - 1 - i) * 2 }" :x1="i * 8" :x2="i * 8" :y1="122 - height / 2" :y2="122 + height / 2"
              stroke-width="4" stroke-linecap="round" />
          </g>
        </g>
        <circle cx="240" cy="122" r="97" fill="#bcfa91" />
        <circle cx="240" cy="122" r="88" fill="none" stroke="#092e21" stroke-opacity=".4" stroke-dasharray="1.5 5" />
        <text x="237" y="157" font-size="100" font-weight="850" text-anchor="middle" letter-spacing="-6" fill="#092e21">
          {{ String(season).padStart(2, '0') }}
        </text>
      </svg>
    </div>
  </header>
</template>
