<script setup lang="ts">
const { data, error, refresh } = await useShowSchedule()
const now = useShowClock(1000)
const state = computed(() => livePageState(data.value?.schedule ?? [], now.value))
const show = computed(() => state.value.show)
const next = computed(() => state.value.next)
const live = computed(() => state.value.phase === 'live')
const upcoming = computed(() => state.value.phase === 'upcoming')
const between = computed(() => state.value.phase === 'between')
const replay = computed(() => state.value.phase === 'replay' || between.value)
const video = computed(() => youtubeId(show.value?.youtube || ''))
const remaining = computed(() => upcoming.value && show.value ? liveCountdown(show.value.date, now.value) : undefined)
const title = computed(() => show.value?.title || 'Spring Office Hours Live')
const status = computed(() => {
  if (!show.value) return 'Spring Office Hours'
  if (upcoming.value) return 'Next live show'
  if (live.value) return video.value ? 'Live now' : 'Scheduled now'
  return between.value ? 'Latest replay' : 'Today’s replay'
})
const { copied, failed, copy } = useCopyText()
const shareUrl = new URL('/live', useRuntimeConfig().public.siteUrl).href
const youtube = platforms.find(item => item.icon === 'youtube')
const podcast = usePodcastPlayer()
const code = computed(() => episodeLabel(show.value?.episodeCode || ''))

useShareCard(() => code.value, () => title.value)
useSeoMeta({
  ogDescription: () => show.value?.teaser || 'Watch Spring Office Hours and join the conversation.',
  title: () => show.value ? 'Live · ' + title.value : 'Live',
  ogTitle: () => 'Spring Office Hours Live | ' + title.value,
  description: () => show.value?.teaser || show.value?.abstract || 'Watch Spring Office Hours with Dan Vega and DaShaun Carter. Join the chat, ask a question or catch the replay.',
})

// Pick up changes to a stream link or airtime in a tab left open before the show.
let timer: ReturnType<typeof setInterval>
onMounted(() => {
  timer = setInterval(() => { if (!document.hidden) refresh() }, 300_000)
})
onUnmounted(() => clearInterval(timer))
</script>

<template>
  <div>
    <header class="season-header relative isolate overflow-hidden text-white">
      <div class="container-wide" :class="upcoming ? 'grid items-center gap-6 py-7 sm:py-10 lg:grid-cols-[1.25fr_1fr] lg:gap-16 lg:py-16' : 'py-8'">
        <div class="hero-copy min-w-0">
          <div class="flex flex-wrap items-center gap-3 font-mono text-sm font-semibold tracking-widest text-[#bcfa91] uppercase" aria-live="polite">
            <SeasonBadge v-if="code" :code="code" class="rounded-md border px-2 py-1" />
            <span v-if="live && video" class="size-2.5 rounded-full bg-red-400 motion-safe:animate-pulse" />
            {{ status }}
          </div>
          <h1 class="mt-4 font-extrabold tracking-tight text-balance [overflow-wrap:anywhere]"
            :class="upcoming ? 'text-4xl sm:text-5xl xl:text-6xl' : 'text-3xl md:text-4xl'">{{ title }}</h1>
          <p v-if="show?.guests && !title.includes(show.guests)" class="mt-2 text-lg font-medium">with {{ show.guests }}</p>
          <template v-if="upcoming && show">
            <p class="mt-5 text-lg font-semibold text-[#bcfa91]">
              <time v-if="show.date" :datetime="show.date">{{ showDate(show.date) }}</time>
              <template v-else>Time to be announced</template>
            </p>
            <p class="mt-4 max-w-[56ch] text-base/7 sm:text-lg/8 text-pretty text-green-50">{{ show.teaser || show.abstract }}</p>
            <div class="mt-5 flex flex-wrap items-start gap-x-4 gap-y-2 text-sm sm:gap-x-6 sm:text-base">
              <a v-if="show.youtube" :href="show.youtube" target="_blank" rel="noopener noreferrer"
                class="rounded-lg bg-[#bcfa91] px-3 py-3 sm:px-5 font-semibold text-spring-950 hover:bg-[#d4ffb7]">
                Remind me on YouTube ↗
              </a>
              <CalendarLinks :key="show.id" :show="show" />
            </div>
          </template>
          <p v-else-if="!show" class="mt-4 text-green-50">
            {{ error ? 'We couldn’t load the schedule.' : 'We’re planning our next live show.' }}
            <button v-if="error" class="cursor-pointer underline" @click="refresh()">Try again</button>
          </p>
        </div>

        <LiveCountdown v-if="upcoming" :remaining="remaining" class="w-full max-w-lg justify-self-center" />
        <LiveBroadcast v-else-if="video" :video="video" :title="title" :live="live" class="mt-6" />
        <p v-else-if="live" class="mt-4">The stream link isn’t available yet. Check the Spring channel for updates.</p>

        <div v-if="!upcoming" class="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 font-semibold">
          <a v-if="show?.youtube || youtube" :href="show?.youtube || youtube?.href" target="_blank" rel="noopener noreferrer"
            class="text-[#bcfa91] hover:underline" @click="podcast.pause">
            {{ live && video ? 'Watch & chat on YouTube' : video ? 'Watch on YouTube' : 'Open the Spring channel' }} ↗
          </a>
          <NuxtLink to="/potluck#ask" :target="live ? '_blank' : undefined" class="hover:underline">Ask a question {{ live ? '↗' : '→' }}</NuxtLink>
        </div>
      </div>
    </header>

    <div class="container-wide grid items-start gap-6 py-7 sm:py-10 lg:grid-cols-[1.55fr_1fr] lg:gap-16 lg:py-12">
      <section class="min-w-0">
        <h2 class="text-2xl font-bold tracking-tight">{{ replay && show ? 'About this replay' : 'Join the conversation' }}</h2>
        <p v-if="upcoming" class="mt-3 max-w-prose leading-7 text-gray-700">
          Come back to this page at showtime to watch with Dan and DaShaun. Send a question ahead of time or join the live chat on YouTube.
        </p>
        <details v-if="upcoming && show?.teaser && show.abstract" class="mt-3">
          <summary class="cursor-pointer font-semibold text-spring-800 hover:underline">Full episode description</summary>
          <p class="mt-2 max-w-prose leading-7 text-gray-700">{{ show.abstract }}</p>
        </details>
        <p v-else-if="!upcoming && show?.abstract" class="mt-3 max-w-prose leading-7 text-gray-700">{{ show.abstract }}</p>
        <p v-else-if="!upcoming" class="mt-3 leading-7 text-gray-700">Bring a Spring or Java question, suggest a guest or tell us what you’re building.</p>
        <div class="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
          <NuxtLink to="/about" class="inline-flex items-center gap-3 font-semibold hover:text-spring-700">
            <span class="flex -space-x-2">
              <img src="/images/avatars/dan_avatar.png" alt="" class="size-11 rounded-full bg-spring-100 object-contain" />
              <img src="/images/avatars/dashaun_avatar.png" alt="" class="size-11 rounded-full bg-sky-100 object-contain ring-2 ring-white" />
            </span>
            Dan Vega &amp; DaShaun Carter
          </NuxtLink>
          <NuxtLink v-for="guest in show?.profiles" :key="guest.slug" :to="'/guests/' + guest.slug"
            class="inline-flex items-center gap-2 font-semibold hover:text-spring-700">
            <GuestAvatar :guest="guest" class="size-11" />{{ guest.name }} →
          </NuxtLink>
        </div>
        <LiveResources v-if="replay && show" :code="show.episodeCode" :video="video || ''" :between="between" />
        <div class="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 font-semibold text-spring-800">
          <NuxtLink v-if="upcoming" to="/potluck#ask" class="hover:underline">Ask a question →</NuxtLink>
          <button type="button" class="inline-flex cursor-pointer items-center gap-2 hover:underline" aria-live="polite" @click="copy(shareUrl, 'live')">
            <svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="M10 13a5 5 0 0 0 7 .5l4-4a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7-.5l-4 4a5 5 0 0 0 7 7l2-2" />
            </svg>
            {{ copied ? 'Live link copied' : 'Copy live link' }}
          </button>
          <code v-if="failed" class="select-all text-sm [overflow-wrap:anywhere]">{{ shareUrl }}</code>
        </div>
      </section>
      <aside class="rounded-2xl border border-spring-100 bg-spring-50 p-6 sm:p-7">
        <template v-if="next">
          <p class="font-mono text-sm font-semibold tracking-widest text-spring-800 uppercase">{{ upcoming ? 'Coming up after this' : 'Next live show' }}</p>
          <h2 class="mt-3 text-xl font-bold tracking-tight text-balance">{{ next.title }}</h2>
          <p class="mt-2 text-gray-700">{{ showDate(next.date) }}</p>
        </template>
        <template v-else>
          <h2 class="text-xl font-bold tracking-tight">Catch the next show</h2>
          <p class="mt-2 leading-7 text-gray-700">Subscribe to the calendar for new episodes and schedule changes.</p>
        </template>
        <NuxtLink to="/schedule" class="mt-4 inline-block font-semibold text-spring-800 hover:underline">View the full schedule →</NuxtLink>
      </aside>
    </div>
    <LivePicks v-if="between" />
  </div>
</template>
