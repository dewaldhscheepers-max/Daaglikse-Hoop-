// node src/data/radioBlok.toets.mjs — Dewald se verwysingstoetse (guard.test.mjs), onveranderd in inhoud.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { inspectBlock, admitGuest } from './radioBlok.js'
const min = 60000
const t = (h, m = 0) => (h * 60 + m) * min
const part = durationMs => ({ durationMs, verified: true })
const base = { enabled: true, cleared: true, suitable: true, boundaryReady: true,
  originalQueueClear: true, afterDailyDecision: false, validUntil: null,
  now: t(20, 45), due: t(20, 30), latest: t(20, 45), limitMs: 75 * min, parts: [part(75 * min)],
  nextProtected: t(24), night: t(22), midnight: t(24) }
const check = extra => admitGuest({ ...base, ...extra })
test('22:00 presies', () => assert.equal(check({}).end, t(22)))
test('74 minute plus oorgang pas', () => assert.equal(check({ parts: [part(74 * min), part(min)] }).ok, true))
test('een millisekonde te lank', () => assert.equal(check({ parts: [part(75 * min), part(1)] }).ok, false))
test('wag vir bestaande programme', () => assert.equal(check({ originalQueueClear: false }).why, 'wait'))
test('tema gereserveer', () => assert.equal(check({ nextProtected: t(21) }).why, 'overrun'))
test('regte verval tydens opname', () => assert.equal(check({ validUntil: t(21) }).why, 'rights-window'))
test('onbekende regte', () => assert.equal(check({ validUntil: undefined }).ok, false))
test('slegs RSS-duur', () => assert.equal(check({ parts: [{ durationMs: min }] }).why, 'media'))
test('geen bruikbare klank', () => assert.equal(check({ parts: [] }).ok, false))
test('Sondag ná dagbesluit', () => {
  const sun = { now: t(20, 8), due: t(20), latest: t(20, 30), afterDailyDecision: true }
  assert.equal(check(sun).why, 'wait')
  assert.equal(check({ ...sun, dailyResolved: true }).ok, true)
  assert.equal(check({ ...sun, dailyResolved: true, now: t(20, 31) }).why, 'late')
})
test('middernag hou intro, boodskap en jingle saam', () => {
  const parts = [part(1000), part(3000), part(30000), part(2000)]
  assert.equal(inspectBlock({ now: t(24) - 10000, stop: t(24), parts }).why, 'overrun')
  assert.equal(inspectBlock({ now: t(24) - 36000, stop: t(24), parts }).end, t(24))
})
test('afgeskakel of ongeskik', () => {
  for (const field of ['enabled', 'cleared', 'suitable', 'boundaryReady'])
    assert.equal(check({ [field]: false }).ok, false)
})
