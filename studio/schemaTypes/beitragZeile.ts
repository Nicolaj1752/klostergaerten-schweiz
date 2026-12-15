import {defineField, defineType} from 'sanity'

// Eine Zeile in der Beitragsliste: links die Art der Mitgliedschaft,
// rechts der Betrag.
//
// Auch der Betrag ist uebersetzbar. Grund: "CHF 45.- pro Jahr" heisst auf
// Englisch "CHF 45.- per year" - die Zahl bleibt, das Wort daneben nicht.
export const beitragZeile = defineType({
  name: 'beitragZeile',
  title: 'Beitrag',
  type: 'object',

  fields: [
    defineField({
      name: 'bezeichnung',
      title: 'Bezeichnung',
      type: 'uebersetzteZeile',
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: 'betrag',
      title: 'Betrag',
      type: 'uebersetzteZeile',
      description: 'Zum Beispiel "CHF 45.– pro Jahr".',
      validation: (Rule) => Rule.required(),
    }),
  ],

  preview: {
    select: {title: 'bezeichnung.de', subtitle: 'betrag.de'},
  },
})
