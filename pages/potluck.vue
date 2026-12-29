<script setup lang="ts">
useSeoMeta({
  title: 'Ask a question',
  description:
    'Submit your questions for our Potluck episodes or suggest topics for future shows! We dedicate episodes to answering listener questions about Spring, Java, and software development.',
})

const route = useRoute()
const followUpSlug = computed(() => (typeof route.query.episode === 'string' && /^[a-z0-9-]+$/i.test(route.query.episode) ? route.query.episode : ''))

const prompt = computed(() => {
  if (!followUpSlug.value && route.query.type === 'guest') return {
    heading: 'Recommend a guest', label: 'Your guest suggestion',
    hint: 'Who should Dan and DaShaun invite? What would you like to ask them?',
    submit: 'Recommend guest', thanks: 'Thanks for recommending a guest!',
  }
  if (!followUpSlug.value && route.query.type === 'topic') return {
    heading: 'Suggest a topic', label: 'Your topic idea',
    hint: 'What would you like us to explore? Tell us why it matters to you.',
    submit: 'Suggest topic', thanks: 'Thanks for suggesting a topic!',
  }
  return {
    heading: followUpSlug.value ? 'Ask a follow-up' : 'Bring a question', label: 'Your question or idea',
    hint: 'What are you working on? Where are you getting stuck?',
    submit: 'Submit question', thanks: 'Thanks for asking!',
  }
})

const form = reactive({
  question: '',
  name: '',
  website: '',
})

const isSubmitting = ref(false)
const submitSuccess = ref(false)
const submitError = ref('')
const discussionUrl = ref('')

const discussionsUrl = `https://github.com/${useRuntimeConfig().public.githubDiscussionsRepo}/discussions`
const { data: questions } = await useFetch('/api/potluck', { lazy: true })

function formatAskedAt(date: string): string {
  return new Date(date).toLocaleDateString('en-US', { timeZone: 'America/New_York', month: 'short', year: 'numeric' })
}

async function handleSubmit() {
  if (isSubmitting.value || form.question.trim().length < 10) return
  isSubmitting.value = true
  submitError.value = ''

  try {
    const result = await $fetch<{ url?: string }>('/api/potluck', {
      method: 'POST',
      body: { ...form, episode: followUpSlug.value },
    })

    discussionUrl.value = result.url ?? ''
    submitSuccess.value = true
    form.question = ''
    form.name = ''
  } catch (error: any) {
    submitError.value = error.data?.message || 'Failed to submit question. Please try again.'
  } finally {
    isSubmitting.value = false
  }
}

const { data: library } = await useFetch('/api/library', { lazy: true })
const potlucks = computed(() => {
  const data = library.value
  if (!data) return []
  const collection = data.collections.find(item => item.slug === 'community-potluck')
  return collection?.episodes.slice(0, 3).flatMap(code => data.episodes[code] ?? []) ?? []
})
const discussions = computed(() => [
  { title: 'Answered on the show', items: questions.value?.answered ?? [] },
  { title: 'Recently asked', items: questions.value?.recent ?? [] },
].filter(group => group.items.length))
</script>

<template>
  <div>
    <LibraryHeader title="Ask Dan &amp; DaShaun">
      You bring the questions. We spend a whole Community Potluck episode answering them.
      Ask about Spring, Java or your career, or suggest a guest you’d like to hear from.
      <template #art>
        <CollectionArt slug="community-potluck" class="w-80 !bg-transparent" />
      </template>
    </LibraryHeader>

    <div class="container-wide grid items-start gap-10 py-10 lg:grid-cols-[1.35fr_1fr] lg:gap-16 lg:py-14">
      <section id="ask" class="scroll-mt-24 rounded-2xl border border-gray-200 p-5 shadow-sm sm:p-8">
        <div v-if="submitSuccess" role="status">
          <h2 class="text-2xl font-bold">{{ prompt.thanks }}</h2>
          <p class="my-4 text-gray-700">
            We read every submission.
            <a v-if="discussionUrl" :href="discussionUrl" target="_blank" rel="noopener noreferrer" class="text-spring-700 underline">
              See yours on GitHub ↗
            </a>
          </p>
          <button class="btn btn-secondary cursor-pointer" @click="submitSuccess = false">Send another</button>
        </div>
        <form v-else class="space-y-5" @submit.prevent="handleSubmit">
          <h2 class="text-2xl font-bold tracking-tight">{{ prompt.heading }}</h2>
          <p v-if="followUpSlug" class="rounded-xl bg-spring-50 p-4 text-sm text-spring-900">
            We’ll include a link to <NuxtLink :to="'/episodes/' + followUpSlug" class="font-semibold underline">this episode</NuxtLink>
            with your question.
          </p>
          <div>
            <label for="question" class="font-semibold">{{ prompt.label }}</label>
            <textarea v-model="form.question" id="question" name="question" required minlength="10" maxlength="2000"
              rows="5" aria-describedby="question-length" :placeholder="prompt.hint"
              class="mt-2 block w-full rounded-xl border border-gray-300 p-4 focus:outline-spring-700" />
            <p id="question-length" class="mt-2 flex justify-between text-xs text-gray-600">
              <span>{{ form.question.trim().length < 10 ? 'At least 10 characters' : '' }}</span>
              <span>{{ form.question.length }} / 2,000</span>
            </p>
          </div>
          <div>
            <label for="name" class="font-semibold">Your name <span class="font-normal text-gray-500">(optional)</span></label>
            <input v-model="form.name" id="name" name="name" type="text" maxlength="80" placeholder="Leave blank to stay anonymous"
              class="mt-2 block w-full rounded-xl border border-gray-300 px-4 py-3 focus:outline-spring-700" />
          </div>
          <input v-model="form.website" type="text" name="website" tabindex="-1" autocomplete="off" class="hidden" aria-hidden="true" />
          <p class="text-sm/6 text-gray-600">
            Your submission and any name you enter will be public on
            <a :href="discussionsUrl" target="_blank" rel="noopener noreferrer" class="font-medium text-spring-700 underline">GitHub Discussions</a>.
            Leave out private details. You don’t need a GitHub account.
          </p>
          <p v-if="submitError" role="alert" class="text-red-700">{{ submitError }}</p>
          <button type="submit" :disabled="isSubmitting || form.question.trim().length < 10"
            class="btn w-full cursor-pointer bg-spring-800 font-semibold text-white hover:bg-spring-900 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto">
            {{ isSubmitting ? 'Submitting…' : prompt.submit }}
          </button>
        </form>
      </section>

      <aside>
        <h2 class="text-2xl font-bold tracking-tight">Past Potlucks</h2>
        <p class="mt-2 leading-7 text-gray-600">Hear how we’ve tackled other listeners’ questions.</p>
        <div class="divide-y divide-gray-100">
          <EpisodeRow v-for="ep in potlucks" :key="ep.id" :episode="ep" compact show-season />
        </div>
        <NuxtLink to="/collections/community-potluck" class="mt-4 inline-block font-semibold text-spring-700 hover:underline">
          Browse all Potluck episodes →
        </NuxtLink>
      </aside>
    </div>

    <section class="bg-gray-50 py-10">
      <div class="container-wide">
        <div v-if="discussions.length" class="mb-6 grid gap-8" :class="{ 'md:grid-cols-2': discussions.length > 1 }">
          <div v-for="group in discussions" :key="group.title">
            <h2 class="mb-4 text-2xl font-bold">{{ group.title }}</h2>
            <ul class="space-y-3">
              <li v-for="item in group.items" :key="item.url" class="rounded-xl border border-gray-100 bg-white p-5">
                <a :href="item.url" target="_blank" rel="noopener noreferrer" class="font-semibold hover:text-spring-700">{{ item.title }}</a>
                <p class="mt-1 text-sm text-gray-600">Asked by {{ item.askedBy }} · {{ formatAskedAt(item.askedAt) }}</p>
                <NuxtLink v-if="item.episode" :to="item.episode.path" class="mt-3 block text-sm font-semibold text-spring-700 hover:underline">
                  {{ item.episode.title }} →
                </NuxtLink>
              </li>
            </ul>
          </div>
        </div>
        <h2 v-else class="mb-3 text-xl font-bold">What’s the community asking?</h2>
        <a :href="discussionsUrl" target="_blank" rel="noopener noreferrer" class="font-semibold text-spring-700 hover:underline">
          Browse questions on GitHub ↗
        </a>
      </div>
    </section>
  </div>
</template>
