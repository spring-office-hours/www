<script setup lang="ts">
useSeoMeta({
  title: 'Subscribe',
  description: 'Follow Spring Office Hours on Apple Podcasts, Spotify, Pocket Casts or Amazon Music. Watch live on YouTube or copy the podcast RSS feed.',
})

const apps = platforms.filter(p => p.icon !== 'rss' && p.icon !== 'youtube')
const rss = platforms.find(p => p.icon === 'rss')
const youtube = platforms.find(p => p.icon === 'youtube')
const { copied, failed, copy } = useCopyText()

const { data } = await useShowSchedule()
const now = useShowClock()
const feature = computed(() => featuredShow(data.value?.schedule ?? [], now.value))
const mcpDetails = [
  { key: 'server', label: 'Server URL', text: mcpServerUrl },
  { key: 'cli', label: 'Claude Code command', text: claudeCodeCommand },
]
</script>

<template>
  <div>
    <LibraryHeader title="Subscribe to Spring Office Hours">
      Follow the podcast to get new episodes in your favorite app, or join Dan and DaShaun live on YouTube and ask a question in the chat.
      <template #art>
        <CollectionArt slug="subscribe" class="w-80 !bg-transparent" />
      </template>
    </LibraryHeader>

    <div class="container-wide grid gap-9 py-10 lg:grid-cols-[minmax(0,1.7fr)_minmax(20rem,1fr)] lg:gap-12 lg:py-14">
      <section class="min-w-0">
        <h2 class="text-2xl font-bold tracking-tight">Listen to the podcast</h2>
        <div class="enter-grid mt-5 grid gap-3 sm:grid-cols-2">
          <a v-for="app in apps" :key="app.icon" :href="app.href" target="_blank" rel="noopener noreferrer"
            class="group flex items-center gap-4 rounded-2xl border border-gray-200 p-4 transition hover:border-spring-400 hover:shadow-sm xl:p-5">
            <span :class="app.color" class="grid size-12 shrink-0 place-items-center rounded-xl text-white">
              <PlatformIcon :icon="app.icon" class="size-7" />
            </span>
            <span class="flex-1">
              <span class="block font-bold group-hover:text-spring-700">{{ app.name }}</span>
              <span class="mt-0.5 block text-sm text-gray-600">{{ app.description }}</span>
            </span>
            <span class="text-lg text-gray-500 group-hover:text-spring-700" aria-hidden="true">↗</span>
          </a>
        </div>

        <div v-if="rss" class="mt-7">
          <h3 class="flex items-center gap-2 text-lg font-bold">
            <PlatformIcon :icon="rss.icon" class="size-5 text-orange-600" /> Using another app?
          </h3>
          <p class="mt-1 text-gray-600">Copy the RSS feed and add it to your podcast app by URL.</p>
          <div class="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-gray-50 p-3 sm:pl-4">
            <a :href="rss.href" target="_blank" rel="noopener noreferrer"
              class="font-mono text-sm text-spring-800 underline decoration-spring-200 underline-offset-4 hover:decoration-current [overflow-wrap:anywhere]">{{ rss.href }}</a>
            <button type="button" class="cursor-pointer rounded-lg bg-spring-800 px-4 py-3 text-sm font-semibold text-white hover:bg-spring-900"
              aria-live="polite" @click="copy(rss.href, 'rss')">{{ copied === 'rss' ? 'Feed copied' : 'Copy RSS feed' }}</button>
          </div>
          <p v-if="failed === 'rss'" role="status" class="mt-2 text-sm text-gray-600">Select the feed URL above and copy it manually.</p>
        </div>
      </section>

      <section v-if="youtube" class="self-start rounded-2xl border border-spring-100 bg-spring-50 p-6 sm:p-8">
        <h2 class="flex items-center gap-3 text-2xl font-bold tracking-tight">
          <PlatformIcon :icon="youtube.icon" class="size-9 shrink-0 text-red-600" /> Watch on YouTube
        </h2>
        <p class="mt-3 leading-7 text-gray-700">Subscribe to the Spring channel for live shows and full episode replays.</p>
        <a :href="youtube.href" target="_blank" rel="noopener noreferrer"
          class="mt-4 inline-block rounded-lg bg-[#092e21] px-5 py-3 font-semibold text-white hover:bg-spring-800">
          Open YouTube channel ↗
        </a>

        <div v-if="feature" class="mt-6 border-t border-spring-200 pt-5">
          <p class="font-mono text-xs font-semibold tracking-widest text-spring-800 uppercase">
            {{ feature.phase === 'live' ? 'Live now' : feature.phase === 'replay' ? 'Today’s replay' : 'Up next' }}
            <span v-if="feature.show.episodeCode"> · <SeasonBadge :code="feature.show.episodeCode" /></span>
          </p>
          <h3 class="mt-2 text-xl font-bold tracking-tight">{{ feature.show.title }}</h3>
          <time v-if="feature.show.date" :datetime="feature.show.date" class="mt-1 block text-sm text-gray-700">
            {{ showDate(feature.show.date) }}
          </time>
          <div class="mt-2 flex flex-wrap items-start gap-x-5 text-sm text-spring-800">
            <a v-if="feature.show.youtube" :href="feature.show.youtube" target="_blank" rel="noopener noreferrer"
              class="inline-flex min-h-11 items-center font-semibold hover:underline">
              {{ feature.phase === 'live' ? 'Watch live' : feature.phase === 'replay' ? 'Watch replay' : 'Set a reminder' }} ↗
            </a>
            <CalendarLinks v-if="feature.phase === 'upcoming'" :key="feature.show.id" :show="feature.show" />
          </div>
        </div>
        <NuxtLink to="/schedule" class="mt-4 block font-semibold text-spring-800 hover:underline">View the full schedule →</NuxtLink>
      </section>
    </div>

    <section class="border-t border-gray-100">
      <div class="container-wide grid gap-6 py-10 md:grid-cols-2 md:gap-12">
        <div>
          <h2 class="text-xl font-bold">Use an AI assistant?</h2>
          <p class="mt-2 max-w-lg leading-7 text-gray-600">
            Connect our MCP server to search the archive, find show notes and check the schedule from your assistant.
          </p>
          <NuxtLink to="/mcp-server" class="mt-3 inline-block font-semibold text-spring-700 hover:underline">Setup guides and example prompts →</NuxtLink>
        </div>
        <details class="group min-w-0 self-start rounded-xl border border-gray-200">
          <summary class="flex cursor-pointer list-none items-center justify-between gap-4 p-5 font-semibold hover:text-spring-700">
            Server URL and Claude Code setup
            <svg class="size-5 shrink-0 group-open:rotate-180" aria-hidden="true" fill="none" viewBox="0 0 20 20" stroke="currentColor" stroke-width="2">
              <path d="m5 7 5 5 5-5" />
            </svg>
          </summary>
          <div v-for="item in mcpDetails" :key="item.key" class="px-5 pb-5">
            <div class="flex items-center justify-between text-sm font-semibold">
              {{ item.label }}
              <button type="button" :aria-label="'Copy ' + item.label" class="cursor-pointer p-2 text-spring-700 hover:underline"
                @click="copy(item.text, item.key)">{{ copied === item.key ? 'Copied' : 'Copy' }}</button>
            </div>
            <code class="block select-all rounded-lg bg-gray-50 p-3 text-sm/6 [overflow-wrap:anywhere]">{{ item.text }}</code>
            <p v-if="failed === item.key" role="status" class="mt-2 text-sm text-gray-600">Select the text above and copy it manually.</p>
          </div>
        </details>
      </div>
    </section>
  </div>
</template>
