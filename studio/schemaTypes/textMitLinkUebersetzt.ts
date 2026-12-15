import {defineField, defineType} from 'sanity'

// Ein Absatz, in dem mitten im Satz ein Link steht - in vier Sprachen.
//
// Warum drei Teile statt eines Textfeldes: die Website setzt Texte mit
// textContent ein, damit aus dem Studio nichts in die Seite geraten kann,
// was dort nicht hingehoert. Damit laesst sich kein Link mitten in einen
// Text schreiben. Deshalb wird der Absatz zerlegt - davor, der Link,
// danach. Dieselbe Loesung wie im bestehenden Typ textMitLink.
//
// Bleibt die Beschriftung des Links leer, erscheint ein ganz normaler
// Absatz ohne Link.
export const textMitLinkUebersetzt = defineType({
  name: 'textMitLinkUebersetzt',
  title: 'Absatz mit Link',
  type: 'object',

  fields: [
    defineField({
      name: 'davor',
      title: 'Text davor',
      type: 'uebersetzterText',
    }),

    defineField({
      name: 'linkText',
      title: 'Beschriftung des Links',
      type: 'uebersetzteZeile',
      description: 'Der Teil des Satzes, der anklickbar ist. Leer lassen für einen Absatz ohne Link.',
    }),

    defineField({
      name: 'linkZiel',
      title: 'Ziel des Links',
      type: 'linkZiel',
    }),

    defineField({
      name: 'danach',
      title: 'Text danach',
      type: 'uebersetzterText',
    }),
  ],

  preview: {
    select: {davor: 'davor.de', linkText: 'linkText.de'},
    prepare({davor, linkText}) {
      const anfang = davor || linkText || 'Leer'
      return {title: anfang.slice(0, 60) + '…'}
    },
  },
})
