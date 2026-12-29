import assert from 'node:assert/strict'
import test from 'node:test'
import { calendarLink, featuredShow, showDate, youtubeId } from '../utils/show.ts'

const show = {
  title: 'Goals & Predictions',
  date: '2027-01-04T13:00:00-05:00',
  youtube: 'https://www.youtube.com/watch?v=abcdefghijk',
}
const start = Date.parse(show.date)
const next = { ...show, date: '2027-01-11T13:00:00-05:00' }

test('an unconfirmed date cannot trigger a stream or a calendar event', () => {
  for (const date of ['', '2027-01-04']) {
    const item = { ...show, date }
    assert.equal(featuredShow([item], start).phase, 'upcoming')
    assert.equal(calendarLink(item), '')
  }
  assert.equal(showDate(''), 'Coming soon')
  assert.equal(showDate('2027-01-04'), 'Monday, January 4')
  assert.equal(featuredShow([], start), undefined)
})

test('switches to live at airtime, then replay until midnight Eastern', () => {
  const feature = time => featuredShow([show, next], time)
  assert.equal(feature(start - 1).phase, 'upcoming')
  assert.equal(feature(start).phase, 'live')
  assert.equal(feature(start + 3599999).phase, 'live')
  assert.equal(feature(start + 3600000).phase, 'replay')
  assert.equal(feature(Date.parse('2027-01-05T04:59:59Z')).show, show)
  assert.equal(feature(Date.parse('2027-01-05T05:00:00Z')).show, next)
})

test('skips missing replays and gives a live broadcast priority', () => {
  const later = { ...show, date: '2027-01-04T15:00:00-05:00' }
  const time = Date.parse(later.date)
  assert.equal(featuredShow([show, later], time).show, later)
  assert.equal(featuredShow([{ ...show, youtube: '' }, next], time).show, next)
})

test('calendar includes the stream link, title and one hour in UTC', () => {
  const params = new URL(calendarLink(show)).searchParams
  assert.equal(params.get('dates'), '20270104T180000Z/20270104T190000Z')
  assert.equal(params.get('details'), show.youtube)
  assert.equal(params.get('text'), 'Spring Office Hours: Goals & Predictions')
  assert.equal(showDate('2027-07-05T17:00:00Z'), 'Monday, July 5 · 1:00 PM ET')
})

test('extracts video IDs for watch, live and shortened links', () => {
  for (const url of [show.youtube, 'https://youtube.com/live/abcdefghijk?si=a', 'https://youtu.be/abcdefghijk']) {
    assert.equal(youtubeId(url), 'abcdefghijk')
  }
  assert.equal(youtubeId(''), undefined)
})

test('calendar choices and countdown agree across the summer time change', async () => {
  const { countdown } = await import('../utils/show.ts')
  const summer = { ...show, date: '2027-07-05T13:00:00-04:00' }
  const url = new URL(calendarLink(summer, 'outlook'))
  assert.equal(url.searchParams.get('startdt'), '2027-07-05T17:00:00.000Z')
  assert.deepEqual(countdown(summer.date, Date.parse('2027-07-04T14:57:00Z')), { days: 1, hours: 2, minutes: 3 })
  assert.equal(countdown(show.date, start), undefined)
  assert.equal(countdown('2027-07-05', start), undefined)
})
