// Räumt nach dem Bau eine Ebene auf.
//
// Vite rechnet den Ausgabepfad von der Wurzel aus, und die Wurzel ist
// hier das Projektverzeichnis. Dadurch landet die Seite in
// vorschau-fertig/vorschau/index.html statt direkt in vorschau-fertig/.
//
// Verschoben wird nur die HTML-Datei. Die Adressen darin zeigen bereits
// auf /vorschau-fertig/assets/… - sie stimmen also auch eine Ebene höher.

import fs from 'node:fs'
import pfad from 'node:path'
import {fileURLToPath} from 'node:url'

const ZIEL = fileURLToPath(new URL('../vorschau-fertig', import.meta.url))

const tief = pfad.join(ZIEL, 'vorschau', 'index.html')
const oben = pfad.join(ZIEL, 'index.html')

if (fs.existsSync(tief)) {
  fs.renameSync(tief, oben)
  fs.rmSync(pfad.join(ZIEL, 'vorschau'), {recursive: true, force: true})
  console.log('vorschau-fertig/index.html liegt jetzt richtig')
} else if (fs.existsSync(oben)) {
  console.log('vorschau-fertig/index.html liegt bereits richtig')
} else {
  console.error('Fehler: der Bau hat keine index.html erzeugt')
  process.exit(1)
}
