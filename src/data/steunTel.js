import { isSteunGebeurtenis, isBron } from './steunMeet'

/* Stuur een gebeurtenis na /api/steun-tel. Vuur-en-vergeet: 'n telling wat
   misluk, mag nooit iets vir die mens breek nie. */
export function telSteun(wat) {
  if (!isSteunGebeurtenis(wat)) return
  try {
    fetch('/api/steun-tel', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ doen: 'tel', wat }),
      keepalive: true,
    }).catch(() => {})
  } catch {}
}

/* Die bron van 'n bydraeknoppie onthou tot PayFast terugstuur. */
export function onthouBron(bron) {
  if (!isBron(bron)) return
  try { sessionStorage.setItem('steun_bron', bron) } catch {}
}

/* By 'n suksesvolle terugkeer: tel die betaling by sy bron, EEN keer. */
export function telBetaling() {
  try {
    const bron = sessionStorage.getItem('steun_bron')
    sessionStorage.removeItem('steun_bron')
    if (isBron(bron)) telSteun(`betaal_${bron}`)
  } catch {}
}
