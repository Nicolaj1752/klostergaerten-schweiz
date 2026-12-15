import {defineField, defineType} from 'sanity'

// Baustein: Aussage mit Begleittext.
//
// Der haeufigste Abschnitt der Website - er kommt heute siebenmal vor:
// links der grosse Aussagesatz, rechts der kleinere Begleittext, darueber
// die kleine Ueberschrift.
//
// Auf der Seite:  <section class="block"> mit .marke und .zwei-spalten
export const bausteinAussage = defineType({
  name: 'bausteinAussage',
  title: 'Aussage mit Begleittext',
  type: 'object',

  fields: [
    defineField({
      name: 'marke',
      title: 'Kleine Überschrift',
      type: 'uebersetzteZeile',
      description: 'Das kleine Wort über dem Abschnitt, zum Beispiel "Vision". Leer lassen, wenn keines gewünscht ist.',
    }),

    defineField({
      name: 'aussage',
      title: 'Grosse Aussage',
      type: 'uebersetzterText',
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: 'begleittext',
      title: 'Begleittext',
      type: 'uebersetzterText',
      description: 'Der kleinere Text rechts daneben. Leer lassen, wenn die Aussage allein stehen soll.',
    }),

    defineField({
      name: 'dunkel',
      title: 'Dunkler Abschnitt',
      type: 'boolean',
      description: 'Creme auf Dunkelgrün statt umgekehrt. Sparsam einsetzen – zwei dunkle Abschnitte hintereinander wirken schwer.',
      initialValue: false,
    }),
  ],

  preview: {
    select: {marke: 'marke.de', aussage: 'aussage.de', dunkel: 'dunkel'},
    prepare({marke, aussage, dunkel}) {
      const text = aussage || 'Ohne Text'
      return {
        title: marke || text.slice(0, 40),
        subtitle: (dunkel ? 'Dunkel · ' : '') + 'Aussage mit Begleittext',
      }
    },
  },
})
