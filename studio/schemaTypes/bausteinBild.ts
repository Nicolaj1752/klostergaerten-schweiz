import {defineField, defineType} from 'sanity'

// Baustein: Einzelbild.
//
// Ein Foto ueber die volle Breite, ohne Text. Steht heute auf der
// Wissen-Seite zwischen zwei Abschnitten.
//
// Folgt dieser Baustein direkt auf einen dunklen Abschnitt, laesst der
// Erzeuger das Band ins Bild laufen (.band-ueber-bild). Das entscheidet
// er selbst - der Kunde muss nichts einstellen.
//
// Auf der Seite:  <section class="wissen-bild"> mit .bild
export const bausteinBild = defineType({
  name: 'bausteinBild',
  title: 'Einzelbild',
  type: 'object',

  fields: [
    defineField({
      name: 'bild',
      title: 'Bild',
      type: 'bildUebersetzt',
      validation: (Rule) => Rule.required(),
    }),
  ],

  preview: {
    select: {imageUrl: 'bild.asset.url', title: 'bild.alt.de'},
    prepare({imageUrl, title}) {
      return {imageUrl, title: title || 'Bild', subtitle: 'Einzelbild'}
    },
  },
})
