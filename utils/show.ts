import type { ScheduleItem } from '../server/utils/schedule'

const eastern = 'America/New_York'
const day = new Intl.DateTimeFormat('en-CA', { timeZone: eastern })
const hour = 60 * 60 * 1000

export function showDate(date: string): string {
  if (!date) return 'Coming soon'
  const timed = date.includes('T')
  const start = new Date(timed ? date : date + 'T12:00:00Z')
  const label = start.toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric', timeZone: eastern,
  })
  if (!timed) return label
  const time = start.toLocaleTimeString('en-US', {
    hour: 'numeric', minute: '2-digit', timeZone: eastern,
  })
  return `${label} · ${time} ET`
}

// Schedule entries have a start but no end. Use the show's usual hour for both
// the calendar reminder and the live player. Never infer airtime from a day.
export function showPhase(show: ScheduleItem, now: number) {
  if (!show.date) return 'upcoming'
  if (!show.date.includes('T')) return show.date < day.format(now) ? 'past' : 'upcoming'

  const start = Date.parse(show.date)
  if (now < start) return 'upcoming'
  if (now < start + hour) return 'live'
  return day.format(start) === day.format(now) ? 'replay' : 'past'
}

export function featuredShow(schedule: ScheduleItem[], now: number) {
  const entries = schedule.map(show => ({ show, phase: showPhase(show, now) }))
  return entries.find(({ phase }) => phase === 'live')
    ?? entries.find(({ show, phase }) => phase === 'replay' && show.youtube)
    ?? entries.find(({ phase }) => phase === 'upcoming')
}

// A Potluck may be several shows away, even when the home hero is live.
export function featuredPotluck(schedule: ScheduleItem[], now: number) {
  return featuredShow(schedule.filter(show => /\bpotluck\b/i.test(show.title)), now)
}

export function showWindow(date: string) {
  const start = Date.parse(date)
  if (!date.includes('T') || !Number.isFinite(start)) return
  return { start, end: start + hour }
}

export function countdown(date: string, now: number) {
  const window = showWindow(date)
  if (!window || now >= window.start) return
  const minutes = Math.ceil((window.start - now) / 60_000)
  return { days: Math.floor(minutes / 1440), hours: Math.floor(minutes / 60) % 24, minutes: minutes % 60 }
}

export function calendarStamp(ms: number) {
  return new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z')
}

export function calendarLink(show: ScheduleItem, provider: 'google' | 'outlook' = 'google') {
  const window = showWindow(show.date)
  if (!window) return ''
  const { start, end } = window
  const text = `Spring Office Hours: ${show.title}`
  const details = [show.abstract, show.youtube || 'https://springofficehours.io/live'].filter(Boolean).join('\n\n')
  if (provider === 'outlook') {
    const params = new URLSearchParams({
      subject: text, body: details, startdt: new Date(start).toISOString(), enddt: new Date(end).toISOString(),
    })
    return `https://outlook.live.com/calendar/0/deeplink/compose?${params}`
  }
  const query = new URLSearchParams({
    action: 'TEMPLATE', text, details, dates: `${calendarStamp(start)}/${calendarStamp(end)}`,
  })
  return `https://calendar.google.com/calendar/render?${query}`
}

export function youtubeId(url: string) {
  return url.match(/(?:youtube\.com\/(?:watch\?v=|live\/|embed\/)|youtu\.be\/)([\w-]{11})(?:[?&#/]|$)/)?.[1]
}

// /live gets one past broadcast in addition to the regular schedule. Keep the
// previous video available after midnight without putting it back on the calendar.
export function livePageState<T extends ScheduleItem>(schedule: T[], now: number) {
  const entries = schedule.map(show => ({ show, phase: showPhase(show, now) }))
  const current = entries.find(item => item.phase === 'live')
    ?? entries.findLast(item => item.phase === 'replay' && item.show.youtube)
  const upcoming = entries.filter(item => item.phase === 'upcoming')
  const previous = entries.findLast(item => item.phase === 'past' && item.show.youtube)?.show
  return {
    phase: current?.phase ?? (upcoming.length ? 'upcoming' : 'between'),
    show: current?.show ?? upcoming[0]?.show ?? previous,
    next: upcoming[current ? 0 : 1]?.show,
    previous,
  }
}

export function liveCountdown(date: string, now: number) {
  const start = showWindow(date)?.start
  if (!start || now >= start) return
  const seconds = Math.ceil((start - now) / 1000)
  return {
    days: Math.floor(seconds / 86400),
    hours: Math.floor(seconds / 3600) % 24,
    minutes: Math.floor(seconds / 60) % 60,
    seconds: seconds % 60,
  }
}

export function liveChatUrl(videoId: string, hostname: string) {
  const params = new URLSearchParams({ v: videoId, embed_domain: hostname })
  return 'https://www.youtube.com/live_chat?' + params
}

export function matchesBroadcast(code: string, video: string, ep: { season: number; number: number; youtubeUrl?: string | null }) {
  const parts = code.match(/^S(\d+)E(\d+)$/i)
  if (parts) return Number(parts[1]) === ep.season && Number(parts[2]) === ep.number
  return !!video && youtubeId(ep.youtubeUrl || '') === video
}
