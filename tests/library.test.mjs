import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { episodeCode, parseLibrary, publishedEntries } from '../server/lib/library.ts'

const content = name => readFileSync(new URL(`../content/${name}.yaml`, import.meta.url), 'utf8')
const { collections, guests } = parseLibrary(content('collections'), content('guests'))

test('published collections use unique episode codes and a deliberate listening order', () => {
  const intro = collections.find(c => c.slug === 'start-here')
  assert.equal(intro.episodes[0], episodeCode({ season: 5, number: 3 }))
  const available = new Set(['S3E03', 'S5E03'])
  assert.deepEqual(publishedEntries([intro], available)[0].episodes, ['S5E03', 'S3E03'])
  assert.deepEqual(publishedEntries([intro], new Set()), [])
})

test('guest credits include returning guests, co-guests and videos outside the feed', () => {
  assert.deepEqual(guests.filter(g => g.episodes.includes('S5E29')).map(g => g.name).sort(), ['Corby Page', 'Josh Long'])
  for (const slug of ['phil-webb', 'billy-korando', 'daniel-garnier-moiroux']) {
    assert.ok(guests.find(g => g.slug === slug).episodes.length > 1)
  }
  assert.ok(guests.find(g => g.slug === 'daniel-garnier-moiroux').videos.some(v => v.id === 'ddQHOzS72pY'))
})

test('rejects invalid references, duplicate slugs and unsafe profile links', () => {
  const item = { slug: 'test', title: 'Test', description: 'Test', episodes: ['S1E01'] }
  assert.throws(() => parseLibrary(JSON.stringify([item, item]), '[]'), /Duplicate collection slug/)
  for (const episodes of [['S1E1'], ['S1E01', 'S1E01'], []]) {
    assert.throws(() => parseLibrary(JSON.stringify([{ ...item, episodes }]), '[]'))
  }
  assert.throws(() => parseLibrary('[]', JSON.stringify([{ ...guests[0], link: 'javascript:alert(1)' }])))
})
