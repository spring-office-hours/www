import type { ScheduleItem } from '../utils/schedule'
import { calendarStamp, showWindow } from '../../utils/show'

function escapeText(value: string) {
  return value.replace(/([\\;,])/g, '\\$1').replace(/\r\n?|\n/g, '\\n')
}

// RFC 5545 limits physical lines to 75 octets. Keep multibyte characters intact.
function fold(line: string) {
  let bytes = 0
  let result = ''
  for (const char of line) {
    const size = Buffer.byteLength(char)
    if (bytes + size > 75) {
      result += '\r\n '
      bytes = 1
    }
    bytes += size
    result += char
  }
  return result
}

export function scheduleCalendar(shows: ScheduleItem[], now: number) {
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Spring Office Hours//Schedule//EN',
    'CALSCALE:GREGORIAN', 'X-WR-CALNAME:Spring Office Hours',
  ]
  for (const show of shows) {
    const window = showWindow(show.date)
    if (!window) continue
    const link = show.youtube || 'https://springofficehours.io/live'
    const key = show.episodeCode || show.youtube || show.title
    lines.push(
      'BEGIN:VEVENT',
      `UID:${encodeURIComponent(key)}@springofficehours.io`,
      `DTSTAMP:${calendarStamp(now)}`,
      `DTSTART:${calendarStamp(window.start)}`,
      `DTEND:${calendarStamp(window.end)}`,
      `SUMMARY:${escapeText('Spring Office Hours: ' + show.title)}`,
      `DESCRIPTION:${escapeText([show.abstract, link].filter(Boolean).join('\n\n'))}`,
      `URL:${link.replace(/[\r\n]/g, '')}`,
      'END:VEVENT',
    )
  }
  return [...lines, 'END:VCALENDAR', ''].map(fold).join('\r\n')
}
