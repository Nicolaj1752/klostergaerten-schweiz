import {defineField, defineType} from 'sanity'

// Ein laengerer Text in vier Sprachen - fuer Aussagesaetze und
// Begleittexte. Gleich gebaut wie uebersetzteZeile, nur mit groesserem
// Eingabefeld.
//
// Ein Zeilenumbruch im Studio wird auf der Seite zu einem echten Umbruch.
// Das gilt in jeder Sprache einzeln: der deutsche Satz darf anders
// umbrechen als der englische.
export const uebersetzterText = defineType({
  name: 'uebersetzterText',
  title: 'Längerer Text in vier Sprachen',
  type: 'object',

  fieldsets: [
    {
      name: 'uebersetzungen',
      title: 'Übersetzungen',
      options: {collapsible: true, collapsed: true},
    },
  ],

  fields: [
    defineField({
      name: 'de',
      title: 'Deutsch',
      type: 'text',
      rows: 5,
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: 'it',
      title: 'Italienisch',
      type: 'text',
      rows: 5,
      fieldset: 'uebersetzungen',
    }),

    defineField({
      name: 'fr',
      title: 'Französisch',
      type: 'text',
      rows: 5,
      fieldset: 'uebersetzungen',
    }),

    defineField({
      name: 'en',
      title: 'Englisch',
      type: 'text',
      rows: 5,
      fieldset: 'uebersetzungen',
    }),
  ],

  preview: {
    select: {title: 'de'},
    prepare({title}) {
      const text = title || 'Leer'
      return {title: text.length > 60 ? text.slice(0, 60) + '…' : text}
    },
  },
})
