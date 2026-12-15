import type {StructureResolver} from 'sanity/structure'

// Die Liste links im Studio.
//
// Oben die festen Seiten: von jeder gibt es genau eine, deshalb fuehrt
// der Eintrag direkt zum immer gleichen Dokument. Die Kennungen stehen
// auch im HTML im Attribut data-seite - beide muessen uebereinstimmen,
// sonst findet die Website ihre Texte nicht.
//
// Darunter "Seiten": dort legt der Kunde neue Unterseiten an und stellt
// sie aus Bausteinen zusammen.
const FESTE_SEITEN = [
  {id: 'allgemein', typ: 'allgemein', titel: 'Kopf- und Fusszeile'},
  {id: 'seite-start', typ: 'seiteStart', titel: 'Startseite'},
  {id: 'seite-wissen', typ: 'seiteWissen', titel: 'Wissen'},
  {id: 'seite-mitgliedschaft', typ: 'seiteMitgliedschaft', titel: 'Mitgliedschaft'},
  {id: 'seite-kontakt', typ: 'seiteKontakt', titel: 'Kontakt'},
  {id: 'seite-ueber-uns', typ: 'seiteUeberUns', titel: 'Über uns'},
]

export const struktur: StructureResolver = (S) =>
  S.list()
    .title('Website')
    .items([
      ...FESTE_SEITEN.map(function (seite) {
        return S.listItem()
          .title(seite.titel)
          .id(seite.id)
          .child(S.document().schemaType(seite.typ).documentId(seite.id).title(seite.titel))
      }),

      S.divider(),

      // Hier darf der Kunde selbst anlegen, umbenennen und loeschen.
      S.listItem()
        .title('Seiten')
        .id('seiten')
        .child(S.documentTypeList('seite').title('Seiten')),
    ])
