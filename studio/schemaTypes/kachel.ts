import {defineField, defineType} from 'sanity'

// Ein Kasten mit Titel und Text, uebersetzbar.
//
// Entspricht dem bestehenden Typ feld, nur in vier Sprachen. Verwendet im
// Baustein "Kacheln" - auf der Website sind das die vier Wissensfelder und
// die drei Personen im Projektteam.
export const kachel = defineType({
  name: 'kachel',
  title: 'Kachel',
  type: 'object',

  fields: [
    defineField({
      name: 'titel',
      title: 'Titel',
      type: 'uebersetzteZeile',
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: 'text',
      title: 'Text',
      type: 'uebersetzterText',
      validation: (Rule) => Rule.required(),
    }),
  ],

  preview: {
    select: {title: 'titel.de', text: 'text.de'},
    prepare({title, text}) {
      return {
        title: title || 'Ohne Titel',
        subtitle: text ? text.slice(0, 60) + '…' : '',
      }
    },
  },
})
