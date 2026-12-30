# Sanity CMS – Einrichtung

Alle Texte und alle Bilder der Website kommen aus Sanity. Der Kunde
bearbeitet sie im Studio, ein Erzeuger macht daraus HTML-Dateien.

Projekt: `ag1064vs` · Dataset: `production` (public) · Organisation: `oWH0bgbj0`

Studio: https://klostergaerten.sanity.studio
Vorschau: https://klostergaerten.ch/vorschau-fertig/

## Wie es zusammenhängt

```
studio/schemaTypes/   – welche Felder es gibt (das Studio-Formular)
studio/struktur.ts    – die Liste links im Studio
js/bausteine.js       – zeichnet die Abschnitte
js/seitenrahmen.js    – zeichnet Kopf- und Fusszeile
erzeuger/             – macht daraus die HTML-Dateien
vorschau/             – zeigt eine Seite, während sie bearbeitet wird
```

**Die Seiten sind erzeugt, nicht von Hand geschrieben.** Wer
`index.html` oder `wissen.html` von Hand ändert, verliert die Änderung
beim nächsten Lauf des Erzeugers. Inhalte gehören ins Studio, der Rahmen
in `erzeuger/vorlage.html`.

## Eine Seite besteht aus Bausteinen

Im Studio unter **Seiten** legt der Kunde Seiten an und stellt sie aus
Abschnitten zusammen. Fünfzehn Bausteine stehen zur Wahl – alle benutzen
genau die CSS-Klassen, die es schon gibt:

| Baustein | im CSS |
|---|---|
| Aussage mit Begleittext | `.block` `.marke` `.zwei-spalten` |
| Breite Aussage | `.aussage-halb` `.fliesstext-breit` |
| Aussage mit Knopf | `.machen-reihe` |
| Aufruf | `.block.aufruf` |
| Einzelbild | `.wissen-bild` |
| Grosses Bild mit Angaben | `.schau` |
| Bilderraster | `.bilder-raster` |
| Kacheln (Reihe oder Kreuz) | `.felder` `.felder-kreuz` |
| Aufzählung | `.vorteile` |
| Beitragsliste (mit Zahlung) | `.beitraege` `.twint` |
| Adressen und Angaben | `.anschrift` |
| Anmeldeformular | `.formular` |
| Presseliste | `.zwei-spalten` `.presse-rahmen` |
| Bild mit Liste daneben | `.zwei-spalten` `.bild-spalte` `.vorteile` |
| Instagram-Feed | `.block` `.marke` (der Feed selbst kommt von Elfsight) |

Ein Bericht in der **Presseliste** besteht aus Titel, Medium, Datum,
Adresse und einem freiwilligen Vorschaubild. Titel und Bild führen
beide an dieselbe Adresse. Das Vorschaubild liegt in einem dunkelgrünen
Rahmen; Rahmen und Bild bekommen je eine eigene schiefe Ecke.
Titel, Medium und Datum werden nicht übersetzt – ein Artikel heisst in
jeder Sprache gleich. Das Vorschaubild ist das einzige Bild der Website,
das ganz gezeigt und nicht beschnitten wird: ein Bildschirmfoto mit
angeschnittenem Titel sähe nach Fehler aus.

Unter **Kopf- und Fusszeile** steht ausserdem die *Adresse hinter
"Konzept und Design"*. Ist sie gesetzt, wird die Zeile zuunterst zum
Link und geht in einem neuen Fenster auf; bleibt sie leer, ist die Zeile
gewöhnlicher Text. Der Vereinsname oben links führt immer zurück auf die
Startseite – dafür braucht es nichts einzustellen.

## Ein Reiter, den es noch nicht gibt

Unter **Kopf- und Fusszeile** hat jeder Menüpunkt den Schalter **Noch
nicht aktiv**. Ist er gesetzt, steht der Punkt ausgebleicht im Menü und
ist kein Link – für einen Reiter, dessen Seite erst vorbereitet wird. So
steht "Events" heute da.

Freischalten heisst zweierlei, beides im Studio:

1. die Seite unter **Seiten** veröffentlichen (ein Entwurf wird nicht
   ausgeliefert, der Erzeuger sieht ihn gar nicht),
2. den Schalter **Noch nicht aktiv** ausschalten.

Jeder Abschnitt hat einen Schalter **dunkel**: Creme auf Dunkelgrün statt
umgekehrt. Eine freie Farbwahl gibt es nicht – die Website kennt zwei
Farben.

## Vier Sprachen stehen beim Text

Jedes Textfeld hat vier Felder: **DE · IT · FR · EN**. Deutsch ist
Pflicht, die drei anderen sind freiwillig. Fehlt eine Übersetzung,
erscheint Deutsch – eine leere Stelle gibt es nie.

Der Erzeuger schreibt den deutschen Text fest ins HTML und legt die drei
anderen Sprachen in `js/uebersetzungen-erzeugt.js` ab. **Diese Datei wird
erzeugt und darf nicht von Hand bearbeitet werden.**

Die alte `js/uebersetzungen.js` bleibt als Quelle der Kennungen für Menü
und Fusszeile bestehen, bis auch "Kopf- und Fusszeile" auf die vier
Sprachfelder umgestellt ist.

Nicht übersetzt, mit Absicht: die Namen der Personen, die Postadresse,
die Mailadresse, die Kontoangaben und die Angaben zu einzelnen Klöstern.

## Kennungen dürfen keinen Punkt enthalten

In Sanity ist der Punkt reserviert: `drafts.xy` ist der Entwurf von `xy`.
Eine Dokumentkennung mit Punkt gilt deshalb selbst als Entwurf und ist
ohne Anmeldung nicht lesbar – die Website fände sie nie. Die Kennung
einer Seite ist darum einfach ihre Adresse: `start`, `wissen`,
`mitgliedschaft`, `kontakt`, `ueber-uns`, `presse`.

## Vom Studio auf die Website

```
Publish im Studio
  → Webhook                     (einmal einzurichten, siehe erzeuger/LIESMICH.md)
  → GitHub Action "Seiten bauen"
  → node erzeuger/erzeuge-seiten.js
  → neue HTML-Dateien, committet
  → GitHub Pages liefert aus
```

Zusammen ein bis drei Minuten. Von Hand geht es über *Actions → Seiten
bauen → Run workflow*, oder lokal mit `node erzeuger/erzeuge-seiten.js`.

## Die alten Dokumente

Im Studio liegen unter **Alte Fassung** die fünf Dokumente, aus denen die
Seiten übernommen wurden (`seiteStart`, `seiteWissen` …). Sie werden
nicht mehr ausgeliefert und sind nur noch das Sicherheitsnetz. Läuft der
Baukasten eine Weile ohne Klagen, können sie samt ihren Schema-Dateien
weg.

`js/inhalt.js` gehört ebenfalls dazu: es holte die Texte früher im
Browser nach. Die erzeugten Seiten laden es nicht mehr.
