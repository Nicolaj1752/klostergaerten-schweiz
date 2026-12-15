import {defineField, defineType} from 'sanity'

// Baustein: Bilderraster.
//
// Mehrere Fotos nebeneinander, auf dem Handy untereinander. Auf der
// Startseite sind das die sechs Eindruecke.
//
// Die Fotos duerfen gross hochgeladen werden - die Website fragt sie mit
// hoechstens 1600 Pixel Breite an und laedt sie erst, wenn sie ins Bild
// kommen.
//
// Auf der Seite:  .bilder-raster mit je .bild.bild-laedt
export const bausteinBilderraster = defineType({
  name: 'bausteinBilderraster',
  title: 'Bilderraster',
  type: 'object',

  fields: [
    defineField({
      name: 'marke',
      title: 'Kleine Überschrift',
      type: 'uebersetzteZeile',
      description: 'Zum Beispiel "Eindrücke". Leer lassen, wenn keine gewünscht ist.',
    }),

    defineField({
      name: 'bilder',
      title: 'Die Bilder',
      type: 'array',
      of: [{type: 'bildUebersetzt'}],
      validation: (Rule) => Rule.min(2).error('Ein Raster braucht mindestens zwei Bilder.'),
    }),
  ],

  preview: {
    select: {marke: 'marke.de', bilder: 'bilder', imageUrl: 'bilder.0.asset.url'},
    prepare({marke, bilder, imageUrl}) {
      const anzahl = Array.isArray(bilder) ? bilder.length : 0
      return {
        imageUrl,
        title: marke || 'Bilderraster',
        subtitle: anzahl + (anzahl === 1 ? ' Bild' : ' Bilder'),
      }
    },
  },
})
