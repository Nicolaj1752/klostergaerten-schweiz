import {defineField, defineType} from 'sanity'

// Baustein: Bild mit Liste daneben.
//
// Links das Bild mit seinen Angaben darunter, rechts eine Aufzaehlung.
// So steht auf "Über uns" das Foto des Vorstands und daneben, wer darauf
// zu sehen ist.
//
// Es ist dasselbe Zweispaltenraster wie ueberall, dieselbe Liste wie bei
// "Ihre Vorteile als Mitglied" und dasselbe Bildformat wie bei den
// grossen Bildern - nur anders zusammengesetzt.
//
// Auf der Seite:  .zwei-spalten mit .bild.bild-spalte links und
//                 <ul class="vorteile"> rechts
export const bausteinBildListe = defineType({
  name: 'bausteinBildListe',
  title: 'Bild mit Liste daneben',
  type: 'object',

  fields: [
    defineField({
      name: 'marke',
      title: 'Kleine Überschrift',
      type: 'uebersetzteZeile',
    }),

    defineField({
      name: 'bild',
      title: 'Bild',
      type: 'bildUebersetzt',
      description: 'Wird auf 16:9 beschnitten, wie die grossen Bilder der Website.',
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: 'angaben',
      title: 'Angaben unter dem Bild',
      type: 'array',
      of: [{type: 'string'}],
      description:
        'Eine Zeile je Angabe, zum Beispiel wer auf dem Foto zu sehen ist. Wird nicht übersetzt – Namen bleiben Namen.',
    }),

    defineField({
      name: 'punkte',
      title: 'Die Liste daneben',
      type: 'array',
      of: [{type: 'uebersetzterText'}],
      validation: (Rule) => Rule.min(2).error('Eine Liste braucht mindestens zwei Punkte.'),
    }),

    defineField({
      name: 'dunkel',
      title: 'Dunkler Abschnitt',
      type: 'boolean',
      initialValue: false,
    }),
  ],

  preview: {
    select: {marke: 'marke.de', punkte: 'punkte', imageUrl: 'bild.asset.url'},
    prepare({marke, punkte, imageUrl}) {
      const anzahl = Array.isArray(punkte) ? punkte.length : 0
      return {
        title: marke || 'Bild mit Liste daneben',
        subtitle: anzahl + (anzahl === 1 ? ' Punkt' : ' Punkte'),
        imageUrl,
      }
    },
  },
})
