import type { InjectionKey } from 'vue'

export interface AudioTrack {
  id: string
  slug: string
  shortTitle: string
  mediaUrl: string
  duration: number
}

export function audioTime(seconds: number) {
  const time = Math.max(0, Math.floor(seconds))
  const minutes = Math.floor(time / 60)
  const pad = (value: number) => String(value).padStart(2, '0')
  return (minutes >= 60 ? Math.floor(minutes / 60) + ':' + pad(minutes % 60) : minutes) + ':' + pad(time % 60)
}

const playerKey: InjectionKey<ReturnType<typeof createPlayer>> = Symbol('podcast')

function createPlayer() {
  const { history, save } = useListeningHistory()
  const state = reactive({
    track: null as AudioTrack | null, position: 0, duration: 0,
    playing: false, failed: false, speed: 1, muted: false,
  })
  let audio: HTMLAudioElement | undefined
  let lastSaved = 0

  function progress(track: AudioTrack) {
    if (state.track?.id === track.id) return state.position
    const time = history.value.find(item => item.id === track.id)?.seconds ?? 0
    return time < track.duration ? time : 0
  }

  function record() {
    if (!state.track || !audio?.readyState || state.failed) return
    save(state.track.id, audio.ended ? 0 : Math.floor(state.position))
    lastSaved = Date.now()
  }

  function pause() {
    audio?.pause()
    state.playing = false
  }

  function close() {
    record()
    const old = audio
    audio = undefined
    if (old) {
      old.pause()
      old.removeAttribute('src')
      old.load()
    }
    Object.assign(state, { track: null, position: 0, duration: 0, playing: false, failed: false })
  }

  function seek(time: number) {
    if (!audio || !Number.isFinite(time)) return
    state.position = Math.max(0, Math.min(time, state.duration))
    if (audio.readyState) audio.currentTime = state.position
  }

  function load(track: AudioTrack, start: number) {
    close()
    const { id, slug, shortTitle, duration, mediaUrl } = track
    state.track = { id, slug, shortTitle, duration, mediaUrl }
    state.duration = track.duration
    const media = new Audio()
    audio = media
    seek(start)
    media.muted = state.muted
    media.onloadedmetadata = () => {
      if (media !== audio) return
      if (Number.isFinite(media.duration)) state.duration = media.duration
      if (state.position) seek(state.position < state.duration ? state.position : 0)
    }
    media.ontimeupdate = () => {
      if (media !== audio || !media.readyState) return
      state.position = media.currentTime
      if (Date.now() - lastSaved >= 5000) record()
    }
    media.onseeked = () => { if (media === audio) record() }
    media.onplay = () => { if (media === audio) state.playing = true }
    media.onpause = media.onended = () => {
      if (media !== audio || !media.paused) return
      state.playing = false
      if (!media.readyState) return
      state.position = media.ended ? 0 : media.currentTime
      record()
    }
    media.onerror = () => {
      if (media !== audio) return
      state.failed = true
      state.playing = false
    }
    media.src = track.mediaUrl
    media.playbackRate = state.speed
    return media
  }

  function play(track: AudioTrack, start?: number) {
    let media = audio
    if (!media || state.track?.id !== track.id || state.failed) {
      media = load(track, start ?? progress(track))
    } else if (start !== undefined) {
      seek(start)
    }
    state.playing = true
    media.play().catch(error => {
      if (media !== audio || error.name === 'AbortError') return
      state.failed = true
      state.playing = false
    })
  }

  function toggle(track: AudioTrack) {
    if (state.track?.id === track.id && state.playing) pause()
    else play(track)
  }

  watch(() => state.speed, speed => { if (audio) audio.playbackRate = speed })
  watch(() => state.muted, muted => { if (audio) audio.muted = muted })
  onMounted(() => window.addEventListener('pagehide', record))
  onBeforeUnmount(() => {
    window.removeEventListener('pagehide', record)
    close()
  })
  return { state, toggle, play, pause, seek, close, progress }
}

export function providePodcastPlayer() {
  const player = createPlayer()
  provide(playerKey, player)
  return player
}

export function usePodcastPlayer() {
  const player = inject(playerKey)
  if (!player) throw new Error('Player provider missing')
  return player
}
