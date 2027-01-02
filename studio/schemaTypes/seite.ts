import {defineArrayMember, defineField, defineType} from 'sanity'

// Eine Seite der Website.
//
// Anders als die bisherigen Seitentypen gibt es von diesem Dokument
// beliebig viele - hier legt der Kunde neue Unterseiten an. Die Seite
// besteht aus Abschnitten, die er selbst zusammenstellt und sortiert.
//
// Aus jedem Dokument wird eine echte HTML-Datei: die Adresse unten ist
// ihr Dateiname. Die Startseite heisst immer index.html, deshalb hat sie
// keine eigene Adresse.

// Diese Namen sind vergeben und duerfen nicht als Adresse vorkommen.
// index gehoert der Startseite, die drei anderen sind bestehende Dateien
// im Projekt.
const VERGEBEN = ['index', 'praesentation', 'animation', 'seite']

// Macht aus dem Namen einen Dateinamen: Kleinbuchstaben, Umlaute
// ausgeschrieben, Leerzeichen zu Bindestrichen.
//
// Umlaute muessen weg: ein Dateiname mit ä laesst sich zwar anlegen, aber
// in Adressen und auf fremden Servern macht er Aerger. Genau dieselbe
// Verwechslung hat die Website schon einmal lahmgelegt, als die Domain
// von klostergärten.ch auf klostergaerten.ch wechselte.
function zuAdresse(eingabe: string): string {
  return eingabe
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
}

export const seite = defineType({
  name: 'seite',
  title: 'Seite',
  type: 'document',

  groups: [
    {name: 'inhalt', title: 'Inhalt', default: true},
    {name: 'einstellungen', title: 'Einstellungen'},
  ],

  fields: [
    defineField({
      name: 'name',
      title: 'Name der Seite',
      type: 'string',
      description: 'Nur fürs Studio und für den Dateinamen. Was im Menü steht, wird unter "Kopf- und Fusszeile" festgelegt.',
      group: 'einstellungen',
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: 'art',
      title: 'Art der Seite',
      type: 'string',
      options: {
        list: [
          {title: 'Unterseite – schmale Kopfzeile', value: 'innen'},
          {title: 'Startseite – mit Keyvisual und grossem Titel', value: 'start'},
        ],
        layout: 'radio',
      },
      initialValue: 'innen',
      description: 'Es darf nur eine Startseite geben. Sie wird zu index.html.',
      group: 'einstellungen',
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: 'adresse',
      title: 'Adresse',
      type: 'slug',
      description: 'Der Dateiname ohne .html, zum Beispiel "veranstaltungen". Wird aus dem Namen vorgeschlagen.',
      group: 'einstellungen',
      hidden: ({parent}) => parent?.art === 'start',
      options: {
        source: 'name',
        slugify: zuAdresse,

        // Zwei Seiten mit derselben Adresse wuerden dieselbe Datei
        // ueberschreiben - die zweite loeschte die erste.
        isUnique: async (wert, zusammenhang) => {
          const klient = zusammenhang.getClient({apiVersion: '2021-10-21'})
          const eigeneId = (zusammenhang.document?._id || '').replace(/^drafts\./, '')

          const frei = await klient.fetch<boolean>(
            '!defined(*[_type == "seite" && !(_id in [$id, "drafts." + $id]) && adresse.current == $wert][0]._id)',
            {id: eigeneId, wert},
          )

          return frei
        },
      },
      validation: (Rule) =>
        Rule.custom((wert, zusammenhang) => {
          const eltern = zusammenhang.parent as {art?: string} | undefined
          if (eltern?.art === 'start') return true

          const adresse = (wert as {current?: string} | undefined)?.current
          if (!adresse) return 'Bitte eine Adresse festlegen.'
          if (VERGEBEN.indexOf(adresse) > -1) return 'Diese Adresse ist bereits vergeben.'
          return true
        }),
    }),

    defineField({
      name: 'titel',
      title: 'Grosser Titel',
      type: 'uebersetzteZeile',
      description:
        'Nur auf der Startseite: die grosse Zeile unter dem Keyvisual. Sie ist auf "Klostergärten Schweiz" eingemessen – wird sie länger, gehört die Schriftgrösse in css/style.css nachgemessen.',
      group: 'inhalt',
      hidden: ({parent}) => parent?.art !== 'start',
      validation: (Rule) =>
        Rule.custom((wert, zusammenhang) => {
          const eltern = zusammenhang.parent as {art?: string} | undefined
          if (eltern?.art === 'start' && !wert) return 'Die Startseite braucht einen grossen Titel.'
          return true
        }),
    }),

    defineField({
      name: 'seitentitel',
      title: 'Titel im Browser-Tab',
      type: 'uebersetzteZeile',
      description: 'Steht oben im Browser und in den Suchergebnissen.',
      group: 'einstellungen',
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: 'beschreibung',
      title: 'Beschreibung für Suchmaschinen',
      type: 'uebersetzterText',
      description: 'Ein bis zwei Sätze. Erscheint unter dem Titel in den Suchergebnissen.',
      group: 'einstellungen',
    }),

    defineField({
      name: 'ohneScrollen',
      title: 'Passt ohne Scrollen ins Fenster',
      type: 'boolean',
      description: 'Für kurze Seiten wie Kontakt: die Fusszeile sitzt dann unten am Fensterrand. Dazu gehört ein Abschnitt "Adressen und Angaben" mit "Füllt die Seite".',
      initialValue: false,
      group: 'einstellungen',
    }),

    defineField({
      name: 'abschnitte',
      title: 'Die Abschnitte',
      type: 'array',
      description: 'Von oben nach unten. Zum Umsortieren die Abschnitte ziehen.',
      group: 'inhalt',
      of: [
        defineArrayMember({type: 'bausteinAussage'}),
        defineArrayMember({type: 'bausteinAussageBreit'}),
        defineArrayMember({type: 'bausteinAussageKnopf'}),
        defineArrayMember({type: 'bausteinAufruf'}),
        defineArrayMember({type: 'bausteinBild'}),
        defineArrayMember({type: 'bausteinBildGross'}),
        defineArrayMember({type: 'bausteinBilderraster'}),
        defineArrayMember({type: 'bausteinKacheln'}),
        defineArrayMember({type: 'bausteinAufzaehlung'}),
        defineArrayMember({type: 'bausteinBeitraege'}),
        defineArrayMember({type: 'bausteinAngaben'}),
        defineArrayMember({type: 'bausteinFormular'}),
        defineArrayMember({type: 'bausteinPresse'}),
        defineArrayMember({type: 'bausteinBildListe'}),
        defineArrayMember({type: 'bausteinInstagram'}),
      ],
      options: {
        // Das Einfuege-Menue kann die Bausteine auch als Kacheln mit Bild
        // zeigen. Das Bild zeigt den Baustein so, wie er auf der Website
        // aussieht - so muss niemand den Namen deuten.
        //
        // Die Bilder liegen in studio/static/bausteine/ und heissen wie
        // der Baustein. Sie sind Aufnahmen der echten Seiten; aendert
        // sich das Aussehen, gehoeren sie neu gemacht.
        insertMenu: {
          views: [
            {
              name: 'grid',
              previewImageUrl: (baustein) => '/static/bausteine/' + baustein + '.jpg',
            },
            {name: 'list'},
          ],
        },
      },
      validation: (Rule) => Rule.min(1).error('Eine Seite braucht mindestens einen Abschnitt.'),
    }),
  ],

  preview: {
    select: {title: 'name', adresse: 'adresse.current', art: 'art'},
    prepare({title, adresse, art}) {
      return {
        title: title || 'Ohne Namen',
        subtitle: art === 'start' ? 'Startseite · index.html' : (adresse ? adresse + '.html' : 'Ohne Adresse'),
      }
    },
  },
})
