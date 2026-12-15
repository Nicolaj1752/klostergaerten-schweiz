import {defineField, defineType} from 'sanity'

// Baustein: Grosses Bild mit Angaben.
//
// Das Bild ueber die volle Breite, darunter links die Angaben zum Ort und
// rechts ein kurzer Satz. So steht es heute auf der Startseite.
//
// Die Angaben zum Kloster werden nicht uebersetzt - so steht es in der
// Uebersetzungstabelle: Namen von Kloestern und Orten bleiben in ihrer
// Regionalsprache. Der Satz rechts wird uebersetzt.
//
// Auf der Seite:  <section class="schau"> mit .schau-buehne, .schau-info
//                 und .schau-text
export const bausteinBildGross = defineType({
  name: 'bausteinBildGross',
  title: 'Grosses Bild mit Angaben',
  type: 'object',

  fields: [
    defineField({
      name: 'bild',
      title: 'Bild',
      type: 'bildUebersetzt',
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: 'angaben',
      title: 'Angaben unter dem Bild',
      type: 'array',
      of: [{type: 'string'}],
      description: 'Eine Zeile je Angabe, zum Beispiel "Benediktinerinnenkloster Au, SZ". Wird nicht übersetzt – Kloster- und Ortsnamen bleiben in ihrer Sprache.',
    }),

    defineField({
      name: 'text',
      title: 'Satz rechts daneben',
      type: 'uebersetzterText',
      description: 'Leer lassen, wenn nur die Angaben stehen sollen.',
    }),
  ],

  preview: {
    select: {imageUrl: 'bild.asset.url', title: 'bild.alt.de'},
    prepare({imageUrl, title}) {
      return {imageUrl, title: title || 'Bild', subtitle: 'Grosses Bild mit Angaben'}
    },
  },
})
