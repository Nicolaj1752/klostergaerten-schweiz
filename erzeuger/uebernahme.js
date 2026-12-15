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


/* ===== Kleine Helfer fuer die Uebernahme ===== */

// Macht aus einem Bild des alten Typs eines mit uebersetzter Beschreibung.
function bild(alt, kennung) {
  if (!alt || !alt.asset) return undefined

  return {
    _type: 'bildUebersetzt',
    asset: alt.asset,
    alt: vier(alt.alt, kennung),
  }
}

// Ein Link auf eine andere Seite dieser Website.
function zuSeite(kennung) {
  return {
    _type: 'linkZiel',
    art: 'intern',
    seite: {_type: 'reference', _ref: kennung},
  }
}

// Eine fortlaufende Kennung der Uebersetzungstabelle: MEM_020, MEM_021 …
function reihe(vorsatz, erste, nummer) {
  return vorsatz + '_' + String(erste + nummer).padStart(3, '0')
}


/* ===== Startseite ===== */

function baueStart(alt) {
  const k = (teil) => schluessel('start', teil)

  const bilder = (alt.eindrueckeBilder || []).map(function (eintrag, nummer) {
    // Die sechs Eindruecke tragen im HTML keine Uebersetzungskennung -
    // ihre Beschreibungen stehen nur auf Deutsch.
    return Object.assign({_key: k('eindruck' + nummer)}, bild(eintrag, null))
  })

  return {
    _id: 'start',
    _type: 'seite',
    name: 'Startseite',
    art: 'start',
    titel: vier(alt.titel, 'HOME_001'),
    seitentitel: {de: alt.seitentitel || 'Klostergärten Schweiz'},
    beschreibung: {
      de: 'Der Verein Klostergärten Schweiz dokumentiert die Klostergärten der Schweiz, ihre Geschichte und ihre gegenwärtige Entwicklung – als Kulturerbe, Wissensraum und Ort der Begegnung.',
    },

    abschnitte: [
      {
        _type: 'bausteinAussageKnopf', _key: k('machen'),
        marke: vier(alt.machenMarke, 'HOME_002'),
        aussage: vier(alt.machenAussage, 'HOME_003'),
        dunkel: false,
        knopf: {
          _type: 'knopf',
          beschriftung: vier(alt.machenKnopfText, 'GLOBAL_006'),
          ziel: zuSeite('mitgliedschaft'),
        },
      },
      {
        _type: 'bausteinBildGross', _key: k('schau'),
        bild: bild(alt.schauBild, null),
        // Im Studio steht "Kloster Au, SZ" als Beispieltext, im HTML die
        // ausgeschriebene Form. Der jüngste Commit hat sie im HTML
        // gesetzt - sie ist die gemeinte.
        angaben: ['Benediktinerinnenkloster Au, SZ'],
        text: vier(alt.schauText, 'HOME_007'),
      },
      {
        _type: 'bausteinAussage', _key: k('vision'), dunkel: true,
        marke: vier(alt.visionMarke, 'HOME_008'),
        aussage: vier(alt.visionAussage, 'HOME_009'),
        begleittext: vier(alt.visionFliesstext, 'HOME_010'),
      },
      {
        _type: 'bausteinAussage', _key: k('plattform'), dunkel: false,
        marke: vier(alt.plattformMarke, 'HOME_011'),
        aussage: vier(alt.plattformAussage, 'HOME_012'),
        begleittext: vier(alt.plattformFliesstext, 'HOME_013'),
      },
      {
        _type: 'bausteinBilderraster', _key: k('eindruecke'),
        marke: vier(alt.eindrueckeMarke, 'HOME_014'),
        bilder: bilder,
      },
      {
        _type: 'bausteinAussageBreit', _key: k('wandel'), dunkel: true,
        marke: vier(alt.wandelMarke, 'HOME_015'),
        aussage: vier(alt.wandelAussage, 'HOME_016'),
      },
      {
        _type: 'bausteinAufruf', _key: k('aufruf'), dunkel: false,
        text: vier(alt.aufrufText, 'HOME_017'),
        knopf: {
          _type: 'knopf',
          beschriftung: vier(alt.aufrufKnopfText, 'GLOBAL_006'),
          ziel: zuSeite('mitgliedschaft'),
        },
      },
    ],
  }
}


/* ===== Wissen ===== */

function baueWissen(alt) {
  const k = (teil) => schluessel('wissen', teil)

  const kacheln = (alt.felder || []).map(function (feld, nummer) {
    // Titel und Text wechseln sich in der Tabelle ab: KNOW_011 ist der
    // erste Titel, KNOW_012 sein Text, KNOW_013 der zweite Titel …
    return {
      _type: 'kachel',
      _key: k('feld' + nummer),
      titel: vier(feld.titel, reihe('KNOW', 11, nummer * 2)),
      text: vier(feld.text, reihe('KNOW', 12, nummer * 2)),
    }
  })

  return {
    _id: 'wissen',
    _type: 'seite',
    name: 'Wissen',
    art: 'innen',
    adresse: {_type: 'slug', current: 'wissen'},
    seitentitel: {de: alt.seitentitel || 'Wissen – Klostergärten Schweiz'},
    beschreibung: {
      de: 'Das Inventar der Schweizer Klostergärten und die vier Wissensfelder: Ästhetik & Spiritualität, Klosterbotanik & Heilpflanzen, Kulinarik & Klosterküche sowie Transformation & Entwicklung.',
    },

    abschnitte: [
      {
        _type: 'bausteinAussage', _key: k('einleitung'), dunkel: false,
        aussage: vier(alt.einleitungAussage, 'KNOW_001'),
        begleittext: vier(alt.einleitungFliesstext, 'KNOW_002'),
      },
      {
        _type: 'bausteinAussageBreit', _key: k('geschichte'), dunkel: true,
        marke: vier(alt.geschichteMarke, 'KNOW_003'),
        aussage: vier(alt.geschichteAussage, 'KNOW_004'),
        begleittext: vier(alt.geschichteFliesstext, 'KNOW_005'),
      },
      {
        _type: 'bausteinBild', _key: k('bild'),
        bild: bild(alt.bild, null),
      },
      {
        _type: 'bausteinAussage', _key: k('inventar'), dunkel: false,
        marke: vier(alt.inventarMarke, 'KNOW_006'),
        aussage: vier(alt.inventarAussage, 'KNOW_007'),
        begleittext: vier(alt.inventarFliesstext, 'KNOW_008'),
      },
      {
        _type: 'bausteinKacheln', _key: k('felder'),
        marke: vier(alt.felderMarke, 'KNOW_009'),
        einleitung: vier(alt.felderEinleitung, 'KNOW_010'),
        anordnung: 'kreuz',
        namenAlsTitel: false,
        kacheln: kacheln,
      },
    ],
  }
}


/* ===== Mitgliedschaft ===== */

function baueMitgliedschaft(alt) {
  const k = (teil) => schluessel('mitgliedschaft', teil)

  const punkte = (alt.vorteile || []).map(function (text, nummer) {
    return Object.assign({_key: k('vorteil' + nummer)}, vier(text, reihe('MEM', 8, nummer)))
  })

  const zeilen = (alt.beitraege || []).map(function (eintrag, nummer) {
    return {
      _type: 'beitragZeile',
      _key: k('beitrag' + nummer),
      bezeichnung: vier(eintrag.bezeichnung, reihe('MEM', 20, nummer)),
      betrag: vier(eintrag.betrag, reihe('MEM', 25, nummer)),
    }
  })

  const nebentext = alt.vorteileNebentext || {}

  return {
    _id: 'mitgliedschaft',
    _type: 'seite',
    name: 'Mitgliedschaft',
    art: 'innen',
    adresse: {_type: 'slug', current: 'mitgliedschaft'},
    seitentitel: {de: alt.seitentitel || 'Mitgliedschaft – Klostergärten Schweiz'},
    beschreibung: {
      de: 'Mitglied werden beim Verein Klostergärten Schweiz: Beiträge, Vorteile und die Unterstützung der Publikation 2028.',
    },

    abschnitte: [
      {
        _type: 'bausteinAussage', _key: k('werden'), dunkel: false,
        marke: vier(alt.werdenMarke, 'MEM_001'),
        aussage: vier(alt.werdenAussage, 'MEM_002'),
        begleittext: vier(alt.werdenFliesstext, 'MEM_003'),
      },
      {
        _type: 'bausteinAussageBreit', _key: k('publikation'), dunkel: true,
        marke: vier(alt.publikationMarke, 'MEM_004'),
        aussage: vier(alt.publikationAussage, 'MEM_005'),
        begleittext: vier(alt.publikationFliesstext, 'MEM_006'),
      },
      {
        _type: 'bausteinAufzaehlung', _key: k('vorteile'), dunkel: false,
        marke: vier(alt.vorteileMarke, 'MEM_007'),
        punkte: punkte,
        nebentext: {
          _type: 'textMitLinkUebersetzt',
          davor: vier(nebentext.davor, 'MEM_013'),
          linkText: vier(nebentext.linkText, 'MEM_014'),
          danach: vier(nebentext.danach, 'MEM_015'),

          // Fuehrt zum Formular weiter unten auf derselben Seite
          linkZiel: {_type: 'linkZiel', art: 'anker', anker: 'newsletter'},
        },
      },
      {
        _type: 'bausteinAussage', _key: k('goenner'), dunkel: false,
        marke: vier(alt.goennerMarke, 'MEM_016'),
        aussage: vier(alt.goennerAussage, 'MEM_017'),
        begleittext: vier(alt.goennerFliesstext, 'MEM_018'),
      },
      {
        _type: 'bausteinBeitraege', _key: k('beitraege'), dunkel: false,
        marke: vier(alt.beitraegeMarke, 'MEM_019'),
        zeilen: zeilen,
        zahlung: {
          _type: 'zahlung',
          titel: vier(alt.twintTitel, 'MEM_030'),
          logo: bild(alt.twintLogo, null),
          code: bild(alt.twintCode, 'CONTACT_008'),
          knopfZiel: alt.twintZiel,
          kontoMarke: vier(alt.kontoMarke || 'Oder auf das Vereinskonto', 'MEM_037'),

          // Steht nicht im Studio, sondern nur im HTML - von dort uebernommen.
          kontoAngaben: alt.kontoAngaben ||
            'Klostergärten Schweiz\nIBAN CH34 8080 8009 7303 4652 4\nSWIFT-BIC RAIFCH22',

          hinweis: vier(alt.twintHinweis, 'MEM_031'),
        },
      },
      {
        _type: 'bausteinFormular', _key: k('anmeldung'),
        // Im Studio stehen hier noch die Wörter einer Mitglieder-
        // Anmeldung ("Jetzt Mitglied werden", "Anmeldung senden") samt
        // Feldern für Strasse, Ort und Bemerkung. Das Formular auf der
        // Seite ist aber ein Newsletter mit genau zwei Feldern. Ein
        // Knopf "Anmeldung senden", der nur Name und Mail verschickt,
        // führte die Besucher in die Irre - deshalb die Wörter aus dem
        // HTML. Die Kennungen passen dazu: MEM_032 ist "Newsletter".
        marke: vier('Newsletter', 'MEM_032'),
        aussage: vier(
          'Bleiben Sie über unsere Projekte, Exkursionen und Veranstaltungen auf dem Laufenden.',
          'MEM_033',
        ),
        feldName: vier(alt.formularName, 'MEM_034'),
        feldMail: vier(alt.formularMail, 'MEM_035'),
        knopf: vier('Newsletter abonnieren', 'MEM_036'),
      },
    ],
  }
}


/* ===== Kontakt ===== */

function baueKontakt(alt) {
  const k = (teil) => schluessel('kontakt', teil)

  // Im Studio steht die Mailadresse MIT Umlaut in der Domain. Die
  // gueltige Adresse ist die ohne - so steht sie im HTML und in
  // CLAUDE.md. An die Umlaut-Variante kaeme vermutlich keine Mail an.
  const MAIL = 'info@klostergaerten.ch'

  return {
    _id: 'kontakt',
    _type: 'seite',
    name: 'Kontakt',
    art: 'innen',
    adresse: {_type: 'slug', current: 'kontakt'},
    seitentitel: {de: alt.seitentitel || 'Kontakt – Klostergärten Schweiz'},
    beschreibung: {de: 'Anschrift, Mailadresse und Spendenmöglichkeiten des Vereins Klostergärten Schweiz.'},
    ohneScrollen: true,

    abschnitte: [
      {
        _type: 'bausteinAngaben', _key: k('angaben'),
        fuelltSeite: true,
        dunkel: false,
        angaben: [
          {
            _type: 'angabe', _key: k('adresse'), art: 'zeilen', klein: false,
            marke: vier(alt.adresseMarke, 'CONTACT_001'),
            zeilen: alt.anschrift || 'Klostergärten Schweiz\nEmmenrainweg 7\nCH-4223 Blauen',
          },
          {
            _type: 'angabe', _key: k('mail'), art: 'link', klein: false,
            marke: vier(alt.mailMarke, 'CONTACT_005'),
            linkText: {de: MAIL},
            linkZiel: {_type: 'linkZiel', art: 'extern', adresse: 'mailto:' + MAIL},
          },
          {
            _type: 'angabe', _key: k('spenden'), art: 'link', klein: false,
            marke: vier(alt.spendenMarke, 'CONTACT_007'),
            linkText: vier(alt.spendenText, 'CONTACT_008'),
            linkZiel: {_type: 'linkZiel', art: 'extern', adresse: alt.spendenZiel},
          },
          {
            _type: 'angabe', _key: k('konto'), art: 'zeilen', klein: true,
            marke: vier(alt.kontoMarke || 'Vereinskonto', 'CONTACT_009'),
            zeilen: alt.kontoAngaben || 'IBAN CH34 8080 8009 7303 4652 4\nSWIFT-BIC RAIFCH22',
          },
        ],
      },
    ],
  }
}


/* ===== Ueber uns ===== */

function baueUeberUns(alt) {
  const k = (teil) => schluessel('ueber-uns', teil)

  const personen = (alt.personen || []).map(function (person, nummer) {
    // Die drei Lebenslaeufe tragen ABOUT_008 bis ABOUT_010. Die Namen
    // selbst werden nicht uebersetzt - so steht es in der Tabelle.
    return {
      _type: 'kachel',
      _key: k('person' + nummer),
      titel: {de: person.titel || ''},
      text: vier(person.text, reihe('ABOUT', 8, nummer)),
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
        _type: 'bausteinAussage', _key: k('verein'), dunkel: false,
        marke: vier(alt.vereinMarke, 'ABOUT_001'),
        aussage: vier(alt.vereinAussage, 'ABOUT_002'),
        begleittext: vier(alt.vereinFliesstext, 'ABOUT_003'),
      },
      {
        _type: 'bausteinKacheln', _key: k('team'),
        // Der deutsche Text wurde im Studio auf "Vereinsvorstand"
        // geändert, die Übersetzungen sagen aber weiterhin
        // "Projektteam" (Il gruppo di progetto, L'équipe …). Deshalb
        // ohne Kennung: bis jemand neu übersetzt, steht in allen vier
        // Sprachen der deutsche Text. Besser als eine falsche
        // Übersetzung.
        marke: vier(alt.teamMarke, null),
        anordnung: 'reihe',
        namenAlsTitel: true,
        kacheln: personen,
      },
      {
        _type: 'bausteinAufruf', _key: k('aufruf'), dunkel: false,
        text: vier(alt.aufrufText, 'ABOUT_011'),
        knopf: {
          _type: 'knopf',
          beschriftung: vier(alt.aufrufKnopfText, 'ABOUT_012'),
          ziel: {
            _type: 'linkZiel',
            art: 'extern',

            // Im Studio stand hier die Domain MIT Umlaut.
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

  const ids = [
    'seite-start', 'seite-wissen', 'seite-mitgliedschaft',
    'seite-kontakt', 'seite-ueber-uns',
  ]

  const alt = await holeAlt(ids)

  const fehlend = ids.filter((id) => !alt[id])
  if (fehlend.length > 0) {
    throw new Error('Im Studio fehlen: ' + fehlend.join(', '))
  }

  const dokumente = [
    baueStart(alt['seite-start']),
    baueWissen(alt['seite-wissen']),
    baueMitgliedschaft(alt['seite-mitgliedschaft']),
    baueKontakt(alt['seite-kontakt']),
    baueUeberUns(alt['seite-ueber-uns']),
  ]

  await schreibe(dokumente, zugang)

  console.log('Angelegt:')
  dokumente.forEach(function (dokument) {
    console.log('  ' + dokument._id.padEnd(16) + dokument.abschnitte.length + ' Abschnitte  ' + dokument.name)
  })
  console.log('')
  console.log('Im Studio unter "Seiten" nachschauen.')
}

hauptlauf().catch(function (fehler) {
  console.error(String(fehler.message || fehler))
  process.exit(1)
})
