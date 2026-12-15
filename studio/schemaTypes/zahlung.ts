import {defineField, defineType} from 'sanity'

// Der Zahlungsblock neben den Beitraegen.
//
// Er steht bewusst nicht fuer sich: wer den Betrag gelesen hat, soll ihn
// gleich ueberweisen koennen. Deshalb gehoert er in denselben Abschnitt
// wie die Beitragsliste.
//
// Auf dem Handy ist der QR-Code nutzlos - man kann ihn nicht mit dem
// Geraet scannen, das ihn anzeigt. Dort erscheint stattdessen der Knopf.
// Das entscheidet das CSS, nicht der Kunde.
export const zahlung = defineType({
  name: 'zahlung',
  title: 'Zahlung',
  type: 'object',

  fields: [
    defineField({
      name: 'titel',
      title: 'Titel',
      type: 'uebersetzteZeile',
      description: 'Zum Beispiel "Beitrag bezahlen".',
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: 'logo',
      title: 'Logo des Zahlungsdienstes',
      type: 'bildUebersetzt',
    }),

    defineField({
      name: 'code',
      title: 'QR-Code',
      type: 'bildUebersetzt',
      description: 'Wird auf dem Handy ausgeblendet – dort erscheint der Knopf.',
    }),

    defineField({
      name: 'knopfZiel',
      title: 'Ziel des Zahlungsknopfes',
      type: 'url',
      description: 'Der Zahlungslink. Das Knopfbild selbst liegt im Projekt und darf nicht umgefärbt werden – so verlangt es die Marke.',
      validation: (Rule) => Rule.uri({scheme: ['http', 'https']}),
    }),

    defineField({
      name: 'kontoMarke',
      title: 'Überschrift der Bankverbindung',
      type: 'uebersetzteZeile',
      description: 'Zum Beispiel "Oder auf das Vereinskonto".',
    }),

    defineField({
      name: 'kontoAngaben',
      title: 'Die Bankverbindung',
      type: 'text',
      rows: 3,
      description: 'Eine Angabe je Zeile. Wird nicht übersetzt.',
    }),

    defineField({
      name: 'hinweis',
      title: 'Hinweis darunter',
      type: 'uebersetzterText',
    }),
  ],

  preview: {
    select: {title: 'titel.de'},
    prepare({title}) {
      return {title: title || 'Zahlung', subtitle: 'Zahlungsblock'}
    },
  },
})
