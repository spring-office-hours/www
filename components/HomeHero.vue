<script setup lang="ts">
import type { ScheduleItem } from '~/server/utils/schedule'
import type { toEpisodeListItem } from '~/server/utils/transistor'

const props = defineProps<{
  schedule: ScheduleItem[]
  latest?: ReturnType<typeof toEpisodeListItem>
}>()

const now = useShowClock()
const feature = computed(() => featuredShow(props.schedule, now.value))
const show = computed(() => feature.value?.show)
const live = computed(() => feature.value?.phase === 'live')
const replay = computed(() => feature.value?.phase === 'replay')
const episode = computed(() => {
  const match = show.value?.episodeCode.match(/^S(\d+)E(\d+)$/i)
  if (match) return { season: Number(match[1]), number: Number(match[2]) }
})
const calendar = computed(() => show.value && feature.value?.phase === 'upcoming' && calendarLink(show.value))
// Keep the player mounted at the hour mark so an overrun doesn't stop playback.
const video = computed(() => (live.value || replay.value) && show.value?.youtube && youtubeId(show.value.youtube))

// The podcast can arrive hours after the stream. Only link notes for a matching episode.
const published = computed(() => {
  const ep = props.latest
  if (!ep || ep.season < 6) return
  if (!show.value) return ep
  if (replay.value && episode.value?.season === ep.season && episode.value.number === ep.number) return ep
})
const code = computed(() => {
  const info = episode.value ?? published.value
  if (!info) return show.value?.episodeCode || 'S06'
  return episodeLabel(info)
})
const season = computed(() => seasonFromCode(code.value))
const label = computed(() => {
  if (live.value) return show.value?.youtube ? 'Live now' : 'On the schedule'
  if (replay.value || published.value) return 'Latest episode'
  if (episode.value?.number === 1) return 'Season premiere'
  return show.value ? 'Up next' : 'Coming soon'
})
const watch = computed(() => show.value?.youtube || published.value?.youtubeUrl)
const summary = computed(() => {
  if (replay.value || published.value) return published.value?.summary || 'Catch up on the conversation with Dan Vega and DaShaun Carter.'
  return show.value?.teaser || show.value?.abstract || 'What’s got you stuck in Spring or Java? Send Dan and DaShaun a question for the next show.'
})
</script>

<template>
  <section class="season-header relative isolate overflow-hidden text-white" aria-labelledby="featured-title">
    <div class="container-wide grid items-center gap-8 py-12 md:grid-cols-[1.2fr_1fr] md:py-16 lg:gap-14 lg:py-20">
      <div class="hero-copy min-w-0">
        <div class="flex flex-wrap items-center gap-3 font-mono text-sm font-semibold uppercase tracking-widest text-[#bcfa91]" aria-live="polite">
          <SeasonBadge :code="code" class="rounded-md border px-2 py-1 tracking-wider" />
          <span v-if="live && watch" class="h-2.5 w-2.5 rounded-full bg-red-400 motion-safe:animate-pulse" />
          {{ label }}
          <NuxtLink v-if="season" :to="'/seasons/' + season"
            class="font-sans tracking-normal normal-case hover:underline">View Season {{ season }} →</NuxtLink>
        </div>

        <h1 id="featured-title" class="mt-6 [overflow-wrap:anywhere] text-4xl leading-[1.04] font-extrabold tracking-tight text-balance sm:text-5xl lg:text-6xl xl:text-7xl">
          <template v-if="show || published">{{ show?.title || published?.shortTitle }}</template>
          <template v-else><span class="text-[#bcfa91]">Spring</span><br>Office Hours</template>
        </h1>
        <p v-if="show?.guests && !show.title.includes(show.guests)" class="mt-3 text-xl font-medium">
          with {{ show.guests }}
        </p>
        <p v-if="show && !replay" class="mt-5 text-lg font-semibold text-[#bcfa91]">
          <time v-if="show.date" :datetime="show.date">{{ showDate(show.date) }}</time>
          <template v-else>Coming soon</template>
        </p>
        <p class="mt-4 max-w-[55ch] text-base/7 text-pretty text-green-50 lg:text-lg/8" :class="{ 'line-clamp-4': published }">
          {{ summary }}
        </p>

        <div class="mt-7 flex flex-wrap items-center gap-x-4 gap-y-3 text-sm font-semibold sm:text-base lg:gap-x-5">
          <NuxtLink v-if="live && watch" to="/live" class="hero-action">Watch live &amp; chat →</NuxtLink>
          <a v-else-if="watch" :href="watch" target="_blank" rel="noopener noreferrer" class="hero-action">
            {{ replay || published ? 'Watch replay' : 'Set a reminder' }}
            <span aria-hidden="true">↗</span>
          </a>
          <a v-if="calendar" aria-label="Add to Google Calendar" :href="calendar" target="_blank" rel="noopener noreferrer" :class="watch ? 'hero-link' : 'hero-action'">
            Add to calendar <span aria-hidden="true">↗</span>
          </a>
          <NuxtLink v-if="published" :to="`/episodes/${published.slug}`" :class="watch ? 'hero-link' : 'hero-action'">
            Listen &amp; show notes <span aria-hidden="true">→</span>
          </NuxtLink>
          <NuxtLink v-else to="/potluck#ask" :class="watch || calendar ? 'hero-link' : 'hero-action'">
            Ask a question <span aria-hidden="true">→</span>
          </NuxtLink>
          <NuxtLink v-if="!watch && !calendar && !published" to="/episodes" class="hero-link">
            Browse episodes <span aria-hidden="true">→</span>
          </NuxtLink>
        </div>
      </div>

      <iframe
        v-if="video"
        class="aspect-video w-full rounded-2xl shadow-xl"
        :src="`https://www.youtube-nocookie.com/embed/${video}`"
        :title="`Spring Office Hours: ${show?.title}`"
        allow="encrypted-media; picture-in-picture; fullscreen"
        allowfullscreen
      />
      <div v-else class="hosts relative isolate mx-auto aspect-square w-56 sm:w-72 md:w-full md:max-w-[27rem]">
        <div class="wave hero-wave" aria-hidden="true">
          <i v-for="n in 65" :key="n" :style="{ '--bar': Math.abs(n - 33), height: (5 + Math.abs(Math.cos(n * 1.3)) * (30 + 22 * Math.sin(n * 0.65))) + '%' }" />
        </div>
        <img src="/images/avatars/dan_avatar.png" alt="" class="absolute top-[22%] left-[3%] w-[46%] -rotate-6" />
        <img src="/images/avatars/dashaun_avatar.png" alt="" class="absolute top-[11%] left-[34%] w-[72%] rotate-6" />
        <p class="absolute top-3/4 left-1/2 -translate-x-1/2 rounded-full border border-green-200/30 bg-[#092e21] px-4 py-2 text-sm font-semibold whitespace-nowrap lg:text-lg">
          Dan Vega &amp; DaShaun Carter
        </p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero-action, .hero-link {
  display: inline-flex;
  align-items: center;
  gap: .5rem;
  min-height: 44px;
}
.hero-action {
  background: #bcfa91;
  color: #092e21;
  padding: .85rem 1.25rem;
  border-radius: .625rem;
}
.hero-action:hover { background: #d3ffb7; }
.hero-link:hover { text-decoration: underline; text-underline-offset: 4px; }
.hosts {
  background: radial-gradient(circle, #bcfa9124 51%, transparent 51.5% 60%, #bcfa9138 60.5%, transparent 61% 70%, #bcfa9138 70.5%);
  border-radius: 50%;
}
.hosts img { filter: drop-shadow(0 6px 0 #092e21); }
.wave {
  position: absolute;
  inset: 22% -7%;
  display: flex;
  align-items: center;
  gap: 1%;
  z-index: -1;
}
.wave i {
  flex: 1;
  background: #bcfa91aa;
  border-radius: 4px;
}
</style>
