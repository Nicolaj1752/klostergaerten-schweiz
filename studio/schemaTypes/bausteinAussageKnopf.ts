import {defineField, defineType} from 'sanity'

// Baustein: Aussage mit Knopf.
//
// Links die Aussage, rechts ein grosser Knopf. Auf der Startseite ist das
// der Abschnitt "Was wir machen" mit dem Knopf "Werde Mitglied".
//
// Auf der Seite:  .machen-reihe mit .aussage und .knopf.knopf-gross
export const bausteinAussageKnopf = defineType({
  name: 'bausteinAussageKnopf',
  title: 'Aussage mit Knopf',
  type: 'object',

  fields: [
    defineField({
      name: 'marke',
      title: 'Kleine Überschrift',
      type: 'uebersetzteZeile',
    }),

    defineField({
      name: 'aussage',
      title: 'Grosse Aussage',
      type: 'uebersetzterText',
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: 'knopf',
      title: 'Knopf',
      type: 'knopf',
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: 'dunkel',
      title: 'Dunkler Abschnitt',
      type: 'boolean',
      initialValue: false,
    }),
  ],

  preview: {
    select: {marke: 'marke.de', aussage: 'aussage.de', knopf: 'knopf.beschriftung.de'},
    prepare({marke, aussage, knopf}) {
      const text = aussage || 'Ohne Text'
      return {
        title: marke || text.slice(0, 40),
        subtitle: 'Aussage mit Knopf' + (knopf ? ' · ' + knopf : ''),
      }
    },
  },
})
