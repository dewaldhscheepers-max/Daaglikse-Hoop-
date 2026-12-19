/* ── Hoeveel boodskappe elke reeks op Luister het ──
 *
 *   GET /api/reeks-tellings  →  { tellings: { "<reeks-sleutel>": 12, ... },
 *                                 orde: { "<reeks-sleutel>": [id, …] } }
 *
 * Geen geheim; net heelgetalle per reeksnaam, wat in elk geval op Luister
 * staan. Luister wys die nuutste 20 boodskappe en "📚 Sien al n boodskappe in
 * hierdie reeks" NET as die reeks meer het as wat op die skerm is — sonder
 * hierdie getal sou die knoppie by elke reeks staan en by die meeste niks doen
 * nie (Dewald: *"dis dom nou as jy sien die hele reeks klik en daars niks meer
 * nie"*).
 *
 * Een lees vir die hele wêreld: die rand kas dit tien minute, dieselfde vorm as
 * `reels-lys.mjs`. Om 06:30 maak duisende fone oop; hulle tref die kas. 'n Nuwe
 * nota maak 'n telling hoogstens tien minute te laag — en te laag beteken net
 * dat die knoppie 'n bietjie later verskyn, nooit dat hy lieg nie.
 *
 * Die tel self is `telReekse` (src/data/reekse.js) — dieselfde sleutel as die
 * groepering, dus tel "RUSTELOSE GEDAGTES" en "Rustelose gedagtes" saam. */
import { lysDokke } from './_sorgFirestore.mjs'
import { telReekse, deelOrde } from '../src/data/reekse.js'

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    return res.status(405).json({ fout: 'Net GET' })
  }
  try {
    const notas = await lysDokke('notes', { grootte: 300, maks: 5000 })
    res.setHeader('Cache-Control', 'public, s-maxage=600, stale-while-revalidate=1800')
    /* `orde`: elke reeks se nota-id's, oudste eerste — die "DEEL 6" op Luister
       (19 Des 2026). Net id's; die titels en alles anders staan reeds op die
       skerm. */
    return res.status(200).json({ tellings: telReekse(notas), orde: deelOrde(notas) })
  } catch (e) {
    console.warn('[reeks-tellings] kon nie lees nie:', e.message)
    res.setHeader('Cache-Control', 'no-store')
    return res.status(503).json({ fout: 'Kon nie die reekse tel nie' })
  }
}
