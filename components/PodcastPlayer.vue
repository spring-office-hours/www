<script setup lang="ts">
const { state, toggle, seek, close } = usePodcastPlayer()
const track = computed(() => state.track)
</script>

<template>
  <div v-if="track" class="player-space">
    <section aria-label="Podcast player" class="fixed inset-x-0 bottom-0 z-40 bg-[#092e21] pb-[env(safe-area-inset-bottom)] text-white shadow-[0_-4px_24px_#0002]">
      <div class="container-wide flex flex-wrap items-center gap-x-3 gap-y-1 py-2 lg:flex-nowrap lg:gap-5 lg:py-4">
        <NuxtLink :to="'/episodes/' + track.slug" class="flex min-w-0 flex-1 items-center gap-3 hover:underline lg:max-w-xs">
          <img src="/images/podcast/1682385432-artwork.webp" class="hidden size-12 rounded-md sm:block" alt="" />
          <div class="min-w-0">
            <p v-if="state.failed" role="alert" class="text-xs text-orange-200">Audio unavailable. Press play to retry.</p>
            <p v-else class="text-xs font-semibold text-[#bcfa91]">{{ state.playing ? 'Now playing' : 'Paused' }}</p>
            <p class="truncate text-sm font-semibold">{{ track.shortTitle }}</p>
          </div>
        </NuxtLink>
        <div class="order-3 flex items-center gap-1 lg:order-none">
          <button type="button" aria-label="Back 15 seconds" @click="seek(state.position - 15)">
            <svg viewBox="0 0 32 32" class="size-8" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
              <path d="M11 1 6 6l5 5M6 6h11a12 12 0 1 1-12 12" />
              <text x="17" y="22" text-anchor="middle" font-size="11" stroke="none" fill="currentColor">15</text>
            </svg>
          </button>
          <button type="button" :aria-label="state.playing ? 'Pause' : 'Play'" @click="toggle(track)"
            class="rounded-full bg-[#bcfa91] text-spring-950 hover:bg-white">
            <svg class="size-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path :d="state.playing ? 'M5 4h5v16H5zM14 4h5v16h-5z' : 'M5 3v18l16-9z'" />
            </svg>
          </button>
          <button type="button" aria-label="Forward 30 seconds" @click="seek(state.position + 30)">
            <svg viewBox="0 0 32 32" class="size-8" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
              <path d="M21 1l5 5-5 5M26 6H15a12 12 0 1 0 12 12" />
              <text x="15" y="22" text-anchor="middle" font-size="11" stroke="none" fill="currentColor">30</text>
            </svg>
          </button>
        </div>
        <div class="order-2 flex w-full items-center gap-3 text-xs tabular-nums lg:order-none lg:flex-1">
          {{ audioTime(state.position) }}
          <input type="range" aria-label="Playback position" min="0" :max="state.duration" :value="state.position"
            :aria-valuetext="audioTime(state.position)" class="h-6 min-w-0 flex-1 cursor-pointer accent-[#bcfa91]"
            @input="seek(($event.target as HTMLInputElement).valueAsNumber)" />
          {{ audioTime(state.duration) }}
        </div>
        <div class="order-4 ml-auto flex items-center lg:order-none">
          <select v-model.number="state.speed" aria-label="Playback speed" class="h-10 cursor-pointer rounded-lg bg-white/10 px-1 text-sm">
            <option v-for="speed in [0.75, 1, 1.25, 1.5, 1.75, 2]" :key="speed" :value="speed" class="text-black">{{ speed }}×</option>
          </select>
          <button :aria-label="state.muted ? 'Unmute' : 'Mute'" @click="state.muted = !state.muted">
            <svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="M3 9h4l5-5v16l-5-5H3z" />
              <path :d="state.muted ? 'M16 9l6 6m0-6-6 6' : 'M15 8q4 4 0 8M18 5q7 7 0 14'" />
            </svg>
          </button>
        </div>
        <button aria-label="Close player" @click="close"><span aria-hidden="true" class="text-2xl">×</span></button>
      </div>
    </section>
  </div>
</template>

<style scoped>
button { display:grid; place-items:center; width: 2.5rem; height: 2.5rem; font-size:.875rem; cursor:pointer; }
button:hover { opacity:.85 }
.player-space { height: var(--player-height); }
:global(html:has(.player-space)) {
  --player-height: calc(9.5rem + env(safe-area-inset-bottom));
  scroll-padding-bottom: var(--player-height);
}
@media (min-width:64rem) {
  :global(html:has(.player-space)) { --player-height: calc(5rem + env(safe-area-inset-bottom)); }
}
</style>
