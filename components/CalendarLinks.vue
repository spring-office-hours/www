<script setup lang="ts">
import type { ScheduleItem } from '~/server/utils/schedule'
defineProps<{ show: ScheduleItem }>()
</script>

<template>
  <details v-if="showWindow(show.date)" class="group">
    <summary class="inline-flex min-h-11 cursor-pointer list-none items-center gap-2 font-semibold hover:underline">
      Add to calendar
      <svg class="size-4 group-open:rotate-180" aria-hidden="true" fill="none" viewBox="0 0 20 20" stroke="currentColor" stroke-width="2">
        <path d="m5 7 5 5 5-5" />
      </svg>
    </summary>
    <div class="flex flex-wrap gap-x-5 gap-y-2 py-2 text-sm font-medium">
      <a :href="calendarLink(show)" target="_blank" rel="noopener noreferrer" class="underline underline-offset-4">Google Calendar ↗</a>
      <a :href="`/schedule.ics?show=${encodeURIComponent(show.episodeCode || show.id)}`" download class="underline underline-offset-4">Apple Calendar (.ics)</a>
      <a :href="calendarLink(show, 'outlook')" target="_blank" rel="noopener noreferrer" class="underline underline-offset-4">Outlook ↗</a>
    </div>
  </details>
</template>
