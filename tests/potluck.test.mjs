import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { parse } from 'yaml'
import { featuredPotluck, featuredShow } from '../utils/show.ts'

const shows = parse(readFileSync(new URL('../content/schedule.yaml', import.meta.url), 'utf8'))
const start = Date.parse('2027-01-11T13:00:00-05:00')

test('the premiere and the next Community Potluck can appear together', () => {
  const before = Date.parse('2026-12-29T16:00:00Z')
  assert.equal(featuredShow(shows, before).show.episode, 'S6E01')
  assert.equal(featuredPotluck(shows, before).show.episode, 'S6E02')
  assert.equal(featuredPotluck(shows, start - 1).phase, 'upcoming')
})

test('Potluck switches from live to replay and clears the date at midnight Eastern', () => {
  const potluck = shows.find(show => show.episode === 'S6E02')
  const phase = now => featuredPotluck([potluck], now)?.phase
  assert.equal(phase(start), 'live')
  assert.equal(phase(start + 3600000), 'replay')
  assert.equal(phase(Date.parse('2027-01-12T05:00:00Z')), undefined)
})

test('new dates replace past shows and unrelated or undated shows cannot go live', () => {
  const past = { title: 'POTLUCK', date: '2026-10-10', youtube: '' }
  const other = { title: 'Spring Boot', date: '2027-01-11T13:00:00-05:00' }
  const next = { title: 'Community potluck', date: '2027-02-01', youtube: '' }
  assert.equal(featuredPotluck([past, other], start), undefined)
  assert.equal(featuredPotluck([past, other, next], start).show, next)
  assert.equal(featuredPotluck([{ ...next, date: '' }], start).phase, 'upcoming')
  assert.equal(featuredPotluck([], start), undefined)
})
