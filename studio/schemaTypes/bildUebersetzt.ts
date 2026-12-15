import {defineField, defineType} from 'sanity'

// Ein Foto mit seiner Bildbeschreibung in vier Sprachen.
//
// Gleich wie der bestehende Typ bild, nur ist die Beschreibung hier
// uebersetzbar. Der alte Typ bleibt daneben bestehen, solange die fuenf
// handgeschriebenen Seiten ihn noch verwenden.
//
// Die Beschreibung ist Pflicht: sie wird vorgelesen, wenn jemand die Seite
// nicht sehen kann, und sie erscheint, solange das Foto noch laedt.
export const bildUebersetzt = defineType({
  name: 'bildUebersetzt',
  title: 'Bild',
  type: 'image',

  fields: [
    defineField({
      name: 'alt',
      title: 'Bildbeschreibung',
      type: 'uebersetzteZeile',
      description: 'Was ist zu sehen? Ein kurzer Satz, zum Beispiel "Klostergarten in voller Blüte".',
      validation: (Rule) => Rule.required(),
    }),
  ],

  preview: {
    select: {imageUrl: 'asset.url', title: 'alt.de'},
  },
})
