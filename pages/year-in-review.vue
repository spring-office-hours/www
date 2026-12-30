<script setup lang="ts">
const [{ data }, library] = await Promise.all([useFetch('/api/episodes'), useLibrary()])
if (!data.value?.episodes.length) throw createError({ statusCode: 503 })

// Keep the last full year featured until December, when the recap airs.
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date())
const year = String(Number(today.slice(0, 4)) - (today.slice(5, 7) === '12' ? 0 : 1))
const episodes = data.value.episodes.filter(ep => yearOf(ep.publishedAt) === year)
const codes = new Set(episodes.map(ep => 'S' + ep.season + 'E' + String(ep.number).padStart(2, '0')))
const guests = library.guests.filter(g => g.episodes.some(code => codes.has(code))).sort((a,b) => a.name.localeCompare(b.name, 'en'))
const hours = Math.round(episodes.reduce((sum, ep) => sum + ep.duration, 0) / 3600)
const recap = episodes.find(ep => /year in review/i.test(ep.shortTitle))
const potlucks = episodes.filter(ep => /potluck/i.test(ep.shortTitle))
const subjects = topics.map(topic => ({
  ...topic, items: episodes.filter(ep => topicMatches(ep, topic)),
})).filter(topic => topic.items.length).sort((a,b) => b.items.length - a.items.length)
const stats = [
  { label: 'Episodes', value: episodes.length },
  { label: 'Guests', value: guests.length },
  { label: 'Hours', value: hours },
  { label: 'Potlucks', value: potlucks.length },
]
useSeoMeta({
  title: year + ' in review',
  description: 'Revisit ' + episodes.length + ' episodes from ' + year + ', meet the guests and explore the topics we covered most.',
})
useShareCard(() => recap ? episodeLabel(recap) : '', () => recap?.shortTitle ?? '')
</script>

<template>
  <div>
    <header class="season-header relative isolate overflow-hidden text-white">
      <div class="container-wide grid items-center gap-10 py-12 lg:grid-cols-2 lg:py-20">
        <div class="hero-copy">
          <h1 class="text-5xl font-extrabold tracking-tight sm:text-6xl"><span class="text-[#bcfa91]">{{ year }}</span> in review</h1>
          <p class="mt-5 max-w-lg text-lg/8 text-green-50">A year of Spring and Java with Dan, DaShaun and the people who joined us at the mic.</p>
          <div v-if="recap" class="mt-6 flex flex-wrap items-center gap-5">
            <EpisodeAudio :episode="recap" />
            <NuxtLink :to="'/episodes/' + recap.slug" class="font-semibold hover:underline">Watch the recap →</NuxtLink>
          </div>
        </div>
        <dl class="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/20 bg-white/20">
          <div v-for="stat in stats" :key="stat.label" class="flex flex-col-reverse gap-1 bg-[#103e2c] p-5 sm:p-7">
            <dt class="font-medium text-green-50">{{ stat.label }}</dt>
            <dd class="text-4xl font-bold text-[#bcfa91] sm:text-5xl">{{ stat.value }}</dd>
          </div>
        </dl>
      </div>
    </header>
    <div class="container-wide space-y-12 py-12">
      <section>
        <h2 class="text-3xl font-bold tracking-tight">What we talked about most</h2>
        <p class="mt-2 text-gray-600">Based on episode titles and summaries. An episode can cover several topics.</p>
        <div class="mt-6 grid items-start gap-4 md:grid-cols-2">
          <details v-for="topic in subjects" :key="topic.slug" class="rounded-xl border border-gray-200 p-5">
            <summary class="cursor-pointer font-semibold">
              <span class="float-right text-spring-800">{{ topic.items.length }} {{ topic.items.length === 1 ? 'episode' : 'episodes' }}</span>
              {{ topic.name }}
              <span class="mt-4 block h-2 overflow-hidden rounded-full bg-gray-100">
                <span class="block h-full rounded-full bg-spring-600" :style="{ width: topic.items.length / subjects[0]!.items.length * 100 + '%' }" />
              </span>
            </summary>
            <NuxtLink v-for="ep in topic.items" :key="ep.id" :to="'/episodes/' + ep.slug" class="mt-4 block text-sm font-medium text-spring-800 hover:underline">
              {{ episodeLabel(ep) }} · {{ ep.shortTitle }} →
            </NuxtLink>
          </details>
        </div>
      </section>
      <section v-if="guests.length">
        <h2 class="mb-5 text-3xl font-bold tracking-tight">At the mic</h2>
        <div class="flex flex-wrap gap-3">
          <NuxtLink v-for="guest in guests" :key="guest.slug" :to="'/guests/' + guest.slug"
            class="inline-flex items-center gap-3 rounded-full border border-gray-200 p-1.5 pr-4 font-semibold hover:bg-spring-50">
            <GuestAvatar :guest="guest" class="size-10 text-sm" />{{ guest.name }}
          </NuxtLink>
        </div>
      </section>
      <section v-if="potlucks.length">
        <h2 class="text-3xl font-bold tracking-tight">Questions from the community</h2>
        <div class="mt-4 divide-y divide-gray-200">
          <EpisodeRow v-for="ep in potlucks" :key="ep.id" :episode="ep" show-season />
        </div>
        <NuxtLink to="/potluck#ask" class="font-semibold text-spring-800 hover:underline">Bring a question to our next Potluck →</NuxtLink>
      </section>
    </div>
  </div>
</template>
