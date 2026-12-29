<script setup lang="ts">
definePageMeta({
  middleware: to => {
    const { season, ...query } = to.query
    if (typeof season === 'string' && /^[1-9]\d*$/.test(season)) {
      return navigateTo({ path: '/seasons/' + season, query, hash: to.hash }, { replace: true })
    }
  },
})
useSeoMeta({
  title: 'All episodes',
  description: 'Search Spring Office Hours by guest, season or collection and listen to the latest episode.',
})
</script>

<template>
  <EpisodeArchive />
</template>
