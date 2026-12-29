// Use the SSR timestamp for hydration, then update open tabs as airtime approaches.
export function useShowClock(interval = 15_000) {
  const now = useState('show-time', () => Date.now())
  let timer: ReturnType<typeof setInterval>
  onMounted(() => {
    now.value = Date.now()
    timer = setInterval(() => { now.value = Date.now() }, interval)
  })
  onUnmounted(() => clearInterval(timer))
  return now
}
