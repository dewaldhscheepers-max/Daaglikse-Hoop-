/* Die Bybelleesplan se berging: rugsteun, stukkende data, en 'n skryf wat
 * eerlik sê of dit geslaag het. Loop: node src/data/jaarplanBerging.toets.mjs */
import { leesRou, toestandUit, skryf, verseker, herstel, v2Beskikbaar } from './jaarplanBerging.js'
import { K, kiesRooster } from './jaarplan.js'

let reg = 0, val = 0
function is(n, kry, wag) {
  if (JSON.stringify(kry) === JSON.stringify(wag)) { reg++; return }
  val++; console.log(`  VAL  ${n}\n    kry: ${JSON.stringify(kry)}\n    wag: ${JSON.stringify(wag)}`)
}
function vals(begin = {}, { gooiLees = false, gooiSkryf = false } = {}) {
  const m = new Map(Object.entries(begin))
  return {
    m,
    getItem(k) { if (gooiLees) throw new Error('lees'); return m.has(k) ? m.get(k) : null },
    setItem(k, v) { if (gooiSkryf) throw new Error('QuotaExceeded'); m.set(k, String(v)) },
    removeItem(k) { m.delete(k) },
  }
}

console.log('── Lees ──')
{
  const b = vals({ [K.gelees]: '["GEN 1","LEV 1"]', [K.letter]: '28' })
  const t = toestandUit(leesRou(b))
  is('V1-merkies gelees', t.v1, ['GEN 1', 'LEV 1'])
  is('letter onthou', t.letter, 28)
  is('nie stukkend nie', t.stukkend, { v1: false, v2: false })
  is('bestaande leser bly V1 ook met V2 in voorskou', kiesRooster(leesRou(b).rou, false, true), 'v1')
}
{
  const t = toestandUit(leesRou(vals({}, { gooiLees: true })))
  is('berging gooi → leesFout', t.leesFout, true)
  is('...en dan is sy NIE nuut nie', kiesRooster(leesRou(vals({}, { gooiLees: true })).rou, true, true), 'v1')
}
{
  const t = toestandUit(leesRou(vals({ [K.gelees]: '{gebreek' })))
  is('stukkende lys herken', t.stukkend.v1, true)
}
is('V2 af sonder voorskou', v2Beskikbaar(leesRou(vals()).rou), false)
is('V2 aan met voorskou', v2Beskikbaar(leesRou(vals({ b365_voorskou: 'v2' })).rou), true)
is('nuwe leser met voorskou → V2', kiesRooster(leesRou(vals({ b365_voorskou: 'v2' })).rou, false, true), 'v2')

console.log('── Rugsteun ──')
{
  const b = vals({ [K.gelees]: '["GEN 1"]', [K.stand]: '{"dag":1}' })
  is('eerste skryf slaag', skryf({ [K.gelees]: ['GEN 1', 'LEV 1'] }, { berging: b, nou: 5 }), true)
  const rs = JSON.parse(b.m.get(K.rugsteun))
  is('rugsteun hou die OU rou string', rs.data[K.gelees], '["GEN 1"]')
  is('...en die opsomming', rs.data[K.stand], '{"dag":1}')
  skryf({ [K.gelees]: ['GEN 1', 'LEV 1', 'MAT 1'] }, { berging: b, nou: 9 })
  is('rugsteun word NOOIT oorskryf nie', JSON.parse(b.m.get(K.rugsteun)).tyd, 5)
  is('nuwe waarde staan', JSON.parse(b.m.get(K.gelees)), ['GEN 1', 'LEV 1', 'MAT 1'])
}
{
  const b = vals()
  is('nuwe leser: geen rugsteun nodig, skryf slaag', skryf({ [K.geleesV2]: ['GEN 1'] }, { berging: b }), true)
  is('...geen leë rugsteun', b.m.has(K.rugsteun), false)
}

console.log('── Mislukte skryf ──')
{
  const b = vals({ [K.gelees]: '["GEN 1"]' }, { gooiSkryf: true })
  is('vol berging → false', skryf({ [K.gelees]: ['GEN 1', 'LEV 1'] }, { berging: b }), false)
  is('...en die ou waarde is ongeskonde', b.m.get(K.gelees), '["GEN 1"]')
}
{
  const b = vals({ [K.gelees]: '{gebreek' })
  const t = toestandUit(leesRou(b))
  is('stukkende lys word NIE oorskryf nie', skryf({ [K.gelees]: ['GEN 1'] }, { berging: b, stukkend: t.stukkend }), false)
  is('...die stukkende waarde staan nog', b.m.get(K.gelees), '{gebreek')
  is('...maar daar is nou \'n rugsteun daarvan', JSON.parse(b.m.get(K.rugsteun)).data[K.gelees], '{gebreek')
}

console.log('── Herstel ──')
{
  const b = vals({ [K.gelees]: '["GEN 1","LEV 1"]' })
  verseker(b, 1)
  b.m.set(K.gelees, 'gemors')
  is('herstel slaag', herstel(b, 2), true)
  is('lys terug uit die rugsteun', JSON.parse(b.m.get(K.gelees)), ['GEN 1', 'LEV 1'])
  is('die gemors self is bewaar', b.m.get(`b365_stukkend_${K.gelees}_2`), 'gemors')
}

console.log(`\n${reg} reg, ${val} vals\n`)
process.exit(val ? 1 : 0)
