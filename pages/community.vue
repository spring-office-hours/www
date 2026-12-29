<script setup lang="ts">
useSeoMeta({
  title: 'From our community',
  description:
    'Hear from Spring Office Hours listeners, join a live show or send Dan and DaShaun a question for Community Potluck.',
})

interface Testimonial {
  quote: string
  name: string
  handle: string
  avatar?: string
  platform: 'twitter' | 'linkedin' | 'bluesky'
  featured?: boolean
}

const testimonials: Testimonial[] = [
  {
    quote: "The Spring Office Hours is truly an amazing podcast. It's always delightful to listen to the insights around what's latest happening in the Spring and Java world. It really helps to keep me ahead of curve and to know around the better ways to solve problems with Spring. I heard around GraalVM in one of those episodes where Dan and DeShaun were discussing it and then I applied it into one of my projects to run Python and JavaScript engines via GraalVM libraries right within the JVM. Thanks Dan and DeShaun for Spring Office Hours. Please keep it coming!",
    name: 'Muhammad Salman Farooq',
    handle: 'Software Architect | Java & AI Applications Developer',
    avatar: '/images/community/avatars/MuhammadSalmanFarooq .jpeg',
    platform: 'linkedin',
    featured: true,
  },
  {
    quote: "Spring.io has a release page but Spring Office Hours featuring Dan Vega and DaShaun Carter puts the releases into perspective with practical applications to boot. Every episode, I know I'll leave with at least one new gem.",
    name: 'LawrenceDCodes',
    handle: '@LawrenceDCodes',
    avatar: '/images/community/avatars/LawrenceDCodes.jpg',
    platform: 'twitter',
  },
  {
    quote: "Spring Office hours is the thing that I wish I had when I was starting my career. Navigating tech - which is a complex space is not easy - as everything moves fast - and having you guys means that people can ask for help, stay up to date, and get involved in the community. GJ!",
    name: 'ATokarev90',
    handle: '@ATokarev90',
    avatar: '/images/community/avatars/ATokarev90.png',
    platform: 'twitter',
  },
  {
    quote: "It has been such a helpful space. The sessions feel relaxed and really intentional and you can tell a lot of thought goes into making sure we the audience actually gets value. I always leave with clearer direction and practical takeaways I can use right away. It's been a great experience overall",
    name: 'Igwe Jaminel',
    handle: '@Jaminel_Igwe',
    avatar: '/images/community/avatars/IgweJaminel.jpg',
    platform: 'twitter',
  },
  {
    quote: "I have enjoyed listening to the Spring Office Hours. Dan and DeShaun always present current topics and things relevant to developer challenges. I also love the career info provided to up and coming developers. Thanks for putting in the hard work to produce these!",
    name: 'David Lucas',
    handle: 'Owner & Software Engineer at Lucas Software Engineering',
    avatar: '/images/community/avatars/david_locas.jpeg',
    platform: 'linkedin',
  },
  {
    quote: "Spring Office Hours has a fun, relaxed vibe. As a longtime listener, it feels like hanging out with two really smart friends who love Spring just as much as I do. I really appreciate how they highlight Spring features I haven't tried yet, while also keeping me up to date on the latest releases and cool projects.",
    name: 'Rajesh Duggal',
    handle: 'Engineering Manager / Senior Java Developer',
    avatar: '/images/community/avatars/rajesh_duggal.jpeg',
    platform: 'linkedin',
  },
  {
    quote: "Spring Office Hours are an excellent way to stay up to date on a wide range of topics. Whether you join live via chat or watch the sessions later, it's a great format to keep learning at your own pace while staying connected to the community.",
    name: 'Mohamed Amdouni',
    handle: 'Solution Architect / Java & AWS Tech Lead',
    avatar: '/images/community/avatars/MohamedAmdouni .jpeg',
    platform: 'linkedin',
  },
  {
    quote: "Spring Office Hours has become my go-to tech podcast because it keeps me up to date with Spring, Java, AI and the broader IT world. It motivates me to stay curious and keep learning. It also inspired me to explore new technologies such as Vaadin, Spring AI and many others that I might not have tried on my own. Dan and DeShaun are fantastic hosts!",
    name: 'Mislav Miseric',
    handle: 'Team Lead @ CONET Hrvatska',
    avatar: '/images/community/avatars/MislavMiseric.jpeg',
    platform: 'linkedin',
  },
  {
    quote: "Spring Office Hours has always been my go-to resource for staying updated with what's new in the Spring community. It's been a lifesaver for learning about newly added resources.",
    name: 'Gaurav Sharma',
    handle: 'SDE 1 @ TELUSKO',
    avatar: '/images/community/avatars/GauravSharma .jpeg',
    platform: 'linkedin',
  },
  {
    quote: "I watch Spring Office Hours on regular basis. The best way to stay up to date with what's happening in the industry. Keep it up guys!",
    name: 'Arfat Chaus',
    handle: 'Senior Software Engineer',
    avatar: '/images/community/avatars/ArfatChaus .jpeg',
    platform: 'linkedin',
  },
  {
    quote: "I enjoy attending Spring Office Hours via livestream or recorded videos, and I've built apps by following along with the sessions.",
    name: 'Vamshi Nizampatnam',
    handle: 'Experienced Software Developer | 11 Years in Java, Spring Boot, React',
    avatar: '/images/community/avatars/VamshiNizampatnam .jpeg',
    platform: 'linkedin',
  },
]

const platformNames = { twitter: 'X', linkedin: 'LinkedIn', bluesky: 'Bluesky' }
const portraits = [
  'left-4 top-1 size-16',
  'bottom-0 left-24 size-14',
  'right-24 top-0 size-14',
  'bottom-1 right-4 size-16',
]
const listeners = testimonials.map(item => ({
  ...item,
  id: item.name.toLowerCase().replaceAll(' ', '-'),
}))
const headerListeners = listeners.filter(item => !item.featured).slice(0, portraits.length)
</script>

<template>
  <div>
    <LibraryHeader title="From our community">
      We love hearing what you build after the show. Here’s how listeners are using what they’ve learned on Spring Office Hours.
      <div class="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-base font-semibold text-[#bcfa91]">
        <NuxtLink to="/schedule" class="hover:underline">Join a live show →</NuxtLink>
        <NuxtLink to="/potluck#ask" class="hover:underline">Ask Dan &amp; DaShaun →</NuxtLink>
      </div>
      <template #art>
        <div class="relative grid h-44 w-96 place-items-center">
          <CollectionArt slug="community" class="w-full !bg-transparent" />
          <a v-for="(listener, index) in headerListeners" :key="listener.id"
            :href="'#' + listener.id" :aria-label="'Read the quote from ' + listener.name"
            :title="listener.name" :class="portraits[index]"
            class="absolute rounded-full ring-4 ring-[#103e2c] transition hover:ring-[#bcfa91] focus-visible:ring-[#bcfa91]">
            <ListenerAvatar :listener="listener" class="size-full" />
          </a>
        </div>
      </template>
    </LibraryHeader>

    <section aria-label="Listener stories" class="container-wide grid gap-5 py-10 md:grid-cols-2 lg:gap-6 lg:py-14">
      <figure v-for="listener in listeners" :id="listener.id" :key="listener.id"
        class="scroll-mt-24 rounded-2xl border target:border-spring-500 target:ring-2 target:ring-spring-100"
        :class="listener.featured
          ? 'grid items-center gap-6 border-spring-100 bg-spring-50 p-6 sm:p-8 md:col-span-2 lg:grid-cols-[17rem_1fr] lg:gap-10 lg:p-10'
          : 'border-gray-200 p-6 sm:p-7'">
        <figcaption>
          <p v-if="listener.featured" class="mb-5 font-mono text-sm font-semibold tracking-widest text-spring-800 uppercase">
            Listener spotlight
          </p>
          <div class="flex items-start gap-3 sm:gap-4" :class="{ 'lg:flex-col': listener.featured }">
            <ListenerAvatar :listener="listener" :class="listener.featured ? 'size-16 text-xl lg:size-20' : 'size-12'" />
            <div class="min-w-0 flex-1">
              <p class="font-bold tracking-tight" :class="listener.featured ? 'text-xl' : 'text-lg'">{{ listener.name }}</p>
              <p class="mt-0.5 text-sm/5 text-gray-600">{{ listener.handle }}</p>
              <p class="mt-1 text-sm font-medium text-spring-800" :class="{ 'lg:hidden': !listener.featured }">
                {{ platformNames[listener.platform] }}
              </p>
            </div>
            <span v-if="!listener.featured" class="hidden pt-1 text-sm font-medium text-gray-500 lg:block">
              {{ platformNames[listener.platform] }}
            </span>
          </div>
        </figcaption>
        <blockquote :class="listener.featured
          ? 'text-lg/8 text-spring-950 lg:border-l lg:border-spring-200 lg:pl-10 lg:text-xl/8'
          : 'mt-5 leading-7 text-gray-700'">
          “{{ listener.quote }}”
        </blockquote>
      </figure>
    </section>

    <section class="bg-gray-50">
      <div class="container-wide grid items-center gap-8 py-12 lg:grid-cols-2 lg:gap-16">
        <div>
          <h2 class="text-2xl font-bold tracking-tight">What have you built?</h2>
          <p class="mt-3 max-w-lg leading-7 text-gray-700">
            Did an episode help you solve a problem or inspire a side project? Tag us when you share it. We’d love to see it.
          </p>
          <div class="mt-5 flex flex-wrap gap-x-6 gap-y-3 font-semibold text-spring-700">
            <a href="https://twitter.com/therealdanvega" target="_blank" rel="noopener noreferrer" class="hover:underline">Dan on X ↗</a>
            <a href="https://www.linkedin.com/in/danvega/" target="_blank" rel="noopener noreferrer" class="hover:underline">Dan on LinkedIn ↗</a>
            <a href="https://twitter.com/dashaun" target="_blank" rel="noopener noreferrer" class="hover:underline">DaShaun on X ↗</a>
          </div>
        </div>
        <NuxtLink to="/collections/community-potluck" class="group overflow-hidden rounded-2xl border border-gray-200 bg-white hover:shadow-md">
          <CollectionArt slug="community-potluck" class="h-32 w-full" />
          <div class="p-5">
            <h3 class="text-xl font-bold group-hover:text-spring-700">Community Potluck →</h3>
            <p class="mt-1 text-gray-600">Listen to episodes devoted to your questions.</p>
          </div>
        </NuxtLink>
      </div>
    </section>
  </div>
</template>
