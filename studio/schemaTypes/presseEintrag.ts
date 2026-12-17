import {defineField, defineType} from 'sanity'

// Ein Bericht ueber den Verein in einem anderen Medium.
//
// Nichts davon wird uebersetzt: ein Artikel heisst in jeder Sprache
// gleich und steht in der Sprache, in der er geschrieben wurde - genau
// wie die Namen von Personen und Kloestern.
export const presseEintrag = defineType({
  name: 'presseEintrag',
  title: 'Bericht',
  type: 'object',

  fields: [
    defineField({
      name: 'titel',
      title: 'Titel des Berichts',
      type: 'string',
      description: 'So, wie er im Medium steht.',
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: 'medium',
      title: 'Wo erschienen',
      type: 'string',
      description: 'Zum Beispiel kath.ch oder Basler Zeitung.',
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: 'datum',
      title: 'Wann erschienen',
      type: 'date',
      options: {dateFormat: 'DD.MM.YYYY'},
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: 'adresse',
      title: 'Adresse des Berichts',
      type: 'url',
      description: 'Der Link zum Artikel. Titel, Bild und Knopf führen alle dorthin.',
      validation: (Rule) => Rule.required(),
    }),

    // Freiwillig: nicht zu jedem Bericht gibt es ein brauchbares Bild.
    // Fehlt es, steht der Bericht einfach ohne da.
    defineField({
      name: 'bild',
      title: 'Vorschaubild',
      type: 'bildUebersetzt',
      description:
        'Ein Bildschirmfoto des Artikels oder sein Aufmacherbild. Es wird ganz gezeigt und nicht beschnitten – das Seitenverhältnis darf also beliebig sein.',
    }),
  ],

  preview: {
    select: {title: 'titel', medium: 'medium', datum: 'datum', imageUrl: 'bild.asset.url'},
    prepare({title, medium, datum, imageUrl}) {
      return {
        title: title || 'Ohne Titel',
        subtitle: [medium, datum].filter(Boolean).join(' · '),
        imageUrl,
      }
    },
  },
})
