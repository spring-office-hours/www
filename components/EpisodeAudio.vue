<script setup lang="ts">
import type { AudioTrack } from '~/composables/usePodcastPlayer'

const props = defineProps<{ episode: AudioTrack; compact?: boolean }>()
const { state, toggle, progress } = usePodcastPlayer()
const playing = computed(() => state.track?.id === props.episode.id && state.playing)
const position = computed(() => progress(props.episode))
const action = computed(() => playing.value ? 'Pause' : position.value ? 'Resume' : 'Play')
</script>

<template>
  <button
    v-if="episode.mediaUrl" type="button" :aria-label="action + ' ' + episode.shortTitle"
    class="inline-flex cursor-pointer items-center gap-2 font-semibold transition-colors"
    :class="compact ? 'text-sm text-spring-700 hover:underline' : 'rounded-full bg-[#bcfa91] px-5 py-3 text-[#092e21] hover:bg-[#d4ffb7]'"
    @click="toggle(episode)"
  >
    <svg viewBox="0 0 24 24" class="size-5" fill="currentColor" aria-hidden="true">
      <path :d="playing ? 'M5 4h5v16H5zM14 4h5v16h-5z' : 'M5 3v18l16-9z'" />
    </svg>
    {{ action }}{{ compact ? '' : ' episode' }}
    <span v-if="!compact" class="border-l border-current/30 pl-2 text-sm font-medium tabular-nums">
      {{ audioTime(position || episode.duration) }}
    </span>
  </button>
</template>
