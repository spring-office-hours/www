<script setup lang="ts">
import type { ScheduleItem } from '~/server/utils/schedule'
defineProps<{ shows: (ScheduleItem & { phase: ReturnType<typeof showPhase> })[] }>()
</script>

<template>
  <section aria-labelledby="lineup-heading">
    <h2 id="lineup-heading" class="mb-5 text-2xl font-bold tracking-tight sm:text-3xl">
      {{ shows.every(show => show.phase === 'upcoming') ? 'Coming up' : 'On YouTube' }}
    </h2>
    <div class="grid gap-5" :class="{ 'lg:grid-cols-2': shows.length > 1 }">
      <article v-for="show in shows" :key="show.id" class="flex flex-col rounded-2xl border border-gray-200 p-5 sm:p-7">
        <div class="flex flex-wrap items-center gap-3 text-sm font-semibold text-spring-800">
          <span class="rounded-md bg-spring-100 px-2 py-1 font-mono">{{ episodeLabel(show.episodeCode) }}</span>
          <span v-if="show.phase === 'live' && show.youtube" class="text-red-700">Live now</span>
          <time v-else-if="show.date" :datetime="show.date">{{ showDate(show.date) }}</time>
          <span v-else>Time to be announced</span>
        </div>
        <h3 class="mt-4 text-2xl font-bold tracking-tight text-balance">{{ show.title }}</h3>
        <p v-if="show.guests && !show.title.includes(show.guests)" class="mt-2 font-medium">With {{ show.guests }}</p>
        <p class="mt-2 mb-5 max-w-prose text-base/7 text-pretty text-gray-600">{{ show.teaser || show.abstract }}</p>
        <div class="mt-auto flex flex-wrap items-start gap-x-5 gap-y-2 text-sm font-semibold text-spring-800">
          <NuxtLink v-if="show.phase === 'live' && show.youtube" to="/live" class="btn bg-[#092e21] text-white">Watch live &amp; chat →</NuxtLink>
          <a v-else-if="show.youtube" :href="show.youtube" target="_blank" rel="noopener noreferrer"
            class="inline-flex min-h-11 items-center rounded-xl bg-[#092e21] px-4 text-white hover:bg-spring-800">
            {{ show.phase === 'upcoming' ? 'Set a reminder' : 'Watch replay' }} ↗
          </a>
          <CalendarLinks v-if="show.phase === 'upcoming'" :show="show" />
        </div>
      </article>
    </div>
  </section>
</template>
