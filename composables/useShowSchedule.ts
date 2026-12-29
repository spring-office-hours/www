// Share one schedule between the navigation and the show pages. The previous
// stream is used by /live and ignored by upcoming-show filters.
export function useShowSchedule() {
  return useFetch('/api/schedule', {
    key: 'show-schedule',
    query: { includeReplay: 1 },
    dedupe: 'defer',
  })
}
