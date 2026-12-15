import {defineField, defineType} from 'sanity'

// Baustein: Aufruf.
//
// Mittig gesetzter Text mit einem grossen Knopf darunter - der Abschluss
// einer Seite. Steht heute auf der Startseite und auf "Über uns".
//
// Zeilenumbrueche im Text werden uebernommen: der Aufruf ist auf breiten
// Schirmen bewusst von Hand umgebrochen. Auf dem Handy blendet das CSS
// die Umbrueche aus, damit der Text von allein fliesst.
//
// Auf der Seite:  <section class="block aufruf"> mit .aussage.aufruf-text
export const bausteinAufruf = defineType({
  name: 'bausteinAufruf',
  title: 'Aufruf',
  type: 'object',

  fields: [
    defineField({
      name: 'text',
      title: 'Text',
      type: 'uebersetzterText',
      description: 'Mittig gesetzt. Zeilenumbrüche werden übernommen – auf dem Handy fliesst der Text trotzdem von allein.',
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: 'knopf',
      title: 'Knopf',
      type: 'knopf',
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: 'dunkel',
      title: 'Dunkler Abschnitt',
      type: 'boolean',
      initialValue: false,
    }),
  ],

  preview: {
    select: {text: 'text.de', knopf: 'knopf.beschriftung.de'},
    prepare({text, knopf}) {
      const anfang = text || 'Ohne Text'
      return {
        title: anfang.slice(0, 40),
        subtitle: 'Aufruf' + (knopf ? ' · ' + knopf : ''),
      }
    },
  },
})
