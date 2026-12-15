import {defineField, defineType} from 'sanity'

// Baustein: Beitragsliste.
//
// Links die Bezeichnung, rechts der Betrag - so stehen die
// Mitgliederbeitraege auf der Mitgliedschaft-Seite.
//
// Auf der Seite:  <dl class="beitraege"> mit je .beitrag aus dt und dd
export const bausteinBeitraege = defineType({
  name: 'bausteinBeitraege',
  title: 'Beitragsliste',
  type: 'object',

  fields: [
    defineField({
      name: 'marke',
      title: 'Kleine Überschrift',
      type: 'uebersetzteZeile',
      description: 'Zum Beispiel "Mitgliederbeiträge".',
    }),

    defineField({
      name: 'zeilen',
      title: 'Die Beiträge',
      type: 'array',
      of: [{type: 'beitragZeile'}],
      validation: (Rule) => Rule.min(1).error('Es braucht mindestens einen Beitrag.'),
    }),

    defineField({
      name: 'zahlung',
      title: 'Zahlung daneben',
      type: 'zahlung',
      description: 'Steht rechts neben den Beiträgen – wer den Betrag gelesen hat, kann ihn gleich überweisen. Leer lassen, wenn die Liste allein stehen soll.',
    }),

    defineField({
      name: 'dunkel',
      title: 'Dunkler Abschnitt',
      type: 'boolean',
      initialValue: false,
    }),
  ],

  preview: {
    select: {marke: 'marke.de', zeilen: 'zeilen'},
    prepare({marke, zeilen}) {
      const anzahl = Array.isArray(zeilen) ? zeilen.length : 0
      return {
        title: marke || 'Beitragsliste',
        subtitle: anzahl + (anzahl === 1 ? ' Beitrag' : ' Beiträge'),
      }
    },
  },
})
