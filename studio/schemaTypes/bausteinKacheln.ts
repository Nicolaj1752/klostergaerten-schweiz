import {defineField, defineType} from 'sanity'

// Baustein: Kacheln.
//
// Mehrere Kaesten mit Titel und Text. Zwei Anordnungen, beide gibt es
// heute schon:
//
//   Reihe  - nebeneinander, wie die drei Personen auf "Über uns"
//   Kreuz  - versetzt angeordnet, wie die vier Wissensfelder
//
// Das Kreuz ist auf genau vier Kacheln eingemessen (.felder-kreuz spricht
// die Kinder 1 bis 4 einzeln an). Bei einer anderen Zahl faellt es auf die
// Reihe zurueck - deshalb die Pruefregel unten.
//
// Auf der Seite:  .felder beziehungsweise .felder.felder-kreuz
export const bausteinKacheln = defineType({
  name: 'bausteinKacheln',
  title: 'Kacheln',
  type: 'object',

  fields: [
    defineField({
      name: 'marke',
      title: 'Kleine Überschrift',
      type: 'uebersetzteZeile',
    }),

    defineField({
      name: 'einleitung',
      title: 'Einleitender Text',
      type: 'uebersetzterText',
      description: 'Steht über den Kacheln. Leer lassen, wenn keiner gewünscht ist.',
    }),

    defineField({
      name: 'anordnung',
      title: 'Anordnung',
      type: 'string',
      options: {
        list: [
          {title: 'Reihe – nebeneinander', value: 'reihe'},
          {title: 'Kreuz – versetzt, nur für genau vier Kacheln', value: 'kreuz'},
        ],
        layout: 'radio',
      },
      initialValue: 'reihe',
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: 'kacheln',
      title: 'Die Kacheln',
      type: 'array',
      of: [{type: 'kachel'}],
      validation: (Rule) =>
        Rule.min(2)
          .error('Es braucht mindestens zwei Kacheln.')
          .custom((wert, zusammenhang) => {
            const eltern = zusammenhang.parent as {anordnung?: string} | undefined
            const anzahl = Array.isArray(wert) ? wert.length : 0
            if (eltern?.anordnung === 'kreuz' && anzahl !== 4) {
              return 'Die Anordnung "Kreuz" ist auf genau vier Kacheln eingemessen.'
            }
            return true
          }),
    }),

    defineField({
      name: 'namenAlsTitel',
      title: 'Titel sind Namen von Personen',
      type: 'boolean',
      description: 'Setzt die Titel etwas kleiner und lässt sie unübersetzt – wie beim Projektteam.',
      initialValue: false,
    }),
  ],

  preview: {
    select: {marke: 'marke.de', kacheln: 'kacheln', anordnung: 'anordnung'},
    prepare({marke, kacheln, anordnung}) {
      const anzahl = Array.isArray(kacheln) ? kacheln.length : 0
      return {
        title: marke || 'Kacheln',
        subtitle: anzahl + ' Kacheln · ' + (anordnung === 'kreuz' ? 'Kreuz' : 'Reihe'),
      }
    },
  },
})
