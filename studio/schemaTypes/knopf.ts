import {defineField, defineType} from 'sanity'

// Ein Knopf: Beschriftung und Ziel.
//
// Auf der Seite ist das ein gefuelltes Kaestchen mit schiefer Kante, so
// wie die Menuepunkte oben. Die grosse Fassung (knopf-gross) entsteht
// dort, wo der Baustein sie vorsieht - das muss der Kunde nicht waehlen.
export const knopf = defineType({
  name: 'knopf',
  title: 'Knopf',
  type: 'object',

  fields: [
    defineField({
      name: 'beschriftung',
      title: 'Beschriftung',
      type: 'uebersetzteZeile',
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: 'ziel',
      title: 'Ziel',
      type: 'linkZiel',
      validation: (Rule) => Rule.required(),
    }),
  ],

  preview: {
    select: {title: 'beschriftung.de'},
    prepare({title}) {
      return {title: title || 'Knopf ohne Beschriftung'}
    },
  },
})
