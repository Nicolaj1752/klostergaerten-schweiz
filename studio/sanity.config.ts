import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {presentationTool, defineLocations} from 'sanity/presentation'
import {schemaTypes} from './schemaTypes'
import {struktur} from './struktur'

// HIER die Projekt-ID eintragen, falls sie sich aendert.
// Sie muss mit der ID in ../inhalt.js uebereinstimmen.
export const projectId = 'ag1064vs'
export const dataset = 'production'

// Laeuft das Studio auf diesem Rechner oder im Netz?
// Die Pruefung steht hier und nicht in der Vorlage, weil sie zur Laufzeit
// geschieht - so braucht es keine zusaetzlichen Typen fuer TypeScript.
const LOKAL = typeof window !== 'undefined' && window.location.hostname === 'localhost'

// Wo die Vorschau liegt.
//
// Beim Arbeiten auf diesem Rechner laeuft sie als eigener Server auf Port
// 3334 (cd vorschau && npm run dev). Im Netz liegt sie als gebauter Stand
// neben der Website - sie muss dort liegen, weil sie das CSS und die
// Skripte der Website unter /css/ und /js/ holt.
const VORSCHAU_ORT = LOKAL ? 'http://localhost:3334' : 'https://klostergaerten.ch'
const VORSCHAU_PFAD = LOKAL ? '/vorschau/' : '/vorschau-fertig/'

// Die Vorschau: zeigt eine Seite daneben, waehrend sie bearbeitet wird.
//
// Gezeichnet wird mit denselben Dateien, aus denen der Erzeuger spaeter
// die HTML-Datei schreibt (js/bausteine.js, js/seitenrahmen.js). Deshalb
// zeigt die Vorschau wirklich die spaetere Seite und keine Nachbildung.
function vorschau() {
  return presentationTool({
    title: 'Vorschau',
    previewUrl: {
      // Die volle Adresse der Vorschauseite, nicht nur die Domain.
      // Sonst oeffnet Presentation die Website selbst - und die kennt
      // kein Visual Editing, weil sie es gar nicht braucht.
      initial: VORSCHAU_ORT + VORSCHAU_PFAD,
    },

    resolve: {
      locations: {
        // Welche Adresse gehoert zu welchem Dokument. Die Vorschau
        // spricht eine Seite ueber ihre Kennung an, nicht ueber den
        // Dateinamen - den gibt es ja erst nach dem Erzeugen.
        seite: defineLocations({
          select: {name: 'name', kennung: '_id'},
          resolve: (dokument) => ({
            locations: [
              {
                title: dokument?.name || 'Seite',
                href: VORSCHAU_PFAD + '?id=' + encodeURIComponent(String(dokument?.kennung || '')),
              },
            ],
          }),
        }),
      },
    },
  })
}

export default defineConfig({
  name: 'default',
  title: 'Klostergärten Schweiz',

  projectId,
  dataset,

  // struktur.ts bestimmt, was links in der Liste steht
  plugins: [
    structureTool({structure: struktur}),

    // Die Vorschau daneben - zeigt die Seite, waehrend sie bearbeitet wird.
    //
    // Beim Arbeiten auf diesem Rechner braucht sie ein zweites Fenster:
    //   Fenster 1:  cd studio    && npm run dev    (Port 3333)
    //   Fenster 2:  cd vorschau  && npm run dev    (Port 3334)
    //
    // Im veroeffentlichten Studio laeuft sie von allein, weil der gebaute
    // Stand unter /vorschau-fertig/ neben der Website liegt.
    vorschau(),
  ],

  schema: {
    types: schemaTypes,
  },

  document: {
    // Von den festen Seiten gibt es je genau ein Dokument - neue anzulegen
    // ergaebe keinen Sinn. Neu anlegen darf der Kunde nur freie Seiten,
    // deshalb bietet der Knopf "Create new" allein diese an.
    newDocumentOptions: (vorher) =>
      vorher.filter(function (eintrag) {
        return eintrag.templateId === 'seite'
      }),
  },
})
