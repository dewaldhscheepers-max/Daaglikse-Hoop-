/* ── "VOLG JESUS is nou onder Leesplanne." ──
 *
 * 'n Kort, stil reël op die e-boekblad vir die eerste 14 dae ná die
 * vrystelling (Dewald se opdrag, 31 Desember 2026). Geen opspringer, geen
 * kaart, niks wat op die foon geskryf word nie: ná die 14 dae verdwyn dit
 * vanself, op elke foon op dieselfde dag.
 *
 * VRYSTELLING is die SA-datum waarop die 52 dae lewendig gaan. Dit word op
 * die dag van publikasie gestel — sien CLAUDE.md, "VOLG JESUS · 52 dae".
 *
 * Suiwer: die klok kom van buite. */
export const VRYSTELLING = '2027-01-01'
export const SKUIF_DAE = 14

/* Die SA-datum (UTC+2, geen somertyd) as 'YYYY-MM-DD'. */
export function saDatum(ms) {
  return new Date(Number(ms) + 2 * 3600e3).toISOString().slice(0, 10)
}

export function wysSkuifNota(nouMs, vry = VRYSTELLING, dae = SKUIF_DAE) {
  if (!Number.isFinite(Number(nouMs)) || !/^\d{4}-\d{2}-\d{2}$/.test(String(vry))) return false
  const vandag = saDatum(nouMs)
  const einde = new Date(Date.parse(vry + 'T00:00:00Z') + dae * 864e5).toISOString().slice(0, 10)
  /* Ook VOOR die datum (die toetstak, of 'n vroeë ontplooiing): die kaart is
     dan reeds weg van hierdie blad, en die reël wys waarheen. */
  return vandag < einde
}
