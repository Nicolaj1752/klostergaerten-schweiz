// Zeichnet eine Seite aus dem Studio, während jemand sie bearbeitet.
//
// Wie die unveröffentlichten Texte hierher kommen: das Studio schiebt sie
// über einen Nachrichtenkanal ins Vorschaufenster. Deshalb braucht diese
// Seite keinen Schlüssel - sie fragt Sanity gar nicht selbst, solange sie
// im Studio steckt. Wird sie allein geöffnet, holt sie den veröffentlichten
// Stand.
//
// Gezeichnet wird mit js/bausteine.js und js/seitenrahmen.js - denselben
// Dateien, die der Erzeuger benutzt. Das ist der ganze Zweck der Übung:
// was hier steht, steht nachher auch in der fertigen Datei.

import {createClient} from '@sanity/client'
import {createQueryStore} from '@sanity/core-loader'
import {enableVisualEditing} from '@sanity/visual-editing'
import {ladeStil, ladeBausteine, ladeWebsiteSkripte} from './skripte.js'

const PROJEKT_ID = 'ag1064vs'
const DATASET = 'production'
const BILD_BREITE = 1600

// Welche Seite und welche Sprache - beides steht in der Adresse.
const ADRESSE = new URLSearchParams(window.location.search)
const SEITEN_ID = ADRESSE.get('id')
const SPRACHE = ADRESSE.get('sprache') || 'de'

// Der Entwurf hat Vorrang vor dem veröffentlichten Stand: in der
// Vorschau will man sehen, woran man gerade arbeitet. Gibt es keinen
// Entwurf, kommt der veröffentlichte Stand.
const ABFRAGE =
  '{"allgemein": coalesce(*[_id == "drafts.allgemein"][0], *[_id == "allgemein"][0]),' +
  ' "seite": coalesce(*[_id == "drafts." + $id][0], *[_id == $id][0])}'

const client = createClient({
  projectId: PROJEKT_ID,
  dataset: DATASET,
  apiVersion: '2021-10-21',

  // Die Vorschau soll den neuesten Stand zeigen, nicht den
  // zwischengespeicherten.
  useCdn: false,
})

const {createFetcherStore, enableLiveMode} = createQueryStore({client})


/* ===== Die Adressen innerhalb der Vorschau ===== */

// Dateiname -> Kennung der Seite, zum Beispiel "wissen.html" -> "wissen".
//
// Gefüllt von ladeSeitenliste(), bevor zum ersten Mal gezeichnet wird.
const dateiKarte = {}

// Die Liste aller Seiten - nur für die Adressen im Menü.
//
// Mit Absicht über den einfachen Client und nicht über den Ladespeicher:
// alles, was der Ladespeicher holt, zählt das Studio rechts unter
// "Documents on this page" mit. Dort gehört die Seite hin, die man
// gerade bearbeitet, nicht die ganze Liste.
function ladeSeitenliste() {
  return client
    .fetch('*[_type == "seite"]{_id, art, "adresse": adresse.current}')
    .then(function (seiten) {
      seiten.forEach(function (seite) {
        // Denselben Namen schreibt später der Erzeuger, siehe
        // erzeuger/erzeuge-seiten.js -> dateiname().
        const name =
          seite.art === 'start'
            ? 'index.html'
            : seite.adresse
              ? seite.adresse + '.html'
              : null

        if (name) dateiKarte[name] = seite._id
      })
    })
    .catch(function () {
      // Ohne Liste bleiben die Menüpunkte ohne Ziel - die Seite selbst
      // steht trotzdem.
    })
}

// Die Adresse einer Seite innerhalb der Vorschau.
function vorschauAdresse(kennung) {
  return '?id=' + encodeURIComponent(kennung) + '&sprache=' + SPRACHE
}

// Menüpunkte und der Vereinsname zeigen auf Dateinamen wie "wissen.html".
// Die gibt es erst nach dem Erzeugen - in der Vorschau führten sie ins
// Leere, GitHub Pages meldete dort einen 404. Deshalb wird der Dateiname
// hier wieder zur Vorschau derselben Seite.
function menueAdresse(ziel) {
  if (!ziel) return '#'

  const kennung = dateiKarte[ziel]
  return kennung ? vorschauAdresse(kennung) : '#'
}

// Sagt dem Studio, welches Dokument diese Seite zeigt.
//
// Ohne diese Angabe erfährt das Studio es erst, wenn die Abfrage einmal
// hin und zurück gelaufen ist - solange steht rechts "no matching
// documents". Mit ihr steht die Seite sofort da, weil das Studio sie
// direkt im HTML findet. Das Format stammt von Sanity selbst:
// id, type und path sind Pflicht, base ist die Wurzel des Studios.
function meldeDokument(kennung) {
  behaelter.setAttribute(
    'data-sanity',
    'id=' + kennung + ';type=seite;path=abschnitte;base=' + encodeURIComponent('/'),
  )
}


/* ===== Der Helfer für Bausteine und Rahmen ===== */

// Anders als im Erzeuger gibt es hier keine Kennungen: die Vorschau setzt
// den Text gleich in der gewählten Sprache ein, statt Deutsch zu zeigen
// und später tauschen zu lassen.
function vorschauHilfe() {
  function text(feld) {
    if (!feld) return {wert: '', kennung: null}

    // Felder aus "Kopf- und Fusszeile" sind noch einfache Texte
    if (typeof feld === 'string') return {wert: feld, kennung: null}

    // Fehlt die Übersetzung, bleibt Deutsch stehen - dieselbe Regel wie
    // auf der fertigen Seite.
    return {wert: feld[SPRACHE] || feld.de || '', kennung: null}
  }

  return {
    sprache: SPRACHE,
    text,

    menueText: (punkt) => ({wert: punkt.beschriftung || '', kennung: null}),

    // Nicht punkt.ziel selbst: das ist ein Dateiname, den es in der
    // Vorschau nicht gibt. Siehe menueAdresse().
    menueZiel: (punkt) => menueAdresse(punkt.ziel),

    // In der Vorschau gibt es keine index.html. Der Vereinsname führt
    // deshalb auf die Vorschau der Startseite.
    startseite: menueAdresse('index.html'),

    bild(bild) {
      if (!bild || !bild.asset) return ''
      const teile = bild.asset._ref.split('-')
      return (
        'https://cdn.sanity.io/images/' + PROJEKT_ID + '/' + DATASET + '/' +
        teile[1] + '-' + teile[2] + '.' + teile[3] +
        '?w=' + BILD_BREITE + '&auto=format'
      )
    },

    link(ziel) {
      if (!ziel) return '#'
      if (ziel.art === 'extern') return ziel.adresse || '#'
      if (ziel.art === 'anker') return '#' + (ziel.anker || '')

      // In der Vorschau führt ein interner Link auf die Vorschau der
      // anderen Seite, nicht auf die noch nicht erzeugte Datei.
      const verweis = ziel.seite && ziel.seite._ref
      if (!verweis) return '#'
      return vorschauAdresse(verweis)
    },
  }
}


/* ===== Zeichnen ===== */

const behaelter = document.querySelector('#seite')

function melde(text) {
  behaelter.textContent = ''
  const absatz = document.createElement('p')
  absatz.className = 'fliesstext'
  absatz.style.padding = '3vw'
  absatz.textContent = text
  behaelter.appendChild(absatz)
}

// Ohne gewählte Seite: eine Liste zum Anklicken.
//
// Presentation springt nicht von allein zur gewählten Seite - es zeigt
// die Orte eines Dokuments im Seitenpanel an und wartet auf einen Klick.
// Damit man trotzdem immer hineinkommt, bringt die Vorschau ihre eigene
// Liste mit.
function zeigeListe() {
  const store = createFetcherStore('*[_type == "seite"]|order(name asc){_id, name, art}', {})

  store.subscribe(function (zustand) {
    if (zustand.error) {
      melde('Die Seiten lassen sich nicht laden: ' + zustand.error.message)
      return
    }

    if (!zustand.data) return

    behaelter.textContent = ''

    const bereich = document.createElement('section')
    bereich.className = 'block'

    const marke = document.createElement('p')
    marke.className = 'marke'
    marke.textContent = 'Vorschau'
    bereich.appendChild(marke)

    if (zustand.data.length === 0) {
      const leer = document.createElement('h2')
      leer.className = 'aussage'
      leer.textContent = 'Es gibt noch keine Seite im Studio.'
      bereich.appendChild(leer)
      behaelter.appendChild(bereich)
      return
    }

    const titel = document.createElement('h2')
    titel.className = 'aussage aussage-halb'
    titel.textContent = 'Welche Seite?'
    bereich.appendChild(titel)

    const liste = document.createElement('div')
    liste.style.display = 'flex'
    liste.style.flexWrap = 'wrap'
    liste.style.gap = '12px'
    liste.style.marginTop = '2.5vw'

    zustand.data.forEach(function (seite) {
      const knopf = document.createElement('a')
      knopf.className = 'knopf'
      knopf.href = '?id=' + encodeURIComponent(seite._id) + '&sprache=' + SPRACHE

      const text = document.createElement('span')
      text.className = 'knopf-text'
      text.textContent = seite.name || 'Ohne Namen'

      knopf.appendChild(text)
      liste.appendChild(knopf)
    })

    bereich.appendChild(liste)
    behaelter.appendChild(bereich)

    // Damit die Knöpfe ihre schiefen Kanten bekommen wie überall sonst
    if (!skripteGeladen) {
      skripteGeladen = true
      ladeWebsiteSkripte().then(nacharbeiten).catch(function () {})
    } else {
      nacharbeiten()
    }
  })
}

function zeichne(zustand) {
  if (zustand.error) {
    melde('Die Seite lässt sich nicht laden: ' + zustand.error.message)
    return
  }

  if (!zustand.data) {
    if (!zustand.loading) melde('Diese Seite gibt es im Studio nicht.')
    return
  }

  const {allgemein, seite} = zustand.data

  if (!seite) {
    melde('Diese Seite gibt es im Studio nicht.')
    return
  }

  if (!allgemein) {
    melde('Das Dokument "Kopf- und Fusszeile" fehlt im Studio.')
    return
  }

  const hilfe = vorschauHilfe()

  const teile = [window.Seitenrahmen.zeichneKopf(allgemein, hilfe, seite.art, seite.titel)]
    .concat(window.Bausteine.zeichneAbschnitte(seite.abschnitte, hilfe))
    .concat([window.Seitenrahmen.zeichneFusszeile(allgemein, hilfe)])

  behaelter.textContent = ''

  teile.forEach(function (knoten) {
    behaelter.appendChild(window.Bausteine.zuDom(knoten))
  })

  // Die kurze Seite ohne Scrollen stellt den Körper um, nicht den Abschnitt
  document.body.className = seite.ohneScrollen ? 'eine-seite' : ''

  // Beim ersten Mal kommen die Skripte der Website dazu. Sie laufen beim
  // Laden von allein los und finden dann eine fertig gezeichnete Seite
  // vor - deshalb erst hier und nicht im HTML.
  if (!skripteGeladen) {
    skripteGeladen = true
    ladeWebsiteSkripte().then(nacharbeiten).catch(function (fehler) {
      console.error('Ein Skript der Website fehlt:', fehler)
    })
    return
  }

  nacharbeiten()
}

let skripteGeladen = false

// Dieselben Skripte wie auf der Website müssen nach jedem Neuzeichnen
// noch einmal laufen: die Knöpfe sind anders hoch, es gibt neue Bilder
// und ein neues Keyvisual.
function nacharbeiten() {
  // Das Keyvisual gibt es nur auf der Startseite, und es entsteht bei
  // jedem Neuzeichnen neu. Die alte Zeichnung hört von allein auf,
  // sobald ihr SVG nicht mehr auf der Seite steht.
  if (window.starteKeyvisual) {
    document.querySelectorAll('.keyvisual').forEach(window.starteKeyvisual)
  }

  if (window.schneideAlles) window.schneideAlles()
  if (window.bilderBeobachten) window.bilderBeobachten()
  if (window.einblendenStarten) window.einblendenStarten()
}


/* ===== Loslegen ===== */

// Zuerst das CSS und die Bausteine, dann erst zeichnen - ohne sie gäbe
// es nichts, womit gezeichnet werden könnte.
Promise.all([ladeStil(), ladeBausteine(), ladeSeitenliste()])
  .then(function () {
    // Beides zuerst und ohne Bedingung: das Studio wartet darauf, dass
    // sich die Vorschau meldet. Tut sie es nicht, meldet es "Unable to
    // connect to visual editing" - auch dann, wenn noch gar keine Seite
    // gewählt ist. Genau das war der Fall, solange diese zwei Zeilen
    // hinter der Prüfung auf SEITEN_ID standen.
    enableLiveMode({client})
    enableVisualEditing()

    if (!SEITEN_ID) {
      zeigeListe()
      return
    }

    // Vor dem Zeichnen: so findet das Studio das Dokument gleich beim
    // ersten Durchsehen der Seite.
    meldeDokument(SEITEN_ID)

    const laden = createFetcherStore(ABFRAGE, {id: SEITEN_ID})
    laden.subscribe(zeichne)
  })
  .catch(function (fehler) {
    melde('Die Bausteine der Website lassen sich nicht laden: ' + fehler.message)
  })
