<script setup lang="ts">
useSeoMeta({
  title: 'Upcoming schedule',
  description: 'See upcoming Spring Office Hours guests, add the next livestream to your calendar or subscribe to the show schedule.',
})

const { data, error } = await useShowSchedule()
const now = useShowClock()
const shows = computed(() => (data.value?.schedule ?? [])
  .map(show => ({ ...show, phase: showPhase(show, now.value) }))
  .filter(show => show.phase !== 'past'))
const next = computed(() => shows.value.find(item => item.phase === 'live')
  ?? shows.value.find(item => item.phase === 'upcoming')
  ?? shows.value[0])
useShareCard(() => next.value?.episodeCode || '', () => next.value?.title || '')
useSeoMeta({
  ogTitle: () => next.value ? next.value.title + ' | Spring Office Hours' : 'Spring Office Hours schedule',
  ogDescription: () => next.value?.teaser || 'Find the next live episode and subscribe to the show calendar.',
})
const remaining = computed(() => shows.value.filter(item => item !== next.value))
const timeLeft = computed(() => next.value && countdown(next.value.date, now.value))
const feed = new URL('/schedule.ics', import.meta.dev ? useRequestURL() : useRuntimeConfig().public.siteUrl).href
const copied = ref(false)
const showAddress = ref(false)
async function copyFeed() {
  try {
    await navigator.clipboard.writeText(feed)
    copied.value = true
    setTimeout(() => { copied.value = false }, 3000)
  } catch {
    showAddress.value = true
  }
}
</script>

<template>
  <div>
    <header v-if="next" class="season-header relative isolate overflow-hidden text-white">
      <div class="container-wide grid items-center gap-9 py-10 md:py-12 lg:grid-cols-[1.5fr_1fr] lg:gap-16">
        <div class="hero-copy">
          <div class="flex flex-wrap items-center gap-3 font-mono text-sm font-semibold tracking-widest text-[#bcfa91] uppercase">
            <SeasonBadge v-if="next.episodeCode" :code="next.episodeCode" class="rounded-md border px-2 py-1" />
            {{ next.phase === 'live' ? 'On now' : next.phase === 'replay' ? 'Today’s replay' : 'Up next' }}
          </div>
          <h1 class="mt-5 text-4xl leading-tight font-extrabold tracking-tight text-balance sm:text-5xl">
            {{ next.title }}
          </h1>
          <p class="mt-4 text-lg font-semibold text-[#bcfa91]">{{ showDate(next.date) }}</p>
          <p v-if="next.guests && !next.title.includes(next.guests)" class="mt-2 font-semibold">With {{ next.guests }}</p>
          <div v-if="next.abstract || next.teaser" class="mt-4 max-w-[62ch] text-base/7 text-pretty text-green-50">
            <details v-if="next.teaser && next.abstract" class="group sm:hidden">
              <summary class="cursor-pointer list-none">
                <span class="group-open:hidden">{{ next.teaser }}</span>
                <span class="block font-semibold text-[#bcfa91] group-open:hidden">Full description ↓</span>
                <span class="hidden font-semibold text-[#bcfa91] group-open:block">Show less ↑</span>
              </summary>
              <p>{{ next.abstract }}</p>
            </details>
            <p :class="{ 'hidden sm:block': next.teaser && next.abstract }">{{ next.abstract || next.teaser }}</p>
          </div>
          <div class="mt-6 flex flex-wrap items-start gap-x-6 gap-y-2">
            <NuxtLink v-if="next.phase === 'live' && next.youtube" to="/live"
              class="rounded-lg bg-[#bcfa91] px-5 py-3 font-semibold text-[#092e21] hover:bg-[#d3ffb7]">Watch live &amp; chat →</NuxtLink>
            <a v-else-if="next.youtube" :href="next.youtube" target="_blank" rel="noopener noreferrer"
              class="rounded-lg bg-[#bcfa91] px-5 py-3 font-semibold text-[#092e21] hover:bg-[#d3ffb7]">
              {{ next.phase === 'replay' ? 'Watch replay' : 'Set a YouTube reminder' }} ↗
            </a>
            <NuxtLink v-if="next.phase === 'upcoming'" to="/live" class="inline-flex min-h-11 items-center font-semibold hover:underline">Live page →</NuxtLink>
            <CalendarLinks v-if="next.phase === 'upcoming'" :key="next.id" :show="next" />
          </div>
        </div>

        <div class="rounded-2xl border border-white/20 bg-[#092e21]/75 p-6 text-center sm:p-8">
          <div v-if="timeLeft" class="mb-6 border-b border-white/20 pb-6" role="timer">
            <p class="text-sm font-medium text-green-100">Livestream starts in</p>
            <dl class="mt-4 grid grid-cols-3">
              <div v-for="(value, unit) in timeLeft" :key="unit" class="flex flex-col-reverse gap-1">
                <dt class="text-sm text-green-100 capitalize">{{ unit }}</dt>
                <dd class="text-4xl font-bold tracking-tight text-[#bcfa91] tabular-nums sm:text-5xl">{{ String(value).padStart(2, '0') }}</dd>
              </div>
            </dl>
          </div>
          <div class="flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
            <img src="/images/avatars/dan_avatar.png" alt="" class="size-14 object-contain" />
            <img src="/images/avatars/dashaun_avatar.png" alt="" class="size-16 scale-125 object-contain" />
            <span class="font-medium">Dan Vega &amp; DaShaun Carter</span>
          </div>
          <NuxtLink v-for="guest in next.profiles" :key="guest.slug" :to="`/guests/${guest.slug}`"
            class="mt-4 flex items-center justify-center gap-3 font-medium hover:underline">
            <GuestAvatar :guest="guest" class="size-10" />{{ guest.name }} →
          </NuxtLink>
        </div>
      </div>
    </header>
    <LibraryHeader v-else title="Upcoming schedule">
      <p v-if="error">We couldn’t load the schedule. Please try again in a moment.</p>
      <p v-else>We’re planning the next show. Send us a question or <NuxtLink to="/episodes" class="underline">catch up on recent episodes</NuxtLink>.</p>
    </LibraryHeader>

    <div class="container-wide py-10 md:py-14">
      <section v-if="remaining.length" class="mb-12">
        <h2 class="mb-6 text-2xl font-bold tracking-tight">More on the schedule</h2>
        <ol class="ml-2 border-l border-spring-200">
          <li v-for="show in remaining" :key="show.id" class="relative grid gap-3 pb-9 pl-6 last:pb-0 md:grid-cols-[18rem_1fr] md:pl-9">
            <span class="absolute top-1.5 -left-2 size-4 rounded-full border-4 border-spring-100 bg-spring-700" />
            <p class="font-semibold text-spring-800">{{ showDate(show.date) }}</p>
            <div>
              <h3 class="text-xl font-semibold"><SeasonBadge :code="show.episodeCode" class="text-gray-500" /> {{ show.title }}</h3>
              <p v-if="show.guests && !show.title.includes(show.guests)" class="mt-1">With {{ show.guests }}</p>
              <details v-if="show.teaser && show.abstract" class="group mt-2 max-w-3xl leading-relaxed text-gray-600">
                <summary class="cursor-pointer list-none">
                  <span class="group-open:hidden">{{ show.teaser }}</span>
                  <span class="block text-sm font-semibold text-spring-700 group-open:hidden">Full description ↓</span>
                  <span class="hidden text-sm font-semibold text-spring-700 group-open:block">Show less ↑</span>
                </summary>
                <p>{{ show.abstract }}</p>
              </details>
              <p v-else class="mt-2 max-w-3xl leading-relaxed text-gray-600">{{ show.teaser || show.abstract }}</p>
              <div class="mt-2 flex flex-wrap items-center gap-x-6 text-spring-700">
                <a v-if="show.youtube" :href="show.youtube" target="_blank" rel="noopener noreferrer" class="font-semibold hover:underline">
                  {{ show.phase === 'replay' ? 'Watch replay' : 'View on YouTube' }} ↗
                </a>
                <CalendarLinks v-if="show.phase === 'upcoming'" :show="show" />
              </div>
            </div>
          </li>
        </ol>
      </section>

      <div class="grid gap-8 md:grid-cols-2">
        <section class="rounded-2xl bg-spring-50 p-6 sm:p-8">
          <h2 class="text-2xl font-bold tracking-tight">Subscribe to the schedule</h2>
          <p class="mt-3 max-w-lg text-gray-700">Get new shows and time changes in your calendar. For Google Calendar, copy the feed link and add it by URL.</p>
          <div class="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 font-semibold text-spring-800">
            <a :href="feed.replace(/^https?:/, 'webcal:')" class="hover:underline">Subscribe via iCal ↗</a>
            <button type="button" class="hover:underline" aria-live="polite" @click="copyFeed">{{ copied ? 'Link copied' : 'Copy feed link' }}</button>
          </div>
          <input v-if="showAddress" aria-label="Schedule feed address" readonly :value="feed" class="mt-3 w-full bg-white p-2" @focus="($event.target as HTMLInputElement).select()" />
        </section>
        <section class="rounded-2xl border border-gray-200 p-6 sm:p-8">
          <h2 class="text-2xl font-bold tracking-tight">Who should we invite?</h2>
          <p class="mt-3 max-w-lg text-gray-700">Tell Dan and DaShaun whose work you follow or what you’d like to see them build on the show.</p>
          <NuxtLink to="/potluck#ask" class="mt-5 inline-block font-semibold text-spring-800 hover:underline">Suggest a guest or topic →</NuxtLink>
        </section>
      </div>
    </div>
  </div>
</template>
