import {defineField, defineType} from 'sanity'

// Baustein: Adressen und Angaben.
//
// Mehrere Angaben untereinander, jede mit eigener kleiner Ueberschrift -
// so ist heute die ganze Kontaktseite gebaut: Adresse, Mail, Spenden,
// Vereinskonto.
//
// Auf der Seite:  <address class="anschrift aussage"> je Angabe,
//                 die Ueberschriften ab der zweiten mit .marke-weiter
export const bausteinAngaben = defineType({
  name: 'bausteinAngaben',
  title: 'Adressen und Angaben',
  type: 'object',

  fields: [
    defineField({
      name: 'angaben',
      title: 'Die Angaben',
      type: 'array',
      of: [{type: 'angabe'}],
      validation: (Rule) => Rule.min(1).error('Es braucht mindestens eine Angabe.'),
    }),

    defineField({
      name: 'fuelltSeite',
      title: 'Füllt die Seite',
      type: 'boolean',
      description: 'Der Abschnitt wächst auf die volle Fensterhöhe, damit die Fusszeile unten sitzt. Für kurze Seiten wie Kontakt.',
      initialValue: false,
    }),

    defineField({
      name: 'dunkel',
      title: 'Dunkler Abschnitt',
      type: 'boolean',
      initialValue: false,
    }),
  ],

  preview: {
    select: {angaben: 'angaben', erste: 'angaben.0.marke.de'},
    prepare({angaben, erste}) {
      const anzahl = Array.isArray(angaben) ? angaben.length : 0
      return {
        title: erste || 'Angaben',
        subtitle: anzahl + (anzahl === 1 ? ' Angabe' : ' Angaben'),
      }
    },
  },
})
