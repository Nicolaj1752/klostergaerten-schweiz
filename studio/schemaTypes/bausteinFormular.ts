import {defineField, defineType} from 'sanity'

// Baustein: Anmeldeformular.
//
// Das Formular selbst - wohin es sendet, der Schutz gegen Roboter, die
// Art der Felder - steht fest im Code. Hier stehen nur die Woerter, die
// der Besucher sieht.
//
// Grund: ein falsch eingestelltes Formular verschickt nichts oder
// verschickt an die falsche Adresse. Das soll niemand aus Versehen
// umstellen koennen.
export const bausteinFormular = defineType({
  name: 'bausteinFormular',
  title: 'Anmeldeformular',
  type: 'object',

  fields: [
    defineField({
      name: 'marke',
      title: 'Kleine Überschrift',
      type: 'uebersetzteZeile',
      description: 'Zum Beispiel "Newsletter".',
    }),

    defineField({
      name: 'aussage',
      title: 'Grosse Aussage',
      type: 'uebersetzterText',
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: 'feldName',
      title: 'Beschriftung des Namensfeldes',
      type: 'uebersetzteZeile',
      initialValue: {de: 'Name und Vorname'},
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: 'feldMail',
      title: 'Beschriftung des Mailfeldes',
      type: 'uebersetzteZeile',
      initialValue: {de: 'E-Mail'},
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: 'knopf',
      title: 'Beschriftung des Knopfes',
      type: 'uebersetzteZeile',
      validation: (Rule) => Rule.required(),
    }),
  ],

  preview: {
    select: {marke: 'marke.de', knopf: 'knopf.de'},
    prepare({marke, knopf}) {
      return {title: marke || 'Formular', subtitle: 'Anmeldeformular' + (knopf ? ' · ' + knopf : '')}
    },
  },
})
