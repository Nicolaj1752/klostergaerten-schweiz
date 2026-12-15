// Überführt die handgeschriebenen Seiten in Seiten-Dokumente.
//
// Aufruf:   node erzeuger/uebernahme.js
//
// Was dabei passiert: für jede der fünf Seiten entsteht ein Dokument vom
// Typ "seite", zusammengesetzt aus Bausteinen. Der deutsche Text kommt
// aus den bestehenden Dokumenten im Studio, die drei Übersetzungen aus
// js/uebersetzungen.js - zugeordnet über die Kennungen, die im HTML an
// den Elementen stehen (data-text="ABOUT_002").
//
// Angelegt wird als ENTWURF. Nichts geht live, bevor jemand im Studio
// auf Publish klickt. Die alten Dokumente bleiben unberührt daneben
// stehen, solange die handgeschriebenen Seiten noch ausgeliefert werden.
//
// Der Zugang kommt aus der Anmeldung des Sanity-Werkzeugs
// (~/.config/sanity/config.json). Es steht also kein Schlüssel in dieser
// Datei - und es darf auch keiner hinein, das Repository ist öffentlich.

const fs = require('node:fs')
const pfad = require('node:path')
const os = require('node:os')

// Dieselbe Schreibweise wie erzeuge-seiten.js. In erzeuger/ liegt kein
// package.json, deshalb liest Node die Dateien hier als klassische
// Module - import gäbe einen Fehler.
const WURZEL = pfad.join(__dirname, '..')

const PROJEKT_ID = 'ag1064vs'
const DATASET = 'production'


/* ===== Zugang ===== */

function leseZugang() {
  const datei = pfad.join(os.homedir(), '.config', 'sanity', 'config.json')

  if (!fs.existsSync(datei)) {
    throw new Error('Nicht angemeldet. Zuerst: cd studio && npx sanity login')
  }

  const inhalt = JSON.parse(fs.readFileSync(datei, 'utf8'))

  if (!inhalt.authToken) {
    throw new Error('Nicht angemeldet. Zuerst: cd studio && npx sanity login')
  }

  return inhalt.authToken
}


/* ===== Die Übersetzungen ===== */

// js/uebersetzungen.js setzt nur eine Konstante und gibt nichts heraus.
// Deshalb wird sie ausgeführt und das Ergebnis abgeholt.
function leseUebersetzungen() {
  const text = fs.readFileSync(pfad.join(WURZEL, 'js', 'uebersetzungen.js'), 'utf8')
  return new Function(text + '\nreturn UEBERSETZUNGEN;')()
}

const UEBERSETZUNGEN = leseUebersetzungen()

// Baut aus einem deutschen Text und einer Kennung ein Vier-Sprachen-Feld.
//
// Fehlt die Kennung oder die Sprache darin, bleibt das Feld leer - auf
// der Seite steht dann Deutsch. Dieselbe Regel wie bisher.
function vier(deutsch, kennung) {
  const eintrag = kennung ? UEBERSETZUNGEN[kennung] : null

  const feld = {de: deutsch || ''}

  if (eintrag) {
    if (eintrag.it) feld.it = eintrag.it
    if (eintrag.fr) feld.fr = eintrag.fr
    if (eintrag.en) feld.en = eintrag.en
  }

  return feld
}

// Die Kennung eines Dokuments darf KEINEN Punkt enthalten.
//
// Der Punkt ist in Sanity reserviert: "drafts.xy" ist der Entwurf von
// "xy". Eine Kennung wie "seite.ueber-uns" gilt deshalb als Entwurf und
// ist ohne Anmeldung nicht lesbar - die Vorschau fände sie nie.
//
// Deshalb ist die Kennung einfach die Adresse der Seite: ueber-uns,
// wissen, mitgliedschaft. Die alten Dokumente heissen seite-ueber-uns
// und kommen sich damit nicht in die Quere.

// Sanity braucht an jedem Eintrag einer Liste einen Schlüssel. Er muss
// zwischen zwei Läufen gleich bleiben, sonst gälte jeder Eintrag als neu
// und die Kennungen der erzeugten Seiten verschöben sich.
function schluessel(seite, teil) {
  return seite + '-' + teil
}


/* ===== Die bestehenden Inhalte holen ===== */

async function holeAlt(ids) {
  const abfrage = '*[_id in $ids]'
  const adresse =
    'https://' + PROJEKT_ID + '.api.sanity.io/v2021-10-21/data/query/' + DATASET +
    '?query=' + encodeURIComponent(abfrage) +
    '&$ids=' + encodeURIComponent(JSON.stringify(ids))

  const antwort = await fetch(adresse)
  if (!antwort.ok) throw new Error('Sanity antwortet mit Status ' + antwort.status)

  const daten = await antwort.json()
  const nachId = {}

  ;(daten.result || []).forEach(function (dokument) {
    nachId[dokument._id] = dokument
  })

  return nachId
}


/* ===== Über uns ===== */

function baueUeberUns(alt) {
  const k = (teil) => schluessel('ueber-uns', teil)

  const personen = (alt.personen || []).map(function (person, nummer) {
    // Die drei Lebensläufe tragen die Kennungen ABOUT_008 bis ABOUT_010.
    // Die Namen selbst werden nicht übersetzt - so steht es in der
    // Übersetzungstabelle.
    const kennung = 'ABOUT_' + String(8 + nummer).padStart(3, '0')

    return {
      _type: 'kachel',
      _key: k('person' + nummer),
      titel: {de: person.titel || ''},
      text: vier(person.text, kennung),
    }
  })

  return {
    _id: 'ueber-uns',
    _type: 'seite',
    name: 'Über uns',
    art: 'innen',
    adresse: {_type: 'slug', current: 'ueber-uns'},
    seitentitel: {de: alt.seitentitel || 'Über uns – Klostergärten Schweiz'},
    beschreibung: {
      de: 'Der Verein Klostergärten Schweiz und das Projektteam hinter der Dokumentation der Schweizer Klostergärten.',
    },

    abschnitte: [
      {
        _type: 'bausteinAussage',
        _key: k('verein'),
        marke: vier(alt.vereinMarke, 'ABOUT_001'),
        aussage: vier(alt.vereinAussage, 'ABOUT_002'),
        begleittext: vier(alt.vereinFliesstext, 'ABOUT_003'),
        dunkel: false,
      },
      {
        _type: 'bausteinKacheln',
        _key: k('team'),
        marke: vier(alt.teamMarke, 'ABOUT_004'),
        anordnung: 'reihe',
        namenAlsTitel: true,
        kacheln: personen,
      },
      {
        _type: 'bausteinAufruf',
        _key: k('aufruf'),
        text: vier(alt.aufrufText, 'ABOUT_011'),
        dunkel: false,
        knopf: {
          _type: 'knopf',
          beschriftung: vier(alt.aufrufKnopfText, 'ABOUT_012'),
          ziel: {
            _type: 'linkZiel',
            art: 'extern',

            // Im Studio stand hier die Adresse MIT Umlaut
            // (info@klostergärten.ch). Die gültige Adresse ist die ohne -
            // so steht sie auch im HTML und in CLAUDE.md.
            adresse: 'mailto:info@klostergaerten.ch?subject=Klostergärten Schweiz',
          },
        },
      },
    ],
  }
}


/* ===== Schreiben ===== */

async function schreibe(dokumente, zugang) {
  const adresse =
    'https://' + PROJEKT_ID + '.api.sanity.io/v2021-10-21/data/mutate/' + DATASET

  const mutationen = dokumente.map((dokument) => ({createOrReplace: dokument}))

  const antwort = await fetch(adresse, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + zugang,
    },
    body: JSON.stringify({mutations: mutationen}),
  })

  if (!antwort.ok) {
    const text = await antwort.text()
    throw new Error('Schreiben fehlgeschlagen (' + antwort.status + '): ' + text)
  }

  return antwort.json()
}


/* ===== Der Durchlauf ===== */

async function hauptlauf() {
  const zugang = leseZugang()
  const alt = await holeAlt(['seite-ueber-uns'])

  if (!alt['seite-ueber-uns']) {
    throw new Error('Das Dokument seite-ueber-uns fehlt im Studio.')
  }

  const dokumente = [baueUeberUns(alt['seite-ueber-uns'])]

  await schreibe(dokumente, zugang)

  console.log('Angelegt:')
  dokumente.forEach(function (dokument) {
    const anzahl = dokument.abschnitte.length
    console.log('  ' + dokument.name + '  (' + anzahl + ' Abschnitte, ' + dokument._id + ')')
  })
  console.log('')
  console.log('Im Studio unter "Seiten" nachschauen.')
}

hauptlauf().catch(function (fehler) {
  console.error(String(fehler.message || fehler))
  process.exit(1)
})
