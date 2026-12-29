<script setup lang="ts">
definePageMeta({ validate: route => /^[1-9]\d*$/.test(String(route.params.season)) })
const season = Number(useRoute().params.season)
useSeoMeta({
  title: 'Season ' + season,
  description: seasonIntro(season),
  ogTitle: 'Spring Office Hours | Season ' + season,
  ogDescription: seasonIntro(season),
})
</script>

<template>
  <EpisodeArchive :key="season" :season="season" />
</template>
