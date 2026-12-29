<script setup lang="ts">
interface Episode {
  id: string
  slug: string
  title: string
  shortTitle: string
  number: number
  season: number
  summary: string
  publishedAt?: string
  formattedDate: string
  mediaUrl: string
  duration: number
  durationFormatted: string
}

const props = defineProps<{
  episode: Episode
  guests?: { name: string; slug: string; github?: string }[]
  featured?: boolean
}>()

// Pin the time zone so the server and the browser render the same date.
const shortDate = computed(() =>
  props.episode.publishedAt
    ? new Date(props.episode.publishedAt).toLocaleDateString('en-US', {
        timeZone: 'America/New_York',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : props.episode.formattedDate
)

const length = computed(() =>
  props.episode.duration ? `${Math.round(props.episode.duration / 60)} min` : props.episode.durationFormatted
)
</script>

<template>
  <article
    class="group bg-white rounded-xl border border-gray-100 overflow-hidden transition-all duration-300 hover:shadow-lg hover:border-spring-200"
  >
    <!-- Content -->
    <div class="p-5">
      <!-- Meta -->
      <div class="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-gray-500 mb-3">
        <span class="bg-spring-100 text-spring-700 px-2 py-0.5 rounded font-medium">
          <SeasonBadge :code="episodeLabel(episode)" />
        </span>
        <time :datetime="episode.publishedAt" class="whitespace-nowrap">{{ shortDate }}</time>
        <span class="whitespace-nowrap">
          <span aria-hidden="true">·</span>
          <span class="sr-only">Duration:</span>
          {{ length }}
        </span>
      </div>

      <!-- Title -->
      <h3 :class="['font-semibold text-gray-900 mb-2', featured ? 'text-xl' : 'text-lg']">
        <NuxtLink
          :to="`/episodes/${episode.slug}`"
          class="hover:text-spring-600 transition-colors"
        >
          {{ episode.shortTitle || episode.title }}
        </NuxtLink>
      </h3>

      <!-- Summary -->
      <p class="text-gray-600 text-sm line-clamp-2 mb-4">
        {{ episode.summary }}
      </p>

      <EpisodeGuests v-if="guests?.length" :guests="guests" class="mb-4" />

      <!-- Actions -->
      <div class="flex flex-wrap items-center gap-4">
        <EpisodeAudio :episode="episode" compact />
        <SaveEpisode :episode="episode" />
        <NuxtLink :to="'/episodes/' + episode.slug" class="text-sm font-medium text-gray-600 hover:underline">
          Show notes →
        </NuxtLink>
      </div>
    </div>
  </article>
</template>
