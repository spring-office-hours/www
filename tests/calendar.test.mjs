import assert from 'node:assert/strict'
import test from 'node:test'
import { createJiti } from 'jiti'

const { scheduleCalendar } = await createJiti(import.meta.url).import('../server/lib/calendar.ts')
const item = {
  episodeCode: 'S6E01', date: '2027-01-04T13:00:00-05:00', title: 'Goals and Predictions',
  abstract: 'Spring, Java; Q&A\n' + 'Sébastien '.repeat(18),
  youtube: 'https://www.youtube.com/watch?v=0dkumb9zvnc',
}

test('feed exports scheduled shows in UTC and skips untimed announcements', () => {
  const feed = scheduleCalendar([item, { ...item, date: '' }, { ...item, date: '2027-02-05' }], 0)
  assert.equal(feed.match(/BEGIN:VEVENT/g).length, 1)
  assert.ok(feed.includes('DTSTART:20270104T180000Z\r\nDTEND:20270104T190000Z'))
  assert.ok(feed.endsWith('END:VCALENDAR\r\n'))
  assert.ok(feed.includes('URL:' + item.youtube))
  assert.ok(feed.split('\r\n').every(line => Buffer.byteLength(line) <= 75))
  assert.ok(feed.replaceAll('\r\n ', '').includes('Spring\\, Java\\; Q&A\\n' + 'Sébastien '.repeat(18)))
})

test('rescheduled shows keep a stable calendar UID', () => {
  const event = scheduleCalendar([{ ...item, date: '2027-07-05T13:00:00-04:00' }], 0)
  assert.ok(event.includes('UID:S6E01@springofficehours.io'))
  assert.ok(event.includes('DTSTART:20270705T170000Z'))
})
