import type {StructureResolver} from 'sanity/structure'

// Die Liste links im Studio.
//
// Oben "Seiten": dort steht jede Seite der Website, zusammengesetzt aus
// Bausteinen. Hier arbeitet der Kunde.
//
// Darunter "Kopf- und Fusszeile": der Vereinsname, die beiden Menues und
// die Zeilen zuunterst - sie gelten fuer alle Seiten gemeinsam.
//
// Zuunterst "Alte Fassung": die fuenf Dokumente, aus denen die Seiten
// uebernommen wurden. Sie werden nicht mehr ausgeliefert und sind nur
// noch das Sicherheitsnetz. Wenn der Baukasten eine Weile ohne Klagen
// laeuft, koennen sie weg - dann faellt auch dieser Eintrag hier raus.
const ALTE_SEITEN = [
  {id: 'seite-start', typ: 'seiteStart', titel: 'Startseite (alt)'},
  {id: 'seite-wissen', typ: 'seiteWissen', titel: 'Wissen (alt)'},
  {id: 'seite-mitgliedschaft', typ: 'seiteMitgliedschaft', titel: 'Mitgliedschaft (alt)'},
  {id: 'seite-kontakt', typ: 'seiteKontakt', titel: 'Kontakt (alt)'},
  {id: 'seite-ueber-uns', typ: 'seiteUeberUns', titel: 'Über uns (alt)'},
]

export const struktur: StructureResolver = (S) =>
  S.list()
    .title('Website')
    .items([
      // Hier wird gearbeitet
      S.listItem()
        .title('Seiten')
        .id('seiten')
        .child(S.documentTypeList('seite').title('Seiten')),

      S.listItem()
        .title('Kopf- und Fusszeile')
        .id('allgemein')
        .child(
          S.document()
            .schemaType('allgemein')
            .documentId('allgemein')
            .title('Kopf- und Fusszeile'),
        ),

      S.divider(),

      S.listItem()
        .title('Alte Fassung')
        .id('alt')
        .child(
          S.list()
            .title('Alte Fassung')
            .items(
              ALTE_SEITEN.map(function (seite) {
                return S.listItem()
                  .title(seite.titel)
                  .id(seite.id)
                  .child(
                    S.document()
                      .schemaType(seite.typ)
                      .documentId(seite.id)
                      .title(seite.titel),
                  )
              }),
            ),
        ),
    ])
