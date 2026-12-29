<script setup lang="ts">
defineProps<{ seasons: number[]; current?: number }>()
</script>

<template>
  <nav id="seasons" aria-label="Browse by season" class="scroll-mt-20 border-b border-gray-200">
    <div class="container-wide flex flex-wrap items-center gap-1 py-3 sm:gap-2 sm:py-4">
      <NuxtLink to="/episodes" class="season-tab" :class="{ selected: !current }">All episodes</NuxtLink>
      <NuxtLink v-for="number in seasons" :key="number" :to="'/seasons/' + number"
        class="season-tab" :class="{ selected: current === number }">Season {{ number }}</NuxtLink>
    </div>
  </nav>
</template>

<style scoped>
.season-tab {
  display: inline-flex;
  min-height: 44px;
  align-items: center;
  justify-content: center;
  padding: 0 1.125rem;
  border-radius: 2rem;
  font-size: .9375rem;
  font-weight: 600;
  color: var(--color-gray-600);
}
.season-tab:hover { color: #092e21; background: #e8f6ec; }
.season-tab.selected { background: #092e21; color: white; }
@media (max-width: 40rem) {
  .season-tab { flex: 1 0 30%; padding: 0 .125rem; font-size: .8125rem; }
}
</style>
