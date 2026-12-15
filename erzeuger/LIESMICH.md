# Der Erzeuger

Macht aus den Seiten im Sanity-Studio fertige HTML-Dateien.

```
node erzeuger/erzeuge-seiten.js
```

Keine npm-Pakete nötig – Node bringt alles mit. Dadurch läuft der
Erzeuger auch in einer GitHub Action, ohne dass vorher etwas
installiert werden muss.

## Was dabei entsteht

| Datei | Inhalt |
|---|---|
| `<adresse>.html` | je eine Datei pro Seite im Studio |
| `js/uebersetzungen-erzeugt.js` | Italienisch, Französisch, Englisch dieser Seiten |
| `sitemap.xml` | die Liste aller Seiten für Google |

**Diese Dateien werden überschrieben.** Änderungen von Hand sind beim
nächsten Lauf weg. Wer etwas ändern will, ändert den Inhalt im Studio
oder den Rahmen in `erzeuger/vorlage.html`.

## Die Platzhalter in der Vorlage

`erzeuger/vorlage.html` ist gewöhnliches HTML. Der Erzeuger ersetzt darin:

| Platzhalter | wird zu |
|---|---|
| `{{SPRACHE}}` | `de` – die Sprache, die fest im HTML steht |
| `{{TITEL}}` | Titel im Browser-Tab |
| `{{BESCHREIBUNG}}` | der Text für Google und die Vorschau beim Teilen |
| `{{ADRESSE}}` | die volle Adresse dieser Seite |
| `{{KOERPER_KLASSE}}` | Klassen am `<body>`, meist leer |
| `{{INHALT}}` | Kopfzeile, Abschnitte, Fusszeile |
| `{{SKRIPTE}}` | die Skripte, die diese Seite braucht |

**Die Platzhalter dürfen in keinem Kommentar der Vorlage vorkommen** –
der Erzeuger ersetzt stur überall, auch innerhalb von `<!-- -->`.
Genau deshalb steht diese Erklärung hier und nicht dort.

## Warum der deutsche Text im HTML steht

Das ist dieselbe Regel wie bisher: geht Sanity nicht, hat jemand kein
Netz oder öffnet die Datei per Doppelklick, steht die Seite trotzdem
vollständig da. Die drei anderen Sprachen holt `js/sprache.js` aus der
erzeugten Übersetzungsdatei.

## Wo der Code liegt

Die Bausteine selbst stehen nicht hier, sondern in `js/bausteine.js`
und `js/seitenrahmen.js`. Beide Dateien laufen an zwei Orten: hier im
Erzeuger und im Browser für die Vorschau im Studio. Eine Fassung für
beides – zwei liefen irgendwann auseinander, und dann zeigte die
Vorschau etwas anderes als die fertige Seite.
