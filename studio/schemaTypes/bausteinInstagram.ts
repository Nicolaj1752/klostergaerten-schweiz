import {defineField, defineType} from 'sanity'

// Baustein: Instagram-Feed.
//
// Die Beitraege kommen nicht von uns, sondern von Elfsight. Dort wird
// der Feed eingerichtet, hier steht nur seine Kennung. Elfsight laedt
// die Bilder im Browser nach.
//
// Zwei Dinge, die man wissen sollte:
//
//   Es ist die einzige Stelle der Website, die etwas aus einer CDN
//   nachlaedt. Ohne Netz bleibt der Abschnitt leer.
//
//   Beim Besuch fliessen Daten zu Elfsight und zu Instagram. Das gehoert
//   in die Datenschutzerklaerung.
//
// Auf der Seite:  .block mit .marke und dem leeren div von Elfsight
export const bausteinInstagram = defineType({
  name: 'bausteinInstagram',
  title: 'Instagram-Feed',
  type: 'object',

  fields: [
    defineField({
      name: 'marke',
      title: 'Kleine Überschrift',
      type: 'uebersetzteZeile',
      description: 'Zum Beispiel "Aktuell". Leer lassen, wenn keine gewünscht ist.',
    }),

    defineField({
      name: 'kennung',
      title: 'Kennung des Feeds bei Elfsight',
      type: 'string',
      description:
        'Steht im Einbettungscode von Elfsight im Klassennamen, zum Beispiel "elfsight-app-43c6f36a-289c-4822-b5b7-996053fdc70d". Die ganze Klasse einsetzen genügt, der Rest wird abgeschnitten.',
      validation: (Rule) => Rule.required().error('Ohne Kennung bleibt der Abschnitt leer.'),
    }),

    defineField({
      name: 'dunkel',
      title: 'Dunkel',
      type: 'boolean',
      description: 'Creme auf Dunkelgrün statt umgekehrt.',
      initialValue: false,
    }),
  ],

  preview: {
    select: {marke: 'marke.de', kennung: 'kennung'},
    prepare({marke, kennung}) {
      return {
        title: marke || 'Instagram-Feed',
        subtitle: kennung ? 'Elfsight · ' + kennung : 'Ohne Kennung – wird nicht gezeigt',
      }
    },
  },
})
