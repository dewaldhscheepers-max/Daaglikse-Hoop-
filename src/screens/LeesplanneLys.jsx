import { useState, useEffect } from 'react'
import { db } from '../firebase'
import { doc, setDoc, increment } from 'firebase/firestore'
import { sharePlan } from '../shareUtil'
import { BOEK_PLANNE, asKaart } from '../data/boekPlanne'
import VolgJesus52Kaart from '../components/VolgJesus52Kaart'
import Bybel365Kaart from '../components/Bybel365Kaart'
import { sinskas } from '../data/inkleurBoeke'
import './LeesplanneLys.css'

/* ── Ikone: dun lyn-ikone in plaas van emoji's ── */
const ICONS = {
  leaf: (
    <><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></>
  ),
  dove: (
    <><path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"/><path d="M16 8 2 22"/><path d="M17.5 15H9"/></>
  ),
  book: (
    <><path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H10a2 2 0 0 1 2 2v15a1.5 1.5 0 0 0-1.5-1.5H4.5A2.5 2.5 0 0 1 2 16Z"/><path d="M22 5.5A2.5 2.5 0 0 0 19.5 3H14a2 2 0 0 0-2 2v15a1.5 1.5 0 0 1 1.5-1.5h6A2.5 2.5 0 0 0 22 16Z"/></>
  ),
  mind: (
    <><path d="M12 4.5a3.5 3.5 0 0 0-3.4 2.7A3 3 0 0 0 6 13a3 3 0 0 0 1.5 5.2A3 3 0 0 0 12 20a3 3 0 0 0 4.5-1.8A3 3 0 0 0 18 13a3 3 0 0 0-2.6-5.8A3.5 3.5 0 0 0 12 4.5Z"/><path d="M12 4.5V20"/></>
  ),
  sunrise: (
    <><path d="M12 3v2M5.6 5.6l1.4 1.4M3 12h2M19 12h2M17 7l1.4-1.4"/><path d="M8 17a4 4 0 1 1 8 0"/><path d="M3 21h18"/></>
  ),
  heart: (
    <path d="M19 14c1.5-1.5 2-3.4 2-5a5 5 0 0 0-9-3 5 5 0 0 0-9 3c0 1.6.5 3.5 2 5l7 7Z"/>
  ),
  shield: (
    <><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="M9 12l2 2 4-4"/></>
  ),
  bulb: (
    <><path d="M9 18h6"/><path d="M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.4.3.5.7.5 1.1v1h6v-1c0-.4.1-.8.5-1.1A6 6 0 0 0 12 3Z"/></>
  ),
  anchor: (
    <><circle cx="12" cy="5" r="2.5"/><path d="M12 7.5V21"/><path d="M5 13a7 7 0 0 0 14 0"/><path d="M3 13h4M17 13h4"/></>
  ),
  boundary: (
    <><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="M12 8v5"/><path d="M12 16h.01"/></>
  ),
  hands: (
    <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5Z"/>
  ),
}

/* Die volgorde van hierdie lys IS die volgorde op die skerm. Wat nuut is,
   staan bo — dieselfde reel as die e-boeke. */
const PLANS = [
  {
    /* ── Die enigste plan wat die APP se Bybel oopmaak ──
     *
     * Elke ander plan hier wys sy teks inlyn uit 'n JSON. Hierdie een stuur
     * mense na die Bybel self, en dit is met opset: 'n plan om die HELE Bybel
     * te lees mag nie sy eie kopie van die teks dra nie.
     *
     * `total` is 365 en `completedKey` bestaan nie — die vordering word per
     * HOOFSTUK gehou (`b365_gelees`), nie per dag nie, sodat iemand wat twee
     * van die drie gelees het, nie môre van voor af begin nie. Sien
     * src/data/bybel365.js. */
    id:           'bybel-365',
    countKey:     'rp_counted_b365',
    bookId:       'bybel-365',
    event:        'open-bybel-365',
    icon:         'book',
    tint:         '#EEF2EA',
    stroke:       '#5F7355',
    title:        'DIE HELE BYBEL IN 365 DAE',
    desc:         "Al 66 boeke in een jaar. Elke dag drie kort stukke — die verhaal, die wysheid en profete, en Jesus — in die app se eie Bybel. Dit onthou waar jy is.",
    meta:         '365 dae · gratis',
    standKey:     'b365_stand',
    total:        365,
    /* Eers die DAGBLAD, nie reguit die teks nie (Dewald, 31 Desember 2026). */
    detail:       { doen: 'dag' },
  },
  /* Die e-boeke as leesplanne (25 Desember 2026). Hulle deel een skerm,
     BoekLeesplan.jsx; sien src/data/boekPlanne.js. Nuut, dus bo. */
  ...BOEK_PLANNE.map(asKaart),
  {
    id:           'grense',
    countKey:     'rp_counted_grense',
    bookId:       'grense',
    event:        'open-grense',
    icon:         'boundary',
    tint:         '#EEF0EC',
    stroke:       '#5F7355',
    title:        'GRENSE',
    desc:         "Vyf dae om te beskerm wat God aan jou toevertrou het — jou hart, jou vrede, jou kapasiteit, jou roeping en jou gesin. Bybelse grense gaan nie oor beheer nie; dit gaan oor beskerming.",
    meta:         '5 dae · gratis',
    completedKey: 'grense_completed',
    lastDayKey:   'grense_lastDay',
    total:        5,
  },
  {
    id:           'wat-is-myne',
    countKey:     'rp_counted_wimotd',
    bookId:       'wat-is-myne',
    event:        'open-wat-is-myne',
    icon:         'hands',
    tint:         '#F3EFE6',
    stroke:       '#8A6D3B',
    title:        'WAT IS MYNE OM TE DRA?',
    desc:         "’n Kort Bybelse gids vir wanneer jy te veel probeer dra, beheer of regmaak. Dit help jou onderskei tussen wat jou verantwoordelikheid is, wat aan ander behoort, en wat jy weer in God se hande moet plaas.",
    meta:         '5 dae · gratis',
    completedKey: 'wimotd_completed',
    lastDayKey:   'wimotd_lastDay',
    total:        5,
  },
  {
    id:           'angs-detox',
    countKey:     'rp_counted_angsd',
    bookId:       'angs-detox',
    event:        'open-angs-detox',
    icon:         'leaf',
    tint:         '#E8F1EA',
    stroke:       '#4A7C5E',
    title:        'Angs Detox',
    desc:         "Leer om angstige gedagtes te herken, te toets en te vervang — 7 dae wat jou vryheid gee om anders te dink.",
    meta:         '7 dae · gratis',
    completedKey: 'angsd_completed',
    lastDayKey:   'angsd_lastDay',
    total:        7,
  },
  {
    id:           'wanneer-angs-toeslaan',
    countKey:     'rp_counted_wat',
    bookId:       'wanneer-angs-toeslaan',
    event:        'open-wanneer-angs-toeslaan',
    icon:         'dove',
    tint:         '#EAEFF7',
    stroke:       '#4E6A96',
    title:        'Wanneer Angs Toeslaan',
    desc:         "Vyf dae deur Filippense 4 — leer om jou te verbly, te bid en vrede te ontvang selfs wanneer die lewe swaar is.",
    meta:         '5 dae · gratis',
    completedKey: 'wat_completed',
    lastDayKey:   'wat_lastDay',
    total:        5,
  },
  {
    id:           'bybel-maklik-gemaak',
    countKey:     'rp_counted_bmg',
    bookId:       'bybel-maklik-gemaak',
    event:        'open-bybel-maklik-gemaak',
    icon:         'book',
    tint:         '#F3EFE6',
    stroke:       '#8A6E42',
    title:        'Die Bybel Maklik Gemaak',
    desc:         "Stap deur al 66 boeke van die Bybel in 67 dae — met verduidelikings en 'n selftoets elke dag.",
    meta:         '67 dae · gratis',
    completedKey: 'bmg_completed',
    lastDayKey:   'bmg_lastDay',
    total:        67,
  },
  {
    id:           'rustelose-gedagtes',
    countKey:     'rp_counted_rg',
    bookId:       'rustelose-gedagtes-leesplan',
    event:        'open-rustelose-gedagtes',
    icon:         'mind',
    tint:         '#EDE8F8',
    stroke:       '#6B5C9E',
    title:        'Rustelose Gedagtes',
    desc:         "21 dae, 11 sleutels — leer om gedagtes te vang voordat hulle jou vang.",
    meta:         '21 dae · gratis',
    completedKey: 'rg_completed',
    lastDayKey:   'rg_lastDay',
    total:        21,
  },
  {
    id:           'dinge-verander',
    countKey:     'rp_counted_dvk',
    bookId:       'dinge-verander',
    event:        'open-dinge-verander',
    icon:         'sunrise',
    tint:         '#F8F1E4',
    stroke:       '#A67C3D',
    title:        'Dinge Wat Jou Lewe Kan Verander',
    desc:         'Dag-vir-dag waarhede wat jou help om anders te dink, bid en leef.',
    meta:         '24 dae · gratis',
    completedKey: 'dvk_completed',
    lastDayKey:   'dvk_lastDay',
    total:        24,
  },
  {
    id:           'seer-na-vryheid',
    countKey:     'rp_counted_snv',
    bookId:       'seer-na-vryheid',
    event:        'open-seer-na-vryheid',
    icon:         'heart',
    tint:         '#F6EBEF',
    stroke:       '#9E5E76',
    title:        'Wanneer Mense Jou Seermaak',
    desc:         'Wanneer mense jou seermaak — genees jou hart, herwin jou lewe, loop vry.',
    meta:         '14 dae · gratis',
    completedKey: 'snv_completed',
    lastDayKey:   'snv_lastDay',
    total:        14,
  },
  {
    id:           'leuens-duiwel',
    countKey:     'rp_counted_ld',
    bookId:       'leuens-duiwel',
    event:        'open-leuens-duiwel',
    icon:         'shield',
    tint:         '#EEEAF3',
    stroke:       '#6B5C9E',
    title:        '7 Leuens van die Duiwel',
    desc:         'Herken die vyand se stem en kies God se waarheid elke dag.',
    meta:         '7 dae · gratis',
    completedKey: 'ld_completed',
    lastDayKey:   'ld_lastDay',
    total:        7,
  },
  {
    id:           'dink-nuut-leef-nuut',
    countKey:     'rp_counted_dnln',
    bookId:       'dink-nuut-leef-nuut',
    event:        'open-dink-nuut-leef-nuut',
    icon:         'bulb',
    tint:         '#E6F0F0',
    stroke:       '#4A7B7B',
    title:        'Dink Nuut, Leef Nuut',
    desc:         "Vernuw jou gedagtes in 5 dae — leer om toksiese gedagtes te toets, te vang en te vervang met Godse waarheid.",
    meta:         '5 dae · gratis',
    completedKey: 'dnln_completed',
    lastDayKey:   'dnln_lastDay',
    total:        5,
  },
  {
    id:           'as-alles-wegval',
    countKey:     'rp_counted_aaw',
    bookId:       'as-alles-wegval',
    event:        'open-as-alles-wegval',
    icon:         'anchor',
    tint:         '#EDEDEF',
    stroke:       '#6A6478',
    title:        'As Alles Wegval',
    desc:         "Job, die duiwel en die God van herstel — vir wanneer lyding jou lewe binneval.",
    meta:         '7 dae · gratis',
    completedKey: 'aaw_completed',
    lastDayKey:   'aaw_lastDay',
    total:        7,
  },
  {
    id:           'toksies',
    countKey:     'rp_counted_toksies',
    bookId:       'toksies',
    event:        'open-toksies',
    icon:         'boundary',
    tint:         '#EFEEE9',
    stroke:       '#7A7255',
    title:        'Toksies',
    desc:         'Herken verhoudings wat jou leegmaak, stel grense met liefde, en bewaak die vrede wat God jou gegee het.',
    meta:         '13 dae · gratis',
    completedKey: 'toksies_completed',
    lastDayKey:   'toksies_lastDay',
    total:        13,
  },
  {
    id:           'deursoek-breek-stuur',
    countKey:     'rp_counted_dbs',
    bookId:       'deursoek-breek-stuur',
    event:        'open-deursoek-breek-stuur',
    icon:         'hands',
    tint:         '#EDE8F8',
    stroke:       '#6B5C9E',
    title:        'Deursoek my · Breek my · Stuur my',
    desc:         '7 dae van eerlike gebede wat jou lewe verander — van veilige gebede na gevaarlike oorgawe.',
    meta:         '7 dae · gratis',
    completedKey: 'dbs_completed',
    lastDayKey:   'dbs_lastDay',
    total:        7,
  },
]

function readProgress(plan) {
  /* ── Die 365-dae-plan tel ANDERS ──
   *
   * Elke ander plan hou 'n lys VOLTOOIDE DAE. Hierdie een hou gelese
   * HOOFSTUKKE (sien src/data/bybel365.js), en `parseInt` op daardie lys gee
   * NaN — die kaart sou dus vir altyd "Begin die plan" gesê het vir iemand
   * wat op dag 47 is. 'n Kaart wat lieg is erger as een wat swyg.
   *
   * Die skerm skryf 'n klein opsomming saam met elke verandering; hier lees
   * ons dit. Is dit weg, val ons terug op "nog nie begin nie" — wat waar is
   * vir elke mens wat die plan nog nooit oopgemaak het nie.
   *
   * `klaarDae` is die getal wat die balkie en die "47 / 365" teken. Elke ander
   * plan lei dit uit `completed.length` af; hierdie een kry dit reguit, want
   * daar is geen lys dae om te tel nie. */
  if (plan.standKey) {
    try {
      const s = JSON.parse(localStorage.getItem(plan.standKey) || 'null')
      if (!s || !s.dag) return LEEG
      return {
        completed: [],
        klaarDae:  s.dae || 0,
        lastDay:   s.dag,
        done:      (s.dae || 0) >= plan.total,
      }
    } catch {
      return LEEG
    }
  }
  try {
    const completed = JSON.parse(localStorage.getItem(plan.completedKey) || '[]')
    const lastDay   = parseInt(localStorage.getItem(plan.lastDayKey) || '0') || null
    return { completed, klaarDae: completed.length, lastDay, done: completed.length >= plan.total }
  } catch {
    return LEEG
  }
}

const LEEG = { completed: [], klaarDae: 0, lastDay: null, done: false }

function leesAlles() {
  const p = {}
  PLANS.forEach(plan => { p[plan.id] = readProgress(plan) })
  return p
}

/* ── Wat die knoppie sê ──
 * Een helder sin per toestand, en die dag se plek in die hele plan: 'n mens
 * van 70 moet nie hoef te raai wat gebeur as sy druk nie. */
function knoppieTeks(plan, p) {
  if (!p.lastDay && p.klaarDae === 0) return 'Begin die plan'
  if (p.done) return 'Lees weer'
  const nextDay = Math.min(plan.total, p.completed.includes(p.lastDay) ? p.lastDay + 1 : (p.lastDay || 1))
  /* Die dag-deel val op 'n smal foon weg (CSS); die balk wys dit dan. */
  return <>Gaan voort<span className="lpl-knop-dag"> · Dag {nextDay} van {plan.total}</span></>
}

/* Titels kom in twee vorms (party in HOOFLETTERS). Op 'n kaart langs mekaar
   lees dit soos 'n fout, dus word net 'n HOOFLETTER-titel in sinskas gewys.
   Die data self word nie aangeraak nie. */
const TITEL_SELF = { 'BID NOU': 'Bid Nou' }
function kaartTitel(titel) {
  const t = String(titel || '').trim()
  if (TITEL_SELF[t]) return TITEL_SELF[t]
  const letters = t.replace(/[^A-Za-zÀ-ÿ]/g, '')
  return letters.length > 1 && letters === letters.toUpperCase() ? sinskas(t) : t
}

/* Die kleurvlak se donker kant: die plan se eie lynkleur, na swart gemeng.
   In JS en nie met color-mix() nie — ouer Android-WebViews ken dit nie. */
function donkerder(hex, f = 0.32) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || '')
  if (!m) return '#4A4060'
  const n = parseInt(m[1], 16)
  const k = c => Math.round(c * (1 - f)).toString(16).padStart(2, '0')
  return `#${k(n >> 16)}${k((n >> 8) & 255)}${k(n & 255)}`
}

function PlanVlak({ plan, children }) {
  const lig = plan.stroke || '#6B5C9E'
  return (
    <div
      className="lpl-vlak"
      style={{ backgroundColor: donkerder(lig), backgroundImage: `linear-gradient(135deg, ${lig} 0%, ${donkerder(lig)} 100%)` }}
    >
      {/* Die groot ikoon as 'n watermerk regs; die klein een in 'n ring links. */}
      <svg className="lpl-vlak-merk" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.13)" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {ICONS[plan.icon]}
      </svg>
      <div className="lpl-vlak-ikoon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          {ICONS[plan.icon]}
        </svg>
      </div>
      {children}
    </div>
  )
}

function BookmarkIcon({ filled }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
    </svg>
  )
}

export default function LeesplanneLys({ onClose }) {
  const [saved, setSaved] = useState(() => {
    try { return JSON.parse(localStorage.getItem('likedPlans') || '{}') } catch { return {} }
  })
  const [progress, setProgress] = useState(leesAlles)

  /* Die lys bly AGTER 'n oop plan gemonteer, dus moet hy hoor wanneer 'n
     dag gelees is — anders sê die kaart "Gaan voort — dag 1" vir iemand wat
     pas die hele plan klaargemaak het. `storage` vuur nie in dieselfde
     oortjie nie; BoekLeesplan.jsx waai hierdie sein. */
  useEffect(() => {
    const op = () => setProgress(leesAlles())
    window.addEventListener('leesplan-vordering', op)
    return () => window.removeEventListener('leesplan-vordering', op)
  }, [])

  function handleSave(e, planId) {
    e.stopPropagation()
    const wasSaved = saved[planId]
    const delta = wasSaved ? -1 : 1
    const next  = { ...saved, [planId]: !wasSaved }
    setSaved(next)
    try { localStorage.setItem('likedPlans', JSON.stringify(next)) } catch {}
    setDoc(doc(db, 'readingPlanLikes', planId), { count: increment(delta) }, { merge: true }).catch(() => {})
  }

  function handleShare(e, plan) {
    e.stopPropagation()
    sharePlan(plan.title, `${plan.title} — ${plan.meta}\n\nLees dit gratis op Daaglikse Hoop:`)
  }

  function openPlan(plan) {
    // Tel die oopmaak by die e-boek-teller. Dieselfde sleutel as die plan se eie
    // skerm gebruik, sodat dit nooit dubbel tel nie.
    if (!localStorage.getItem(plan.countKey)) {
      localStorage.setItem(plan.countKey, '1')
      fetch('/api/kinder-boek-read', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookId: plan.bookId }),
      }).catch(() => {})
    }
    window.dispatchEvent(new CustomEvent(plan.event, plan.planId ? { detail: plan.planId } : plan.detail ? { detail: plan.detail } : undefined))
  }

  return (
    <div className="lpl-overlay">
      <div className="lpl-screen">
        <div className="lpl-header">
          <button className="lpl-back" onClick={onClose}>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6"/>
            </svg>
            Terug
          </button>
          <h1 className="lpl-heading">Leesplanne</h1>
          <p className="lpl-sub">Bybelse leesplanne wat jy dag vir dag kan volg. Almal gratis.</p>
        </div>

        <div className="lpl-body">
          {/* VOLG JESUS staan BO die leesplanne (Dewald, 31 Desember 2026) —
              een kaart, sonder om die ander se volgorde te verander. */}
          <div className="lpl-vj">
            <VolgJesus52Kaart />
          </div>

          {/* Die Bybel in 365 dae met sy EIE prent-kaart, direk onder VOLG
              JESUS (Dewald, 31 Desember 2026: "Die kaart van lees die bybel in
              365 dae kan ook onder die leesplanne wees. Die kaart in die
              leesplanne lyk lelik."). Die gewone lys-kaart vir dieselfde plan
              val dus hier weg; die inskrywing in PLANS bly vir die vordering. */}
          <div className="lpl-vj">
            <Bybel365Kaart />
          </div>

          {(() => {
            const lys = PLANS.filter(plan => plan.id !== 'bybel-365')
            /* Wat sy BESIG is om te lees, staan bo; die res bly in hulle
               eie volgorde. Iemand wat niks begin het nie, sien die lys
               presies soos altyd. */
            const besig = lys.filter(plan => { const p = progress[plan.id]; return p.klaarDae > 0 && !p.done })
            const res = lys.filter(plan => !besig.includes(plan))
            const kaart = plan => {
              const p = progress[plan.id]
              const pct = Math.min(100, (p.klaarDae / plan.total) * 100)
              const inProgress = p.klaarDae > 0 && !p.done
              const lig = plan.stroke || '#6B5C9E'
              return (
                <div key={plan.id} className="lpl-card" data-plan={plan.id} onClick={() => openPlan(plan)}>
                  {/* Die NAAM staan op die kleurvlak (Dewald, 1 Januarie 2027:
                      "Die naam ... kan staan waar besig staan"); geen
                      BESIG-etiket nie — die balk sê dit reeds. Stoor en deel
                      staan stil langs die knoppie. */}
                  <PlanVlak plan={plan}>
                    <div className="lpl-vlak-teks">
                      <h2 className="lpl-card-title">{kaartTitel(plan.title)}</h2>
                      <span className="lpl-dae">
                        {p.done ? '✓ Voltooi' : plan.meta.replace(' · gratis', '')}
                      </span>
                    </div>
                  </PlanVlak>

                  <div className="lpl-card-info">
                    <p className="lpl-card-desc">{plan.desc}</p>

                    {inProgress && (
                      <div className="lpl-prog" aria-label={`${p.klaarDae} van ${plan.total} dae gelees`}>
                        <div className="lpl-prog-track">
                          <div className="lpl-prog-fill" style={{ width: `${pct}%`, background: lig }} />
                        </div>
                        <span className="lpl-prog-pct">{p.klaarDae} / {plan.total}</span>
                      </div>
                    )}

                    <div className="lpl-onder">
                      <button
                        className={`lpl-knop${p.done ? ' klaar' : ''}`}
                        style={p.done ? { color: lig, borderColor: lig } : { background: lig }}
                        onClick={e => { e.stopPropagation(); openPlan(plan) }}
                      >
                        <span>{knoppieTeks(plan, p)}</span>
                        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <polyline points="9 18 15 12 9 6"/>
                        </svg>
                      </button>
                      <button
                        className={`lpl-icon-btn${saved[plan.id] ? ' saved' : ''}`}
                        onClick={e => handleSave(e, plan.id)}
                        aria-label={saved[plan.id] ? 'Verwyder stoor' : 'Stoor'}
                      >
                        <BookmarkIcon filled={!!saved[plan.id]} />
                      </button>
                      <button
                        className="lpl-icon-btn"
                        onClick={e => handleShare(e, plan)}
                        aria-label="Deel"
                      >
                        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/>
                          <polyline points="16 6 12 2 8 6"/>
                          <line x1="12" y1="2" x2="12" y2="15"/>
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              )
            }
            return (
              <>
                {besig.length > 0 && <h2 className="lpl-groep">Jy is besig</h2>}
                {besig.map(kaart)}
                {besig.length > 0 && <h2 className="lpl-groep">Nog leesplanne</h2>}
                {res.map(kaart)}
              </>
            )
          })()}

          <div className="lpl-donation-section">
            <p className="lpl-donation-text">
              Hierdie leesplanne is gratis. As dit jou gehelp het, help ons om meer inhoud te skep.
            </p>
            <button
              className="lpl-donation-btn"
              onClick={() => window.dispatchEvent(new CustomEvent('open-hoop-vennoot'))}
            >
              Maandelikse Hoopdraer
            </button>
            <button
              className="lpl-donation-btn lpl-donation-once"
              onClick={() => window.dispatchEvent(new CustomEvent('open-donation'))}
            >
              Eenmalige bydrae
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
