<script setup lang="ts">
const props = defineProps<{ episode: { id: string; title: string; shortTitle?: string }; dark?: boolean }>()
const { ids, toggle, persistent } = useBookmarks()
const saved = computed(() => ids.value.includes(props.episode.id))
</script>

<template>
  <button type="button" class="relative inline-flex min-h-10 cursor-pointer items-center gap-1.5 font-semibold hover:underline"
    :class="dark ? 'text-white' : 'text-sm text-spring-800'"
    :aria-pressed="saved" :aria-label="'Save ' + (episode.shortTitle || episode.title)" @click="toggle(episode.id)">
    <svg class="size-5" viewBox="0 0 24 24" :fill="saved ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
      <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-5-7 5V4a1 1 0 0 1 1-1Z" stroke-linejoin="round"/>
    </svg>
    {{ saved ? (persistent ? 'Saved' : 'Saved for now') : 'Save' }}
  </button>
</template>
