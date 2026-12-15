import {defineField, defineType} from 'sanity'

// Eine Angabe auf der Kontaktseite: eine kleine Ueberschrift und darunter
// entweder ein paar Zeilen oder ein Link.
//
// Die Ueberschrift wird uebersetzt ("Adresse", "Mail", "Spenden"), die
// Zeilen darunter nicht. So steht es in der Uebersetzungstabelle: die
// Postadresse, die Mailadresse und Kontoangaben bleiben, wie sie sind.
export const angabe = defineType({
  name: 'angabe',
  title: 'Angabe',
  type: 'object',

  fields: [
    defineField({
      name: 'marke',
      title: 'Kleine Überschrift',
      type: 'uebersetzteZeile',
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: 'art',
      title: 'Was steht darunter',
      type: 'string',
      options: {
        list: [
          {title: 'Ein paar Zeilen', value: 'zeilen'},
          {title: 'Ein Link', value: 'link'},
        ],
        layout: 'radio',
      },
      initialValue: 'zeilen',
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: 'zeilen',
      title: 'Die Zeilen',
      type: 'text',
      rows: 4,
      description: 'Eine Angabe je Zeile. Wird nicht übersetzt.',
      hidden: ({parent}) => parent?.art !== 'zeilen',
    }),

    defineField({
      name: 'linkText',
      title: 'Beschriftung des Links',
      type: 'uebersetzteZeile',
      hidden: ({parent}) => parent?.art !== 'link',
    }),

    defineField({
      name: 'linkZiel',
      title: 'Ziel des Links',
      type: 'linkZiel',
      hidden: ({parent}) => parent?.art !== 'link',
    }),

    defineField({
      name: 'klein',
      title: 'Klein gesetzt',
      type: 'boolean',
      description: 'Für Nebenangaben wie das Vereinskonto – sie stehen dann im kleineren Fliesstext statt als grosse Aussage.',
      initialValue: false,
    }),
  ],

  preview: {
    select: {title: 'marke.de', zeilen: 'zeilen', linkText: 'linkText.de'},
    prepare({title, zeilen, linkText}) {
      const unten = zeilen || linkText || ''
      return {
        title: title || 'Ohne Überschrift',
        subtitle: unten.split('\n')[0],
      }
    },
  },
})
