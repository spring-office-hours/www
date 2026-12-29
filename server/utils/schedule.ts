import { parse } from 'yaml'

export interface ScheduleItem {
  id: string
  episodeCode: string
  title: string
  date: string
  guests: string
  teaser?: string
  abstract: string
  youtube: string
}

interface ScheduleEntry {
  episode?: string
  title?: string
  date?: string
  guests?: string | string[]
  teaser?: string
  abstract?: string
  youtube?: string
}

export async function allScheduledShows(): Promise<ScheduleItem[]> {
  const file = await useStorage('assets:content').getItem<string>('schedule.yaml')
  const entries: ScheduleEntry[] = parse(String(file ?? '')) ?? []

  return entries
    .map((entry, index) => ({
      id: `${entry.episode || 'show'}-${index}`,
      episodeCode: entry.episode ?? '',
      title: entry.title || 'TBD',
      date: entry.date ?? '',
      guests: Array.isArray(entry.guests) ? entry.guests.join(', ') : entry.guests ?? '',
      teaser: entry.teaser,
      abstract: entry.abstract ?? '',
      youtube: entry.youtube ?? '',
    }))
    .sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999'))
}

export async function fetchSchedule(includeReplay = false): Promise<ScheduleItem[]> {
  const shows = await allScheduledShows()
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date())
  const schedule = shows.filter(item => !item.date || item.date.slice(0, 10) >= today)
  if (includeReplay) {
    // The podcast feed may arrive later and sometimes omits the video URL.
    const previous = shows.findLast(item => item.date && item.date.slice(0, 10) < today && item.youtube)
    if (previous) schedule.unshift(previous)
  }
  return schedule
}
