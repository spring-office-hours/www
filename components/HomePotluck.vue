<script setup lang="ts">
import type { ScheduleItem } from '~/server/utils/schedule'

const props = defineProps<{ schedule: ScheduleItem[]; now: number }>()
const feature = computed(() => featuredPotluck(props.schedule, props.now))
const show = computed(() => feature.value?.show)
const airtime = computed(() => showDate(show.value?.date || '').replace(/ · (.+)$/, (_, time: string) => ' · ' + time.replaceAll(' ', '\u00a0')))
const live = computed(() => feature.value?.phase === 'live' && !!show.value?.youtube)
const replay = computed(() => feature.value?.phase === 'replay')
const upcoming = computed(() => feature.value?.phase === 'upcoming' && !!show.value?.date)

const { data } = useFetch('/api/potluck', { server: false, lazy: true })
const recent = computed(() => (data.value?.recent ?? []).slice(0, 2).map(item => ({
  url: item.url,
  title: item.title.match(/^.+?\?(?=\s|$)/)?.[0] ?? item.title,
})))
const prompts = [
  { title: 'What’s giving you trouble in your Spring app?', url: '/potluck#ask' },
  { title: 'Who would you love to hear from on the show?', url: '/potluck?type=guest#ask' },
]
const hosts = ['/images/avatars/dan_avatar.png', '/images/avatars/dashaun_avatar.png']
</script>

<template>
  <section id="community-potluck" aria-labelledby="potluck-heading" class="container-wide scroll-mt-20 py-9 md:py-12">
    <div class="potluck relative isolate grid items-center gap-7 overflow-hidden rounded-3xl p-6 text-white sm:p-10 lg:grid-cols-[1.2fr_1fr] lg:gap-12 xl:p-12">
      <div>
        <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
          <div class="flex -space-x-2" aria-hidden="true">
            <span v-for="(photo, i) in hosts" :key="photo" class="grid size-13 place-items-center overflow-hidden rounded-full border-2 border-[#492039]"
              :class="i ? 'bg-[#d9fbc4]' : 'bg-[#ffd5ec]'">
              <img :src="photo" alt="" class="size-full object-contain" :class="i ? 'scale-125 rotate-6' : '-rotate-6'" />
            </span>
          </div>
          <p class="font-mono text-xs font-semibold tracking-widest text-[#ffc9dd] uppercase sm:text-sm">
            Community Potluck <span v-if="show?.episodeCode" class="whitespace-nowrap">· <SeasonBadge :code="show.episodeCode" /></span>
          </p>
        </div>
        <h2 id="potluck-heading" class="mt-4 text-3xl font-extrabold tracking-tight text-balance sm:text-4xl xl:text-5xl">
          {{ live ? 'Join the Potluck live' : replay ? 'Catch up on today’s Potluck' : 'What’s on your mind?' }}
        </h2>
        <NuxtLink v-if="show && upcoming" to="/schedule" class="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#ffd3e6] hover:underline sm:text-lg">
          <svg viewBox="0 0 24 24" class="size-5 shrink-0" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
            <rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18"/>
          </svg>
          <time class="text-balance" :datetime="show.date">{{ airtime }}</time>
        </NuxtLink>
        <p class="mt-3 max-w-lg text-base/7 text-pretty text-pink-50 sm:text-lg/7">
          <template v-if="live">Dan and DaShaun are taking questions in the live chat. Come say hello!</template>
          <template v-else-if="replay">Watch the conversation or send us a question for the next one.</template>
          <template v-else>You bring the questions. Dan and DaShaun answer them on the next Community Potluck.</template>
        </p>
        <div class="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-semibold max-[23rem]:gap-x-3 sm:gap-x-5">
          <NuxtLink v-if="live || replay" :to="replay ? show?.youtube : '/live'" class="primary">
            {{ live ? 'Watch live and chat' : 'Watch the replay' }} <span aria-hidden="true">→</span>
          </NuxtLink>
          <NuxtLink to="/potluck#ask" :class="live || replay ? 'secondary' : 'primary'">
            Ask a question <span aria-hidden="true">→</span>
          </NuxtLink>
          <span class="flex flex-wrap gap-x-4 sm:gap-x-5">
            <NuxtLink to="/potluck?type=topic#ask" class="secondary">Suggest a topic</NuxtLink>
            <NuxtLink to="/potluck?type=guest#ask" class="secondary">Recommend a guest</NuxtLink>
          </span>
        </div>
      </div>

      <div class="min-w-0">
        <p class="mb-4 flex items-center gap-2 text-sm font-semibold text-[#ffd3e6]">
          <svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true">
            <path d="M3 4h14v11H8l-5 4V4Zm6 14h7l5 4V9h-1" /><path stroke-linecap="round" d="M7 9.5h.01m3 0h.01m3 0h.01"/>
          </svg>
          {{ recent.length ? 'From the community' : 'Need a starting point?' }}
        </p>
        <div class="grid gap-5">
          <NuxtLink v-for="(item, i) in recent.length ? recent : prompts" :key="item.url" :to="item.url"
            :target="recent.length ? '_blank' : undefined" rel="noopener noreferrer"
            class="flex items-center gap-3 rounded-2xl px-5 py-4 font-medium text-[#38182e] transition hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            :class="i ? 'rounded-br-sm bg-[#ffdaea] sm:ml-10' : 'rounded-bl-sm bg-white sm:mr-10'">
            <span class="flex-1 text-pretty [overflow-wrap:anywhere]">{{ item.title }}</span>
            <span aria-hidden="true">{{ recent.length ? '↗' : '→' }}</span>
          </NuxtLink>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.potluck { background: radial-gradient(ellipse at 85% 30%, #823d65, transparent 65%), #472039; }
.potluck::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  background: radial-gradient(circle, #ffc9dd38 1px, transparent 1.4px) 0 0 / 18px 18px;
  mask-image: linear-gradient(100deg, transparent 30%, black);
}
.primary, .secondary { display: inline-flex; align-items: center; min-height: 44px; gap: .5rem; }
.primary { border-radius: .75rem; background: #ffd3e6; color: #38182e; padding: .75rem 1rem; }
.primary:hover { background: white; }
.secondary:hover { text-decoration: underline; text-underline-offset: .25rem; }
</style>
