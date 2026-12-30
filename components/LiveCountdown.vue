<script setup lang="ts">
defineProps<{ remaining?: ReturnType<typeof liveCountdown> }>()
</script>

<template>
  <div class="overflow-hidden rounded-3xl border border-white/20 bg-[#07291f] shadow-xl">
    <div class="relative isolate flex h-40 items-center justify-center overflow-hidden sm:h-48">
      <div aria-hidden="true" class="hero-wave absolute inset-0 -z-10 flex items-center justify-center gap-1 opacity-50">
        <span v-for="i in 83" :key="i" class="h-full w-1 shrink-0 rounded-full bg-[#bcfa91]"
          :style="{ '--bar': Math.abs(i - 42), height: Math.round(5 + Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.28)) * 51) + '%' }" />
      </div>
      <div class="relative flex h-48 w-64 scale-[.82] sm:scale-100 items-center justify-center">
        <div class="absolute size-48 rounded-full bg-[#bcfa91] ring-8 ring-white/10" />
        <img class="absolute left-4 top-[17%] w-28 -rotate-6 drop-shadow-lg" alt="" src="/images/avatars/dan_avatar.png" />
        <img class="absolute -right-2 top-[5%] w-44 rotate-6 drop-shadow-lg" alt="" src="/images/avatars/dashaun_avatar.png" />
      </div>
    </div>
    <div class="relative border-t border-white/15 bg-[#07291f] px-4 py-5 text-center sm:p-6">
      <template v-if="remaining">
        <p class="font-mono text-xs font-semibold tracking-widest text-[#bcfa91] uppercase">Stream starts in</p>
        <dl role="timer" aria-label="Time until the livestream" class="mt-3 grid grid-cols-4 divide-x divide-white/15">
          <div v-for="(amount, unit) in remaining" :key="unit" class="flex flex-col-reverse gap-1">
            <dt class="text-xs text-green-100 capitalize sm:text-sm">{{ unit }}</dt>
            <dd class="text-3xl font-bold tracking-tight tabular-nums sm:text-4xl">{{ String(amount).padStart(2, '0') }}</dd>
          </div>
        </dl>
      </template>
      <p v-else class="font-semibold text-[#bcfa91]">Dan Vega &amp; DaShaun Carter</p>
    </div>
  </div>
</template>
