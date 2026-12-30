<script setup lang="ts">
useSeoMeta({
  title: 'A podcast about Spring and Java',
  description:
    'Join Dan Vega and DaShaun Carter for conversations about Spring Framework, Spring Boot, and the Java ecosystem.',
  ogTitle: 'Spring Office Hours Podcast',
  ogDescription:
    'Conversations about Spring Framework, Spring Boot, and the Java ecosystem.',
  ogType: 'website',
  twitterCard: 'summary_large_image',
})

const [{ data: episodesData, status }, { data: scheduleData }] = await Promise.all([
  useFetch('/api/episodes', { query: { page: 1, perPage: 5 } }),
  useShowSchedule(),
])

const latest = computed(() => episodesData.value?.episodes?.[0])
const clock = useState('show-time', () => Date.now())
const highlighted = computed(() => featuredShow(scheduleData.value?.schedule ?? [], clock.value)?.show)
useShareCard(() => highlighted.value?.episodeCode || (latest.value ? episodeLabel(latest.value) : ''),
  () => highlighted.value?.title || latest.value?.shortTitle || '')
useHead({ script: [{ type: 'application/ld+json', innerHTML: JSON.stringify({
  '@context': 'https://schema.org', '@type': 'PodcastSeries',
  name: 'Spring Office Hours', url: 'https://springofficehours.io',
  author: ['Dan Vega', 'DaShaun Carter'].map(name => ({ '@type': 'Person', name })),
  webFeed: 'https://feeds.transistor.fm/spring-office-hours',
}) }] })
const recent = computed(() => episodesData.value?.episodes?.slice(1) ?? [])

const latestDate = computed(() =>
  latest.value?.publishedAt
    ? new Date(latest.value.publishedAt).toLocaleDateString('en-US', {
        timeZone: 'America/New_York',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })
    : ''
)

</script>

<template>
  <div>
    <HomeHero :schedule="scheduleData?.schedule ?? []" :latest="latest" />

    <!-- Latest Episodes -->
    <section class="py-12 md:py-16">
      <div class="container-wide">
        <div class="flex items-end justify-between gap-6">
          <div>
            <h2 class="font-display text-3xl font-semibold tracking-tight text-balance text-gray-900">
              Latest episodes
            </h2>
            <p class="mt-3 max-w-[56ch] text-base/7 text-pretty text-gray-600">
              Conversations about Spring, Java and the people who build with them.
            </p>
          </div>
          <NuxtLink
            to="/episodes"
            class="shrink-0 font-medium text-spring-700 hover:text-spring-800 max-sm:hidden"
          >
            All {{ episodesData?.meta?.totalCount }} episodes →
          </NuxtLink>
        </div>

        <div v-if="status === 'pending'" class="mt-10 grid gap-12 lg:grid-cols-12">
          <div class="h-96 motion-safe:animate-pulse rounded-2xl bg-gray-100 lg:col-span-7" />
          <div class="h-96 motion-safe:animate-pulse rounded-2xl bg-gray-100 lg:col-span-5" />
        </div>

        <div v-else-if="latest" class="enter-grid mt-10 grid items-start gap-12 lg:grid-cols-12">
          <article class="rounded-2xl border border-gray-950/10 p-6 sm:p-8 lg:col-span-7">
            <div class="flex flex-wrap items-center gap-x-3 gap-y-2">
              <p class="rounded-full bg-spring-100 px-2.5 py-0.5 text-sm/6 font-medium text-spring-800">
                New episode
              </p>
              <p class="text-base/7 text-gray-500 sm:text-sm/6">
                <SeasonBadge :code="episodeLabel(latest)" />
              </p>
            </div>

            <h3 class="mt-5 max-w-[30ch] font-display text-3xl font-semibold tracking-tight text-balance text-gray-900 sm:text-4xl">
              <NuxtLink :to="`/episodes/${latest.slug}`" class="hover:text-spring-700">
                {{ latest.shortTitle }}
              </NuxtLink>
            </h3>

            <p
              v-if="latest.summary"
              class="mt-4 line-clamp-4 max-w-[60ch] text-lg/8 text-pretty text-gray-600 sm:text-base/7"
            >
              {{ latest.summary }}
            </p>

            <p class="mt-4 text-base/7 text-gray-500 sm:text-sm/6">
              <time :datetime="latest.publishedAt">{{ latestDate }}</time>
              <span aria-hidden="true"> · </span>
              {{ Math.round(latest.duration / 60) }} min
            </p>

            <EpisodeAudio :episode="latest" class="mt-6" />

            <div class="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
              <NuxtLink
                :to="`/episodes/${latest.slug}`"
                class="font-medium text-spring-700 hover:text-spring-800"
              >
                Show notes →
              </NuxtLink>
              <a
                v-if="latest.youtubeUrl"
                :href="latest.youtubeUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="font-medium text-gray-700 hover:text-gray-900"
              >
                Watch on YouTube
              </a>
            </div>
          </article>

          <div class="lg:col-span-5">
            <h3 class="text-base/7 font-medium text-gray-500 sm:text-sm/6">Earlier episodes</h3>
            <ul role="list" class="mt-2 divide-y divide-gray-950/5">
              <li v-for="episode in recent" :key="episode.id">
                <EpisodeRow :episode="episode" compact />
              </li>
            </ul>
            <NuxtLink
              to="/episodes"
              class="mt-4 inline-flex font-medium text-spring-700 hover:text-spring-800 sm:hidden"
            >
              All {{ episodesData?.meta?.totalCount }} episodes →
            </NuxtLink>
          </div>
        </div>

        <div v-else class="text-center py-12 text-gray-500">
          No episodes found. Check back soon!
        </div>
      </div>
    </section>

    <HomeSubscribe />
    <HomePotluck :schedule="scheduleData?.schedule ?? []" :now="clock" />
  </div>
</template>
