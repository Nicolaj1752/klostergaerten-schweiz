// Holt das CSS und die Skripte der Website.
//
// Warum zur Laufzeit und nicht im HTML: so landet keine Kopie im Bau der
// Vorschau. Geladen wird genau das, was auch klostergaerten.ch
// ausliefert - deshalb kann die Vorschau nicht anders aussehen als die
// fertige Seite.
//
// Beides liegt auf derselben Adresse wie die Website. Beim lokalen
// Arbeiten sorgt die Wurzel in vite.config.js dafür, nach dem
// Veröffentlichen liegt die Vorschau in einem Ordner daneben.

// Diese drei müssen vor dem ersten Zeichnen da sein.
const VORHER = [
  '/js/bausteine.js',
  '/js/seitenrahmen.js',
  '/js/kloester.js',
]

// Diese laufen beim Laden von allein los und brauchen eine fertig
// gezeichnete Seite. js/sprache.js fehlt mit Absicht: die Vorschau setzt
// den Text gleich in der gewählten Sprache ein, es gibt nichts zu tauschen.
const NACHHER = [
  '/js/keyvisual.js',
  '/js/schief.js',
  '/js/bilder.js',
  '/js/einblenden.js',
  '/js/menue.js',
]

function ladeEines(pfad) {
  return new Promise(function (fertig, fehlgeschlagen) {
    const element = document.createElement('script')
    element.src = pfad
    element.onload = fertig
    element.onerror = () => fehlgeschlagen(new Error('Fehlt: ' + pfad))
    document.body.appendChild(element)
  })
}

// Nacheinander, nicht gleichzeitig: kloester.js muss vor keyvisual.js
// dastehen, und seitenrahmen.js braucht bausteine.js.
function ladeDerReihenach(liste) {
  return liste.reduce(function (kette, pfad) {
    return kette.then(() => ladeEines(pfad))
  }, Promise.resolve())
}

export function ladeStil() {
  return new Promise(function (fertig) {
    const element = document.createElement('link')
    element.rel = 'stylesheet'
    element.href = '/css/style.css'

    // Auch bei einem Fehler weitermachen: eine Vorschau ohne Gestaltung
    // ist immer noch besser als eine leere Seite mit einer Fehlermeldung.
    element.onload = fertig
    element.onerror = fertig

    document.head.appendChild(element)
  })
}

export function ladeBausteine() {
  return ladeDerReihenach(VORHER)
}

export function ladeWebsiteSkripte() {
  return ladeDerReihenach(NACHHER)
}
