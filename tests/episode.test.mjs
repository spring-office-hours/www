import test from 'node:test'
import assert from 'node:assert/strict'
import { episodeNotes, related } from '../server/lib/episode.ts'
import { episodeCode } from '../server/lib/library.ts'

test('preserves show note context and keeps local episode links in the player session', () => {
  const info = episodeNotes(`<div>Boot &amp; Java<br><strong>Show Notes:</strong></div>
    <ul><li><a href="https://springofficehours.io/episodes/test">Episode</a> and <a href="https://spring.io">Spring</a> (code ABC)</li>
    <li><a href="javascript:alert(1)">unsafe</a><script>bad()</script></li></ul>`, 100)
  assert.equal(info.intro[0][0].text, 'Boot & Java')
  assert.equal(info.notes[0][0].href, '/episodes/test')
  assert.equal(info.notes[0][2].href, 'https://spring.io/')
  assert.equal(info.notes[0][3].text, ' (code ABC)')
  assert.equal(info.notes[1][0].href, undefined)
  assert.equal(info.notes[1].length, 1)
  assert.deepEqual(info.chapters, [])
})

test('chapter links require explicit timestamps within the episode', () => {
  const info = episodeNotes('Chapters:<br>0:00 Start<br>[09:31] Boot<br>1:01:02 - Questions<br>80:00 After', 3750)
  assert.deepEqual(info.chapters, [
    { title: 'Start', seconds: 0 }, { title: 'Boot', seconds: 571 }, { title: 'Questions', seconds: 3662 },
  ])
  assert.equal(info.notes[0][0].text, '80:00 After')
})

test('related shows favor guest, then collection, then season and exclude self', () => {
  const feed = [5, 5, 5, 4, 3].map((season, i) => ({ id: String(i), attributes: { season, number: i + 1 } }))
  assert.deepEqual(related(feed, feed[0], ['S3E05'], ['S4E04'], episodeCode).map(ep => ep.id), ['4', '3', '1'])
})

test('keeps long linked introductions together and repairs feed encoding', () => {
  const line = 'SÃ©bastien explains whatâ€™s new. '.repeat(6)
  const info = episodeNotes('<div>' + line + '<a href="https://spring.io">Resources</a></div>', 60)
  assert.equal(info.intro[0][0].text, 'Sébastien explains what’s new. '.repeat(6))
  assert.equal(info.intro[0][1].href, 'https://spring.io/')
})
