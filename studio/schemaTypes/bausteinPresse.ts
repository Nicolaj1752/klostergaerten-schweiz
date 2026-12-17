import {defineField, defineType} from 'sanity'

// Baustein: Presseliste.
//
// Berichte in anderen Medien. Ein Bericht steht im gewohnten Raster
// der Website: Medium und Datum, darunter der Titel und das
// Vorschaubild. Titel und Bild fuehren beide zum Artikel.
//
// Auf der Seite:  .zwei-spalten mit .marke, .aussage und dem
//                 eingerahmten Vorschaubild.
export const bausteinPresse = defineType({
  name: 'bausteinPresse',
  title: 'Presseliste',
  type: 'object',

  fields: [
    defineField({
      name: 'marke',
      title: 'Kleine Überschrift',
      type: 'uebersetzteZeile',
    }),

    defineField({
      name: 'einleitung',
      title: 'Einleitender Text',
      type: 'uebersetzterText',
      description: 'Steht über der Liste. Leer lassen, wenn keiner gewünscht ist.',
    }),

    defineField({
      name: 'eintraege',
      title: 'Die Berichte',
      type: 'array',
      description: 'Der neuste zuoberst. Zum Umsortieren die Einträge ziehen.',
      of: [{type: 'presseEintrag'}],
      validation: (Rule) => Rule.min(1).error('Es braucht mindestens einen Bericht.'),
    }),

    defineField({
      name: 'dunkel',
      title: 'Dunkler Abschnitt',
      type: 'boolean',
      initialValue: false,
    }),
  ],

  preview: {
    select: {marke: 'marke.de', eintraege: 'eintraege'},
    prepare({marke, eintraege}) {
      const anzahl = Array.isArray(eintraege) ? eintraege.length : 0
      return {
        title: marke || 'Presseliste',
        subtitle: anzahl + (anzahl === 1 ? ' Bericht' : ' Berichte'),
      }
    },
  },
})
