/* Laai VOLG JESUS se staat (migreer/versoen) en tel wat uit die ou program
   gekom het — een keer per dag per toestel. Die kaart op Leesplanne en die
   leesblad roep albei dit; dit is herhaalveilig. */
import { laai } from './volgJesus52Berging.js'
import { telMigrasie } from './volgJesusTel.js'

export function laaiStaat() {
  const s = laai()
  if (s.gestoor && s.nuutUitOu && s.nuutUitOu.length) telMigrasie(s.nuutUitOu)
  return s
}
