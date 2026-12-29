<script setup lang="ts">
defineProps<{ slug: string }>()
</script>

<template>
  <svg
    viewBox="0 0 360 130" fill="none" stroke="currentColor"
    class="collection-art" :class="slug" aria-hidden="true" preserveAspectRatio="xMidYMid slice"
  >
    <g opacity=".32" stroke-width=".9">
      <ellipse v-for="n in 17" :key="n" cx="180" cy="65" :rx="48 + n * 11" :ry="42 + n * 2"
        :transform="`rotate(${(n - 4) * 2.4} 180 65)`" />
    </g>
    <circle cx="180" cy="65" r="42" fill="currentColor" />
    <g transform="translate(152 37)" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" class="symbol">
      <path v-if="slug === 'start-here'" d="M20 12 43 28 20 44Z" fill="currentColor" />
      <path v-else-if="slug === 'host-picks'" d="M28 8 34 21 48 23 38 33 40 47 28 40 16 47 18 33 8 23 22 21Z" />
      <path v-else-if="slug === 'spring-boot'" d="M28 9V27 M17 15a17 17 0 1 0 22 0" stroke-width="4.5" />
      <path v-else-if="slug === 'spring-ai'" d="M24 12Q26 30 41 30Q26 32 24 47Q21 32 7 30Q22 28 24 12Z M42 8V20 M36 14H48" />
      <path v-else-if="slug === 'all-things-java'" d="M11 23H39V32Q39 44 25 44Q11 44 11 32Z M39 25H42A6 6 0 0 1 42 37H39 M17 16Q20 13 17 10 M25 16Q28 12 25 8 M33 16Q36 13 33 10" />
      <g v-else-if="slug === 'spring-team'">
        <circle cx="23" cy="19" r="8"/><path d="M8 43Q9 32 23 32T38 43 M37 12Q48 19 37 26 M40 33Q47 35 48 43" />
      </g>
      <path v-else-if="slug === 'security'" d="M28 7 45 14V26Q45 40 28 49Q11 40 11 26V14Z M20 27l6 6 11-12" />
      <path v-else-if="slug === 'testing'" d="M19 8h18M23 8v15L11 42q-2 5 4 5h26q6 0 4-5L33 23V8 M18 33h20" />
      <path v-else-if="slug === 'cloud'" d="M17 42a10 10 0 0 1-1-20 14 14 0 0 1 27 3 9 9 0 0 1-2 17Z" />
      <path v-else-if="slug === 'community'" d="M28 45 12 29C1 16 18 4 28 17 38 4 55 16 44 29Z" fill="currentColor" />
      <path v-else-if="slug === 'community-potluck'" d="M10 12H46V37H29L17 46V37H10Z M20 25H20.1 M28 25H28.1 M36 25H36.1" />
      <path v-else-if="slug === 'subscribe'" d="M10 33v-5a18 18 0 0 1 36 0v5M10 30h8v15h-3a5 5 0 0 1-5-5zM46 30h-8v15h3a5 5 0 0 0 5-5z" />
      <path v-else d="M9 28H15L21 14L28 42L35 18L40 28H47" />
    </g>
  </svg>
</template>

<style scoped>
.collection-art { --base: #153a37; color: #bcfa91; background: var(--base); }
.host-picks { --base: #62400f; color: #ffdf86; }
.spring-boot { --base: #12644a; color: #e4fba8; }
.spring-ai { --base: #332b66; color: #e2d6ff; }
.all-things-java { --base: #7d3126; color: #ffdaae; }
.security { --base: #153e5c; color: #9ce4f9; }
.testing { --base: #633853; color: #ffcae8; }
.spring-team { --base: #124862; color: #a8edff; }
.community-potluck { --base: #5a274c; color: #ffc9dd; }
.symbol { color: var(--base); }
</style>
