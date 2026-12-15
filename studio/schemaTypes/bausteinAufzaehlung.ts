import {defineField, defineType} from 'sanity'

// Baustein: Aufzaehlung.
//
// Eine Liste mit Punkten, daneben wahlweise ein Absatz mit Link. So steht
// heute der Abschnitt "Ihre Vorteile als Mitglied" da.
//
// Auf der Seite:  .zwei-spalten mit <ul class="vorteile"> links
export const bausteinAufzaehlung = defineType({
  name: 'bausteinAufzaehlung',
  title: 'Aufzählung',
  type: 'object',

  fields: [
    defineField({
      name: 'marke',
      title: 'Kleine Überschrift',
      type: 'uebersetzteZeile',
    }),

    defineField({
      name: 'punkte',
      title: 'Die Punkte',
      type: 'array',
      of: [{type: 'uebersetzterText'}],
      validation: (Rule) => Rule.min(2).error('Eine Aufzählung braucht mindestens zwei Punkte.'),
    }),

    defineField({
      name: 'nebentext',
      title: 'Absatz daneben',
      type: 'textMitLinkUebersetzt',
      description: 'Steht rechts neben der Aufzählung. Leer lassen, wenn die Liste allein stehen soll.',
    }),

    defineField({
      name: 'dunkel',
      title: 'Dunkler Abschnitt',
      type: 'boolean',
      initialValue: false,
    }),
  ],

  preview: {
    select: {marke: 'marke.de', punkte: 'punkte'},
    prepare({marke, punkte}) {
      const anzahl = Array.isArray(punkte) ? punkte.length : 0
      return {
        title: marke || 'Aufzählung',
        subtitle: anzahl + (anzahl === 1 ? ' Punkt' : ' Punkte'),
      }
    },
  },
})
