<script setup lang="ts">
const props = defineProps<{ passages: { seconds: number; text: string }[] }>()
defineEmits<{ jump: [seconds: number] }>()
const query = ref('')
const expanded = ref(false)
const matches = computed(() => {
  const search = query.value.trim().toLowerCase()
  return search ? props.passages.filter(line => line.text.toLowerCase().includes(search)) : props.passages
})
</script>

<template>
  <details class="rounded-2xl border border-gray-200 p-5" @toggle="expanded = ($event.target as HTMLDetailsElement).open">
    <summary class="cursor-pointer text-xl font-bold">Video transcript</summary>
    <div v-if="expanded">
      <p class="mt-2 text-sm/6 text-gray-600">Auto-generated captions may contain errors. Select a timestamp to play the video from there.</p>
      <input v-model="query" type="search" aria-label="Search transcript" placeholder="Search transcript"
        class="my-4 w-full rounded-lg border border-gray-300 p-3" />
      <p v-if="query.trim()" role="status" class="mb-2 text-sm font-semibold text-spring-800">
        {{ matches.length ? matches.length + (matches.length === 1 ? ' passage' : ' passages') : 'No matches. Try a different phrase.' }}
      </p>
      <div class="max-h-96 overflow-auto divide-y divide-gray-100">
        <p v-for="(line, i) in matches" :key="i" class="flex items-baseline gap-3 py-2.5 pr-2 leading-7">
          <button class="shrink-0 cursor-pointer rounded bg-spring-50 px-2 py-1 font-mono text-sm font-bold text-spring-800 hover:bg-spring-100"
            :aria-label="'Play video at ' + audioTime(line.seconds)" @click="$emit('jump', line.seconds)">{{ audioTime(line.seconds) }}</button>
          {{ line.text }}
        </p>
      </div>
    </div>
  </details>
</template>
