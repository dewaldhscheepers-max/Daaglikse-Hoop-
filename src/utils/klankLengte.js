/* Hoe lank 'n klanklêer is, in sekondes, gelees uit sy metadata VOOR die
   oplaai — 0 as die blaaier dit nie kan sê nie (bv. 'n opname uit
   MediaRecorder, waar Chrome `Infinity` gee). Hoop Radio se rooster hang aan
   hierdie getalle: almal hoor dieselfde item op dieselfde sekonde net as elke
   lengte bekend is. */
export function lengteVan(lêer) {
  return new Promise(klaar => {
    try {
      const url = URL.createObjectURL(lêer)
      const a = new Audio()
      let klaarGemaak = false
      const los = d => {
        if (klaarGemaak) return
        klaarGemaak = true
        try { URL.revokeObjectURL(url) } catch {}
        klaar(Number.isFinite(d) && d > 0 ? d : 0)
      }
      a.preload = 'metadata'
      a.onloadedmetadata = () => los(a.duration)
      a.onerror = () => los(0)
      setTimeout(() => los(0), 8000)
      a.src = url
    } catch { klaar(0) }
  })
}
