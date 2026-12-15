import {defineField, defineType} from 'sanity'

// Ein kurzer Text in vier Sprachen - fuer alles, was auf eine Zeile passt:
// kleine Ueberschriften, Knopfbeschriftungen, Bildbeschreibungen.
//
// Fuer laengere Texte gibt es uebersetzterText. Der Unterschied ist nur
// die Groesse des Eingabefeldes, sonst sind beide gleich gebaut.
//
// Deutsch ist Pflicht, die drei anderen Sprachen sind freiwillig. Fehlt
// eine Uebersetzung, zeigt die Website den deutschen Text - der Besucher
// sieht nie eine leere Stelle. Das ist dieselbe Regel wie bisher in
// js/uebersetzungen.js, nur steht die Uebersetzung jetzt beim Text.
export const uebersetzteZeile = defineType({
  name: 'uebersetzteZeile',
  title: 'Text in vier Sprachen',
  type: 'object',

  // Die drei Uebersetzungen liegen zugeklappt unter dem deutschen Text.
  // So sieht der Kunde beim Schreiben zuerst nur Deutsch.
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
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: 'it',
      title: 'Italienisch',
      type: 'string',
      fieldset: 'uebersetzungen',
    }),

    defineField({
      name: 'fr',
      title: 'Französisch',
      type: 'string',
      fieldset: 'uebersetzungen',
    }),

    defineField({
      name: 'en',
      title: 'Englisch',
      type: 'string',
      fieldset: 'uebersetzungen',
    }),
  ],

  preview: {
    select: {title: 'de'},
  },
})
