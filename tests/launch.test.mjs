import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { createJiti } from 'jiti'
import { parse } from 'yaml'
import { episodeLabel } from '../utils/episodeLabel.ts'
import { topics, topicMatches, yearOf } from '../utils/topics.ts'
import { transcriptPassages } from '../server/lib/transcript.ts'
const { addScheduledVideo } = await createJiti(import.meta.url).import('../server/lib/videos.ts')
const content = file => readFileSync(new URL('../content/' + file, import.meta.url), 'utf8')

test('display codes are consistent without changing calendar or collection keys', () => {
  assert.equal(episodeLabel('S6E1'), 'S06E01')
  assert.equal(episodeLabel({season: 6, number: 1}), 'S06E01')
  assert.equal(episodeLabel('S12E201'), 'S12E201')
  assert.equal(episodeLabel(''), '')
})

test('a missing recording uses the same season and episode only, with the feed taking priority', () => {
  const shows = parse(content('schedule.yaml')).map(item => ({ ...item, episodeCode: item.episode }))
  const item = { attributes: { season: 5, number: 33, video_url: null } }
  assert.equal(addScheduledVideo(item, shows).attributes.video_url, 'https://www.youtube.com/watch?v=7Dqv3E2-ZYI')
  assert.equal(item.attributes.video_url, null)
  item.attributes.season = 4
  assert.equal(addScheduledVideo(item, shows), item)
  item.attributes.season = 5
  item.attributes.video_url = 'https://youtu.be/abcdefghijk'
  assert.equal(addScheduledVideo(item, shows), item)
})

test('caption passages stay on the video timeline and preserve speaker changes', () => {
  assert.deepEqual(transcriptPassages('[0:00] Music\n[1:02:03] One\n[1:02:04] two\n[1:02:06] >> Three'), [
    { seconds: 3723, text: 'One two' }, { seconds: 3726, text: 'Three' },
  ])
  for (const filename of readdirSync(new URL('../content/transcripts/', import.meta.url)).filter(f => f.endsWith('.txt'))) {
    const source = content('transcripts/' + filename)
    assert.ok(source.includes('Video ID: ' + filename.slice(0, -4)))
    assert.ok(transcriptPassages(source).length > 0)
  }
})

test('the review uses Eastern dates and the Java topic excludes JavaScript alone', () => {
  assert.equal(yearOf('2027-01-01T03:30:00Z'), '2026')
  const java = topics.find(t => t.slug === 'java')
  assert.equal(topicMatches({ shortTitle: 'JavaScript', summary: '' }, java), false)
  assert.ok(topicMatches({ shortTitle: 'JDK 27', summary: '' }, java))
})

test('portrait files exist and the hosts’ picks include Josh Long', () => {
  for (const guest of parse(content('guests.yaml'))) {
    if (guest.avatar) assert.ok(existsSync(new URL('../public' + guest.avatar, import.meta.url)), guest.name)
  }
  const picks = parse(content('collections.yaml')).find(c => c.slug === 'host-picks')
  assert.ok(picks.episodes.includes('S5E25'))
})
