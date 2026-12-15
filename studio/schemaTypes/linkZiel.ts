import {defineField, defineType} from 'sanity'

// Wohin ein Link fuehrt. Zwei Moeglichkeiten:
//
//   intern - eine Seite dieser Website, aus der Liste gewaehlt
//   extern - eine fremde Adresse, eine Mailadresse, eine Telefonnummer
//   anker  - eine Stelle weiter unten auf derselben Seite
//
// Warum intern eine Auswahl und kein getippter Dateiname: wird eine Seite
// spaeter umbenannt, zeigt der Link weiterhin richtig. Ein getippter Name
// fuehrte dann ins Leere.
export const linkZiel = defineType({
  name: 'linkZiel',
  title: 'Ziel',
  type: 'object',

  fields: [
    defineField({
      name: 'art',
      title: 'Art des Ziels',
      type: 'string',
      options: {
        list: [
          {title: 'Eine Seite dieser Website', value: 'intern'},
          {title: 'Eine fremde Adresse', value: 'extern'},
          {title: 'Eine Stelle auf dieser Seite', value: 'anker'},
        ],
        layout: 'radio',
      },
      initialValue: 'intern',
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: 'seite',
      title: 'Welche Seite',
      type: 'reference',
      to: [{type: 'seite'}],
      hidden: ({parent}) => parent?.art !== 'intern',
      validation: (Rule) =>
        Rule.custom((wert, zusammenhang) => {
          const eltern = zusammenhang.parent as {art?: string} | undefined
          if (eltern?.art === 'intern' && !wert) return 'Bitte eine Seite auswählen.'
          return true
        }),
    }),

    defineField({
      name: 'adresse',
      title: 'Adresse',
      type: 'url',
      description: 'Zum Beispiel https://… oder mailto:info@klostergaerten.ch',
      hidden: ({parent}) => parent?.art !== 'extern',

      // Ohne diese Liste laesst Sanity nur http und https zu. Die Website
      // braucht aber auch Mailadressen und Telefonnummern.
      validation: (Rule) =>
        Rule.uri({scheme: ['http', 'https', 'mailto', 'tel']}).custom((wert, zusammenhang) => {
          const eltern = zusammenhang.parent as {art?: string} | undefined
          if (eltern?.art === 'extern' && !wert) return 'Bitte eine Adresse eintragen.'
          return true
        }),
    }),
    defineField({
      name: 'anker',
      title: 'Stelle auf dieser Seite',
      type: 'string',
      description: 'Die Kennung des Abschnitts, zum Beispiel newsletter. Ohne Raute davor.',
      hidden: ({parent}) => parent?.art !== 'anker',
      validation: (Rule) =>
        Rule.custom((wert, zusammenhang) => {
          const eltern = zusammenhang.parent as {art?: string} | undefined
          if (eltern?.art === 'anker' && !wert) return 'Bitte die Kennung des Abschnitts eintragen.'
          return true
        }),
    }),
  ],
})
