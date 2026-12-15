import {defineField, defineType} from 'sanity'

// Baustein: Breite Aussage.
//
// Die Aussage laeuft ueber die halbe Seitenbreite, der Begleittext steht
// darunter statt daneben. Fuer Abschnitte, die mehr Gewicht haben sollen -
// heute fuenfmal verwendet, meist als dunkles Band.
//
// Auf der Seite:  .aussage.aussage-halb und .fliesstext.fliesstext-breit
export const bausteinAussageBreit = defineType({
  name: 'bausteinAussageBreit',
  title: 'Breite Aussage',
  type: 'object',

  fields: [
    defineField({
      name: 'marke',
      title: 'Kleine Überschrift',
      type: 'uebersetzteZeile',
      description: 'Leer lassen, wenn keine gewünscht ist.',
    }),

    defineField({
      name: 'aussage',
      title: 'Grosse Aussage',
      type: 'uebersetzterText',
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: 'begleittext',
      title: 'Begleittext darunter',
      type: 'uebersetzterText',
      description: 'Leer lassen, wenn die Aussage allein stehen soll.',
    }),

    defineField({
      name: 'dunkel',
      title: 'Dunkler Abschnitt',
      type: 'boolean',
      initialValue: false,
    }),
  ],

  preview: {
    select: {marke: 'marke.de', aussage: 'aussage.de', dunkel: 'dunkel'},
    prepare({marke, aussage, dunkel}) {
      const text = aussage || 'Ohne Text'
      return {
        title: marke || text.slice(0, 40),
        subtitle: (dunkel ? 'Dunkel · ' : '') + 'Breite Aussage',
      }
    },
  },
})
