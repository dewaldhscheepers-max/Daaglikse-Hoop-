/* ── Pas die hele blok? (Hoop Radio, 29 Desember 2026) ──
 *
 * Dewald se verwysingskode (`guard.mjs` in die privaat opdrag), woord vir woord
 * oorgeneem: suiwer besluitfunksies, alle tye heel millisekondes. `inspectBlock`
 * vra of AL die dele van 'n blok (klank, intro, boodskap, jingle — of klank en
 * 'n episode) vóór `stop` klaarmaak, en eis dat elke deel se duur GEMEET is
 * (`verified`). `admitGuest` is die volle hek vir 'n eksterne program.
 * Die toetse staan in radioBlok.toets.mjs. */
const ms = n => Number.isSafeInteger(n) && n >= 0
const fail = why => ({ ok: false, why })

export function inspectBlock({ now, stop, parts, limitMs = Number.MAX_SAFE_INTEGER }) {
  if (!ms(now) || !ms(stop) || !ms(limitMs) || now >= stop) return fail('boundary')
  if (!Array.isArray(parts) || !parts.length) return fail('empty')
  let duration = 0
  for (const part of parts) {
    if (part?.verified !== true || !ms(part.durationMs) || !part.durationMs) return fail('media')
    duration += part.durationMs
    if (!ms(duration) || duration > limitMs) return fail('length')
  }
  if (duration > stop - now) return fail('overrun')
  return { ok: true, durationMs: duration, end: now + duration }
}

export function admitGuest(x) {
  if (x.enabled !== true || x.cleared !== true || x.suitable !== true)
    return fail('not-cleared')
  if (x.boundaryReady !== true || x.originalQueueClear !== true ||
      (x.afterDailyDecision && x.dailyResolved !== true)) return fail('wait')
  if (![x.now, x.due, x.latest, x.nextProtected, x.night, x.midnight, x.limitMs].every(ms))
    return fail('missing-time')
  if (x.now < x.due) return fail('wait')
  if (x.now > x.latest) return fail('late')
  const stop = Math.min(x.nextProtected, x.night, x.midnight)
  const fit = inspectBlock({ now: x.now, stop, parts: x.parts, limitMs: x.limitMs })
  if (!fit.ok) return fit
  // null = uitdruklik bevestigde toestemming sonder einddatum. Ontbrekend = onbekend.
  if (x.validUntil !== null && (!ms(x.validUntil) || fit.end > x.validUntil))
    return fail('rights-window')
  return fit
}
