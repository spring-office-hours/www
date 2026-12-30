<script setup lang="ts">
const route = useRoute()
const slug = route.params.slug as string

const { data: episode, error } = await useFetch(`/api/episodes/${slug}`)

if (error.value) {
  throw createError({
    statusCode: error.value.statusCode === 404 ? 404 : 503,
    statusMessage: 'Episode Not Found',
  })
}

const shareImage = useShareCard(() => episode.value ? episodeLabel(episode.value) : '', () => episode.value?.shortTitle || '')
const pageTitle = computed(() => episode.value ? episodeLabel(episode.value) + ' | ' + episode.value.shortTitle : 'Episode')
const summary = computed(() => {
  const text = episode.value?.summary || episode.value?.shortTitle || 'Spring Office Hours episode'
  return text.length > 165 ? text.slice(0, 162).replace(/\s+\S*$/, '') + '…' : text
})

useSeoMeta({
  title: pageTitle,
  description: summary,
  ogTitle: pageTitle,
  ogDescription: summary,
  ogType: 'article',
  twitterCard: 'summary_large_image',
})

// JSON-LD structured data
useHead({
  script: [
    {
      type: 'application/ld+json',
      innerHTML: computed(() =>
        JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'PodcastEpisode',
          name: episode.value?.shortTitle,
          episodeNumber: episode.value?.number,
          associatedMedia: { '@type': 'AudioObject', contentUrl: episode.value?.mediaUrl },
          description: episode.value?.summary,
          datePublished: episode.value?.publishedAt,
          duration: `PT${episode.value?.duration || 0}S`,
          url: `https://springofficehours.io/episodes/${slug}`,
          image: shareImage.value,
          partOfSeries: {
            '@type': 'PodcastSeries',
            name: 'Spring Office Hours',
            url: 'https://springofficehours.io',
          },
        }).replaceAll('<', '\\u003c')
      ),
    },
  ],
})

const relatedTopics = computed(() => topics.filter(t => episode.value && topicMatches(episode.value, t)))
const player = usePodcastPlayer()
const video = computed(() => youtubeId(episode.value?.youtubeUrl || ''))
const watching = ref(false)
const thumbnailFailed = ref(false)
const videoStart = ref(0)
const videoFrame = ref<HTMLIFrameElement>()
async function watchVideo(seconds = 0) {
  videoStart.value = seconds
  player.pause()
  watching.value = true
  await nextTick()
  videoFrame.value?.focus({ preventScroll: true })
  videoFrame.value?.scrollIntoView({ block: 'center' })
}
watch(() => player.state.playing, playing => {
  if (playing) watching.value = false
})

const shareLabel = ref('Share')
async function shareEpisode() {
  const url = window.location.href
  try {
    if (navigator.share) await navigator.share({ title: episode.value?.title, url })
    else {
      await navigator.clipboard.writeText(url)
      shareLabel.value = 'Link copied'
    }
  } catch (error) {
    if ((error as Error).name !== 'AbortError') window.prompt('Copy episode link', url)
  }
}
</script>

<template>
  <article v-if="episode">
    <header class="season-header relative isolate overflow-hidden text-white">
      <div class="container-wide grid items-center gap-9 py-10 lg:grid-cols-[1.15fr_1fr] lg:gap-14 lg:py-14">
        <div class="hero-copy">
          <NuxtLink to="/episodes" class="font-medium text-[#bcfa91] hover:underline">← All episodes</NuxtLink>
          <div class="mt-7 flex flex-wrap items-center gap-3 text-sm text-green-50">
            <SeasonBadge :code="episodeLabel(episode)" class="rounded-md bg-white/10 px-3 py-1 font-semibold" />
            <time :datetime="episode.publishedAt">{{ episode.formattedDate }}</time>
          </div>
          <h1 class="mt-4 [overflow-wrap:anywhere] text-3xl font-extrabold tracking-tight text-balance sm:text-4xl xl:text-5xl">{{ episode.shortTitle }}</h1>
          <div class="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
            <EpisodeAudio :episode="episode" />
            <SaveEpisode :episode="episode" dark />
            <button class="inline-flex cursor-pointer items-center gap-2 py-2 font-semibold hover:underline" @click="shareEpisode">
              <svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path d="M12 15V3m-5 5 5-5 5 5M5 12H3v9h18v-9h-2" />
              </svg>
              <span aria-live="polite">{{ shareLabel }}</span>
            </button>
          </div>
        </div>
        <div v-if="video" class="relative aspect-video overflow-hidden rounded-2xl bg-[#092e21] shadow-xl ring-1 ring-white/20">
          <iframe v-if="watching" ref="videoFrame" :src="'https://www.youtube-nocookie.com/embed/' + video + '?autoplay=1&start=' + videoStart"
            class="size-full" :title="episode.shortTitle" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen />
          <button v-else type="button" class="group relative flex size-full cursor-pointer items-center justify-center" @click="watchVideo()">
            <img v-if="!thumbnailFailed" :src="'https://i.ytimg.com/vi/' + video + '/hqdefault.jpg'"
              alt="" class="absolute inset-0 size-full object-cover opacity-80" @error="thumbnailFailed = true" />
            <CollectionArt v-else slug="episode" class="absolute inset-0 size-full" />
            <span class="absolute right-3 top-3 inline-flex items-center gap-2 rounded-full bg-black/85 px-4 py-2 text-sm font-semibold group-hover:bg-black">
              <svg viewBox="0 0 24 24" class="size-5" fill="currentColor" aria-hidden="true"><path d="M5 3v18l16-9z" /></svg>
              Watch episode
            </span>
          </button>
        </div>
        <CollectionArt v-else slug="episode" class="hidden w-full !bg-transparent lg:block" />
      </div>
    </header>

    <div class="container-wide grid items-start gap-10 py-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16 lg:py-14">
      <div class="space-y-9 [overflow-wrap:anywhere]">
        <section v-if="episode.intro.length || (!episode.notes.length && episode.summary)">
          <h2 class="mb-4 text-2xl font-bold">About this episode</h2>
          <p v-for="(line, i) in episode.intro" :key="i" class="mt-3 text-lg/8 text-gray-700">
            <EpisodeNote :parts="line" />
          </p>
          <p v-if="!episode.intro.length" class="text-lg/8 text-gray-700">{{ episode.summary }}</p>
        </section>

        <section v-if="episode.chapters.length">
          <h2 class="mb-3 text-2xl font-bold">Chapters</h2>
          <button v-for="chapter in episode.chapters" :key="chapter.seconds"
            class="flex w-full cursor-pointer items-baseline gap-4 border-b border-gray-100 py-3 text-left hover:text-spring-700"
            @click="player.play(episode, chapter.seconds)">
            <span class="rounded bg-spring-50 px-2 py-1 font-mono text-sm text-spring-800">{{ audioTime(chapter.seconds) }}</span>
            {{ chapter.title }}
          </button>
        </section>

        <EpisodeTranscript v-if="video && episode.passages?.length" :passages="episode.passages" @jump="watchVideo" />

        <section v-if="episode.notes.length">
          <h2 class="mb-3 text-2xl font-bold">Show notes &amp; resources</h2>
          <ul class="divide-y divide-gray-100">
            <li v-for="(line, i) in episode.notes" :key="i" class="py-3 leading-7 text-gray-700">
              <EpisodeNote :parts="line" />
            </li>
          </ul>
        </section>
        <div class="flex flex-wrap gap-5 text-sm font-semibold text-spring-800">
          <a v-if="episode.transcriptUrl" :href="episode.transcriptUrl" target="_blank" rel="noopener" class="hover:underline">Read transcript ↗</a>
          <a v-if="episode.youtubeUrl" :href="episode.youtubeUrl" target="_blank" rel="noopener" class="hover:underline" @click="player.pause">Watch on YouTube ↗</a>
          <a :href="episode.shareUrl" target="_blank" rel="noopener" class="hover:underline">Open in Transistor ↗</a>
        </div>
      </div>

      <aside class="space-y-7">
        <section v-if="episode.guests.length">
          <h2 class="text-xl font-bold">{{ episode.guests.length === 1 ? 'Meet the guest' : 'Meet the guests' }}</h2>
          <NuxtLink v-for="guest in episode.guests" :key="guest.slug" :to="'/guests/' + guest.slug"
            class="mt-3 flex gap-4 rounded-2xl border border-gray-200 p-5 hover:border-spring-400">
            <GuestAvatar :guest="guest" class="size-14 shrink-0 text-sm" />
            <div>
              <h3 class="font-bold">{{ guest.name }}</h3>
              <p class="mt-1 text-sm/6 text-gray-600">{{ guest.bio }}</p>
              <span class="mt-2 block text-sm font-semibold text-spring-700">View profile →</span>
            </div>
          </NuxtLink>
        </section>
        <section v-if="relatedTopics.length">
          <h2 class="mb-3 text-xl font-bold">Explore by topic</h2>
          <div class="flex flex-wrap gap-2">
            <NuxtLink v-for="topic in relatedTopics" :key="topic.slug" :to="'/topics/' + topic.slug"
              class="rounded-full bg-spring-50 px-4 py-2 text-sm font-semibold text-spring-800 hover:bg-spring-100">{{ topic.name }} →</NuxtLink>
          </div>
        </section>
        <section v-if="episode.collections.length">
          <h2 class="mb-3 text-xl font-bold">In these collections</h2>
          <NuxtLink v-for="item in episode.collections" :key="item.slug" :to="'/collections/' + item.slug"
            class="mt-2 flex items-center gap-3 font-semibold hover:text-spring-700">
            <CollectionArt :slug="item.slug" class="h-12 w-20 rounded-lg" />{{ item.title }}
          </NuxtLink>
        </section>
        <NuxtLink :to="{ path: '/potluck', query: { episode: episode.slug }, hash: '#ask' }"
          class="block rounded-2xl bg-spring-50 p-6 hover:bg-spring-100">
          <h2 class="text-lg font-bold">Have a follow-up?</h2>
          <p class="mt-2 text-sm/6 text-gray-700">Send Dan and DaShaun a question about this episode for the next Potluck.</p>
          <span class="mt-4 block font-semibold text-spring-800">Ask a question →</span>
        </NuxtLink>
      </aside>
    </div>

    <nav aria-label="Adjacent episodes" class="container-wide grid gap-5 border-t border-gray-100 py-7 sm:grid-cols-2">
      <NuxtLink v-if="episode.previous" :to="'/episodes/' + episode.previous.slug" class="font-semibold hover:underline">
        <span class="mb-1 block text-sm text-spring-700">← Previous episode</span>{{ episode.previous.title }}
      </NuxtLink>
      <NuxtLink v-if="episode.next" :to="'/episodes/' + episode.next.slug" class="font-semibold hover:underline sm:col-start-2 sm:text-right">
        <span class="mb-1 block text-sm text-spring-700">Next episode →</span>{{ episode.next.title }}
      </NuxtLink>
    </nav>
    <section v-if="episode.relatedEpisodes.length" class="bg-gray-50 py-12">
      <div class="container-wide">
        <div class="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h2 class="text-2xl font-bold">Related episodes</h2>
          <NuxtLink :to="'/seasons/' + episode.season" class="font-semibold text-spring-800 hover:underline">
            More from Season {{ episode.season }} →
          </NuxtLink>
        </div>
        <div class="grid gap-5 md:grid-cols-3">
          <EpisodeCard v-for="item in episode.relatedEpisodes" :key="item.id" :episode="item" />
        </div>
      </div>
    </section>
  </article>
</template>
