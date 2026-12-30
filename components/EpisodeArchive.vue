<script setup lang="ts">
const props = defineProps<{ season?: number }>()
const route = useRoute()
const [{ data, error }, library, schedule] = await Promise.all([
  useFetch('/api/episodes'), useLibrary(), useShowSchedule(),
])
if (error.value || !data.value) throw createError({ statusCode: 503, message: 'The archive is temporarily unavailable.' })

const { season } = props
const now = useState('show-time', () => Date.now())
const allShows = schedule.data.value?.schedule ?? []
const seasons = archiveSeasons(data.value.episodes, allShows)
if (season && !seasons.includes(season)) {
  throw createError({ statusCode: schedule.error.value ? 503 : 404, statusMessage: 'Season unavailable' })
}
const feed = data.value.episodes.filter(ep => !season || ep.season === season)
const codes = new Set(feed.map(ep => episodeLabel(ep)))
const scheduled = allShows.filter(show => seasonFromCode(show.episodeCode) === season && !codes.has(episodeLabel(show.episodeCode)))
const lineup = computed(() => scheduled.map(show => ({ ...show, phase: showPhase(show, now.value) } as const))
  .filter(show => show.phase !== 'past' && (show.phase !== 'replay' || show.youtube)))
const year = feed[0]?.publishedAt.slice(0, 4) || scheduled[0]?.date.slice(0, 4) || ''
const minutes = Math.round(feed.reduce((sum, ep) => sum + ep.duration, 0) / 60)
const inSeason = (entry: { episodes: string[] }) => !season || entry.episodes.some(code => codes.has(episodeLabel(code)))
const collections = library.collections.filter(inSeason)
function selectedEpisodes(slug: string) {
  const selected = collections.find(item => item.slug === slug)
  return (selected?.episodes ?? []).flatMap(code => codes.has(episodeLabel(code)) ? library.episodes[code] ?? [] : [])
}
const picks = selectedEpisodes('host-picks')
const potlucks = selectedEpisodes('community-potluck')
const guests = library.guests.filter(inSeason).sort((a, b) => a.name.localeCompare(b.name, 'en'))
const episodes = feed.map(ep => {
  const code = `S${ep.season}E${String(ep.number).padStart(2, '0')}`
  const people = guests.filter(g => g.episodes.includes(code))
  return {
    ...ep, guests: people,
    collections: collections.filter(c => c.episodes.includes(code)),
    searchText: normalize([code, episodeLabel(ep), ep.title, ep.summary, ...people.map(g => g.name)].join(' ')),
  }
})
const latest = episodes[0]
const { history, save } = useListeningHistory()
const recent = computed(() => history.value.flatMap(({ id, seconds }) => {
  const ep = episodes.find(item => item.id === id)
  return ep ? [{ ep, time: audioTime(seconds) }] : []
}).slice(0, 3))

function normalize(text: string) {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
}

const search = ref(String(route.query.q ?? ''))
const guest = ref(String(route.query.guest ?? ''))
const collection = ref(String(route.query.collection ?? ''))
const filtering = computed(() => search.value.trim() || guest.value || collection.value)
const grid = ref(false)
onMounted(() => {
  try { grid.value = localStorage.getItem('soh:view') === 'grid' } catch { /* Default to list. */ }
})
function chooseView(isGrid: boolean) {
  grid.value = isGrid
  try { localStorage.setItem('soh:view', isGrid ? 'grid' : 'list') } catch { /* In-memory only. */ }
}

const filtered = computed(() => {
  const query = normalize(search.value.trim())
  return episodes.filter(ep =>
    (!query || ep.searchText.includes(query)) &&
    (!guest.value || ep.guests.some(g => g.slug === guest.value)) &&
    (!collection.value || ep.collections.some(c => c.slug === collection.value))
  )
})

const perPage = 20
const pages = computed(() => Math.ceil(filtered.value.length / perPage) || 1)
const page = computed(() => Math.min(pages.value, Math.max(1, Math.floor(Number(route.query.page)) || 1)))
const visible = computed(() => filtered.value.slice((page.value - 1) * perPage, page.value * perPage))
const groups = computed(() => seasons.map(s => ({
  season: s, items: visible.value.filter(ep => ep.season === s),
})).filter(group => group.items.length))

function locationFor(n: number) {
  return {
    path: route.path,
    query: {
      q: search.value || undefined, guest: guest.value || undefined,
      collection: collection.value || undefined, page: n > 1 ? n : undefined,
    },
  }
}
watch([search, guest, collection], () => navigateTo(locationFor(1), { replace: true }))
function reset() {
  search.value = guest.value = collection.value = ''
}
</script>

<template>
  <div>
    <SeasonHero v-if="season" :season="season" :year="year" :episodes="episodes.length" :minutes="minutes"
      :guests="guests.length" :scheduled="lineup.length" />
    <header v-else class="season-header relative isolate overflow-hidden text-white">
      <div class="container-wide grid items-center gap-6 py-7 sm:py-10 lg:grid-cols-[1fr_1.3fr] lg:gap-16 lg:py-14">
        <div class="hero-copy">
          <h1 class="text-4xl font-extrabold tracking-tight sm:text-5xl">All episodes</h1>
          <p class="mt-4 max-w-[42ch] text-lg leading-relaxed text-pretty text-green-50">
            Explore {{ episodes.length }} conversations about Spring, Java and the people who build with them.
          </p>
          <div class="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm font-semibold text-[#bcfa91] sm:text-base">
            <NuxtLink to="/topics" class="hover:underline">Topics →</NuxtLink>
            <NuxtLink to="/saved" class="hover:underline">Saved episodes →</NuxtLink>
            <NuxtLink to="/collections" class="hover:underline">Browse collections →</NuxtLink>
            <NuxtLink to="/guests" class="hover:underline">Meet the guests →</NuxtLink>
          </div>
        </div>
        <section v-if="latest" class="min-w-0 rounded-2xl border border-white/20 bg-[#092e21]/80 p-5 sm:p-7">
          <p class="font-mono text-sm font-semibold tracking-widest text-[#bcfa91] uppercase">
            Latest episode · <SeasonBadge :code="episodeLabel(latest)" />
          </p>
          <h2 class="mt-3 mb-5 text-xl font-bold tracking-tight text-balance sm:text-2xl">
            <NuxtLink :to="`/episodes/${latest.slug}`" class="hover:underline">{{ latest.shortTitle }}</NuxtLink>
          </h2>
          <EpisodeAudio :episode="latest" />
        </section>
      </div>
    </header>

    <SeasonSelector :seasons="seasons" :current="season" />

    <div class="container-wide py-6 sm:py-9">
      <SeasonLineup v-if="season && lineup.length" :shows="lineup" />
      <SeasonHighlights v-if="season && (picks.length || guests.length || potlucks.length)"
        :guests="guests" :picks="picks" :potlucks="potlucks" class="mb-9" :class="{ 'mt-8': lineup.length }" />
      <p v-if="!episodes.length && !lineup.length" class="text-gray-600">
        Episodes will appear here when the podcast is published. <NuxtLink to="/live" class="font-semibold text-spring-800">Check for a replay →</NuxtLink>
      </p>
      <section v-if="recent.length" class="mb-8">
        <h2 class="mb-3 text-xl font-semibold">Continue listening</h2>
        <div class="grid gap-3 md:grid-cols-3">
          <div v-for="item in recent" :key="item.ep.id" class="flex items-start rounded-xl bg-spring-50">
            <div class="min-w-0 flex-1 py-4 pl-4">
              <NuxtLink :to="'/episodes/' + item.ep.slug" class="block truncate font-semibold hover:underline">{{ item.ep.shortTitle }}</NuxtLink>
              <div class="mt-2 flex items-center gap-2 text-sm text-spring-800">
                <EpisodeAudio compact :episode="item.ep" /> · {{ item.time }}
              </div>
            </div>
            <button class="mt-1 size-11 text-xl text-gray-600 hover:text-gray-950"
              :aria-label="`Remove ${item.ep.shortTitle} from Continue listening`" @click="save(item.ep.id, 0)">
              <span aria-hidden="true">×</span>
            </button>
          </div>
        </div>
      </section>

      <section v-if="episodes.length" id="archive" :class="{ 'mt-9': season && lineup.length }" class="scroll-mt-24" aria-label="Episode archive">
        <h2 v-if="season" class="mb-5 text-2xl font-bold tracking-tight">Season {{ season }} episodes</h2>
        <div class="filters grid gap-3 sm:grid-cols-2 lg:grid-cols-[2fr_1.4fr_1.35fr]">
          <label class="relative sm:col-span-2 lg:col-span-1">
            <span class="sr-only">Search episodes and guests</span>
            <svg class="absolute top-3.5 left-4 size-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <circle cx="10.5" cy="10.5" r="7" /><path d="m16 16 5 5" />
            </svg>
            <input v-model="search" class="pl-12" type="search" placeholder="Search episodes and guests">
          </label>
          <select v-model="collection" aria-label="Filter by collection">
            <option value="">All collections</option>
            <option v-for="c in collections" :key="c.slug" :value="c.slug">{{ c.title }}</option>
          </select>
          <select v-model="guest" aria-label="Filter by guest">
            <option value="">All guests</option>
            <option v-for="g in guests" :key="g.slug" :value="g.slug">{{ g.name }}</option>
          </select>
        </div>

        <div class="mt-5 mb-7 flex flex-wrap items-center justify-between gap-3 text-sm">
          <div class="flex flex-wrap items-center gap-4">
            <span class="text-gray-600" aria-live="polite">{{ filtered.length }} {{ filtered.length === 1 ? 'episode' : 'episodes' }}</span>
            <button v-if="filtering" class="font-semibold text-spring-700 hover:underline" @click="reset">Clear filters</button>
          </div>
          <div class="inline-flex rounded-lg border border-gray-200 p-1" role="group" aria-label="Episode view">
            <button v-for="view in ['List', 'Grid']" :key="view" :aria-pressed="grid === (view === 'Grid')"
              class="flex items-center gap-2 rounded-md px-3 py-2 font-medium text-gray-600 aria-pressed:bg-spring-100 aria-pressed:text-spring-900"
              @click="chooseView(view === 'Grid')">
              <svg viewBox="0 0 18 18" class="size-4" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                <path v-if="view === 'List'" d="M1 3h2m2 0h12M1 9h2m2 0h12M1 15h2m2 0h12"/>
                <path v-else d="M2 2h5v5H2zM11 2h5v5h-5zM2 11h5v5H2zM11 11h5v5h-5z"/>
              </svg>{{ view }}
            </button>
          </div>
        </div>

        <div v-if="!visible.length" class="py-10 text-center text-gray-600">
          No episodes match your filters.
          <button class="font-semibold text-spring-700 hover:underline" @click="reset">Show all episodes</button>
        </div>
        <section v-for="group in groups" :key="group.season" class="mb-10">
          <h2 v-if="!season" class="border-b border-gray-200 pb-4 text-2xl font-bold tracking-tight">
            <NuxtLink :to="'/seasons/' + group.season" class="hover:text-spring-800">Season {{ group.season }} <span aria-hidden="true" class="text-spring-700">→</span></NuxtLink>
          </h2>
          <ul :class="grid ? 'mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3' : 'divide-y divide-gray-200'">
            <li v-for="ep in group.items" :key="ep.id">
              <EpisodeCard v-if="grid" :episode="ep" :guests="ep.guests" class="h-full" />
              <EpisodeRow v-else :episode="ep" :guests="ep.guests" />
            </li>
          </ul>
        </section>
        <nav v-if="pages > 1" class="flex flex-wrap items-center justify-center gap-2" aria-label="Pagination">
          <NuxtLink v-if="page > 1" :to="{ ...locationFor(page - 1), hash: '#archive' }" class="p-2 font-medium text-spring-800">Previous</NuxtLink>
          <span class="text-sm text-gray-600 sm:hidden">Page {{ page }} of {{ pages }}</span>
          <NuxtLink v-for="n in pages" :key="n" :to="{ ...locationFor(n), hash: '#archive' }"
            :aria-current="page === n ? 'page' : undefined"
            class="hidden size-10 items-center justify-center rounded-lg font-medium sm:flex"
            :class="page === n ? 'bg-spring-700 text-white' : 'text-gray-700 hover:bg-gray-100'">{{ n }}</NuxtLink>
          <NuxtLink v-if="page < pages" :to="{ ...locationFor(page + 1), hash: '#archive' }" class="p-2 font-medium text-spring-800">Next</NuxtLink>
        </nav>
      </section>
    </div>
    <HomePotluck v-if="season && featuredPotluck(scheduled, now)" :schedule="scheduled" :now="now" class="!pt-0" />
  </div>
</template>

<style scoped>
.filters :is(input, select) {
  min-width: 0;
  width: 100%;
  height: 3rem;
  padding-right: .875rem;
  border: 1px solid #d1d5dc;
  border-radius: .625rem;
  background: white;
}
.filters select { padding-left: .875rem; }
</style>
