<script setup lang="ts">
const props = defineProps<{ code: string }>()
const season = computed(() => seasonFromCode(props.code))
const label = computed(() => episodeLabel(props.code))
</script>

<template>
  <NuxtLink v-if="season" :to="'/seasons/' + season" :aria-label="label + ', view Season ' + season"
    class="hover:underline underline-offset-4">{{ label }}</NuxtLink>
  <span v-else>{{ label }}</span>
</template>
