import assert from 'node:assert/strict'
import test from 'node:test'
import { createJiti } from 'jiti'

const load = createJiti(import.meta.url)
const { archiveSeasons, seasonFromCode } = await load.import('../utils/seasons.ts')
const { inSection } = await load.import('../utils/navigation.ts')

test('scheduled seasons appear before publication and merge with the archive', () => {
  const shows = ['S06E01', 'S6E02', 'S5E33', ''].map(episodeCode => ({ episodeCode }))
  const feed = [4, 5, 5, 0].map(season => ({ season }))
  assert.deepEqual(archiveSeasons(feed, shows), [6, 5, 4])
  assert.deepEqual(archiveSeasons([...feed, { season: 6 }], shows), [6, 5, 4])
  assert.deepEqual(archiveSeasons([], shows.slice(0, 2)), [6])
})

test('season and episode badges belong under Episodes', () => {
  assert.equal(seasonFromCode('S05'), 5)
  assert.equal(seasonFromCode('S5E25'), 5)
  assert.equal(seasonFromCode('Special'), undefined)
  assert.ok(inSection('/seasons/6', '/episodes'))
  assert.ok(!inSection('/seasons/6', '/schedule'))
})
