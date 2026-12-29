import assert from 'node:assert/strict'
import test from 'node:test'
import { livePageState, liveCountdown, liveChatUrl, matchesBroadcast, calendarLink } from '../utils/show.ts'

const prior = { title: 'Previous', date: '2026-12-14T13:00:00-05:00', youtube: 'https://youtu.be/abcdefghijk' }
const premiere = { title: 'Premiere', date: '2027-01-04T13:00:00-05:00', youtube: 'https://www.youtube.com/watch?v=0dkumb9zvnc' }
const potluck = { title: 'Potluck', date: '2027-01-11T13:00:00-05:00', youtube: '' }
const start = Date.parse(premiere.date)
const stateAt = time => livePageState([prior, premiere, potluck], time)

test('two scheduled shows advance automatically while retaining the same-day replay', () => {
  assert.equal(stateAt(start-1000).show, premiere)
  assert.equal(stateAt(start-1000).next, potluck)
  assert.equal(stateAt(start).phase, 'live')
  assert.equal(stateAt(start+3600000).phase, 'replay')
  assert.equal(stateAt(start+3600000).show, premiere)
  assert.equal(stateAt(start+3600000).next, potluck)
  assert.equal(stateAt(Date.parse('2027-01-05T05:00:00Z')).show, potluck)
})

test('between seasons uses the latest available replay and handles an empty schedule', () => {
  const state = stateAt(Date.parse('2027-01-12T05:00:00Z'))
  assert.equal(state.phase, 'between')
  assert.equal(state.show, premiere)
  assert.equal(state.next, undefined)
  assert.equal(livePageState([], start).show, undefined)
})

test('countdown stops exactly at airtime and waits for a confirmed time', () => {
  assert.deepEqual(liveCountdown(premiere.date, start - 90061000), {days: 1, hours: 1, minutes: 1, seconds: 1})
  assert.equal(liveCountdown(premiere.date, start - 1).seconds, 1)
  assert.equal(liveCountdown(premiere.date, start), undefined)
  assert.equal(liveCountdown('2027-01-04', start), undefined)
  assert.equal(liveCountdown('', start), undefined)
})

test('chat uses the current embed domain and calendar links work before a video is scheduled', () => {
  const url = new URL(liveChatUrl('0dkumb9zvnc', 'springofficehours.io'))
  assert.equal(url.searchParams.get('embed_domain'), 'springofficehours.io')
  assert.equal(url.searchParams.get('v'), '0dkumb9zvnc')
  assert.match(new URL(calendarLink(potluck)).searchParams.get('details'), /springofficehours.io\/live/)
})

test('only attach podcast resources for a matching episode or video', () => {
  const ep = { season: 6, number: 1, youtubeUrl: premiere.youtube }
  assert.ok(matchesBroadcast('S06E01', '', ep))
  assert.ok(matchesBroadcast('S6E01', '', ep))
  assert.ok(matchesBroadcast('', '0dkumb9zvnc', ep))
  assert.equal(matchesBroadcast('S6E02', '', ep), false)
  assert.equal(matchesBroadcast('', '', ep), false)
})
