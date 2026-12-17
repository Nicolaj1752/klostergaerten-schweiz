// Erzeugt aus den Seiten im Sanity-Studio fertige HTML-Dateien.
//
// Aufruf:   node erzeuger/erzeuge-seiten.js
//
// Was dabei entsteht:
//   <adresse>.html              je eine Datei pro Seite im Studio
//   js/uebersetzungen-erzeugt.js  die Übersetzungen dieser Seiten
//   sitemap.xml                 die Liste aller Seiten für Google
//
// Keine npm-Pakete: Node bringt alles mit, was hier gebraucht wird.
// Dadurch läuft der Erzeuger überall, auch in einer GitHub Action, ohne
// dass vorher etwas installiert werden muss.
//
// Der deutsche Text landet dabei fest im HTML. Das ist Absicht und
// dieselbe Regel wie bisher: geht Sanity nicht, hat kein Netz oder öffnet
// jemand die Datei per Doppelklick, steht die Seite trotzdem vollständig
// da. Die drei anderen Sprachen holt js/sprache.js aus der erzeugten
// Übersetzungsdatei.

const fs = require("fs");
const pfad = require("path");

const Bausteine = require("../js/bausteine.js");
const Seitenrahmen = require("../js/seitenrahmen.js");

const WURZEL = pfad.join(__dirname, "..");


/* ===== Festwerte ===== */

const PROJEKT_ID = "ag1064vs";
const DATASET = "production";

// Ohne Umlaut. Die alte Adresse klostergärten.ch steht in den
// handgeschriebenen Seiten noch in canonical und og:url - das ist dort
// ein Fehler, der beim Umstellen dieser Seiten mitkorrigiert gehört.
const BASIS = "https://klostergaerten.ch";

// Grösste Breite, in der Fotos geholt werden - wie in js/inhalt.js.
const BILD_BREITE = 1600;

// Die Kennungen der Menüpunkte und der Fusszeile stammen noch aus der
// Übersetzungstabelle der handgeschriebenen Seiten. Sie hängen am Ziel
// und nicht an der Reihenfolge, damit Umsortieren im Studio nichts
// verschiebt.
//
// Eine neue Seite, die der Kunde anlegt, steht in keiner dieser Zeilen -
// ihr Menüpunkt bleibt deshalb vorerst deutsch. Das löst sich, wenn auch
// "Kopf- und Fusszeile" auf die vier Sprachfelder umgestellt ist.
const MENUE_KENNUNGEN = {
  "index.html": "GLOBAL_001",
  "wissen.html": "GLOBAL_002",
  "mitgliedschaft.html": "GLOBAL_003",
  "kontakt.html": "GLOBAL_004",
  "ueber-uns.html": "GLOBAL_005",
};

// Dasselbe für die festen Felder aus "Kopf- und Fusszeile".
const FESTE_KENNUNGEN = {
  vereinsname: "GLOBAL_010",
  fussProjekt: "FUSS_PROJEKT",
  fussGestaltung: "FUSS_DESIGN",
  fussRecht: "FUSS_RECHT",
};

// Welche Skripte eine Seite braucht. Die Reihenfolge ist nicht beliebig:
// sprache.js läuft vor schief.js, weil die schiefen Kanten die fertigen
// Texte messen sollen und nicht die deutschen.
const SKRIPTE_ALLE = [
  ["js/menue.js", "Das Burger-Menü auf dem Handy"],
  ["js/praesentation.js", "Die Taste P öffnet die Präsentation"],
  ["js/bilder.js", "Nimmt die Ladeanimation weg, sobald ein Foto da ist"],
  ["js/uebersetzungen-erzeugt.js", "Die Übersetzungen dieser Seiten"],
  ["js/sprache.js", "Die Sprachwahl. Vor schief.js, damit die Kanten die fertigen Texte messen"],
  ["js/schief.js", "Schneidet die schiefen Kanten, wenn alles steht"],
  ["assets/js/gsap.min.js", null],
  ["assets/js/ScrollTrigger.min.js", null],
  ["js/einblenden.js", "Blendet die Abschnitte beim Scrollen ein"],
  ["js/anmeldung.js", "Verschickt das Formular und meldet das Ergebnis auf der Seite"],
];

// Nur die Startseite zeichnet das Keyvisual. kloester.js muss davor
// stehen, keyvisual.js greift auf die Liste zu.
const SKRIPTE_START = [
  ["js/kloester.js", "Zuerst die Klosterliste, keyvisual.js greift darauf zu"],
  ["js/keyvisual.js", "Das generative Keyvisual"],
];


/* ===== Die alten Übersetzungen einlesen ===== */

// js/uebersetzungen.js ist eine gewöhnliche Skriptdatei ohne Ausgang -
// sie setzt nur eine Konstante. Deshalb wird sie hier ausgeführt und das
// Ergebnis abgeholt, statt sie einzubinden.
//
// Gebraucht werden daraus nur die Kennungen, die der Kunde nicht im
// Studio pflegt: Menü, Vereinsname und die drei Zeilen der Fusszeile.
function leseAlteUebersetzungen() {
  const datei = pfad.join(WURZEL, "js", "uebersetzungen.js");

  if (!fs.existsSync(datei)) return {};

  const text = fs.readFileSync(datei, "utf8");
  return new Function(text + "\nreturn UEBERSETZUNGEN;")();
}


/* ===== Sanity abfragen ===== */

async function holeInhalte() {
  const abfrage =
    '{"allgemein": *[_id == "allgemein"][0],' +
    ' "seiten": *[_type == "seite"]|order(name asc)}';

  const adresse =
    "https://" + PROJEKT_ID + ".api.sanity.io/v2021-10-21/data/query/" +
    DATASET + "?query=" + encodeURIComponent(abfrage);

  const antwort = await fetch(adresse);

  if (!antwort.ok) {
    throw new Error("Sanity antwortet mit Status " + antwort.status);
  }

  const daten = await antwort.json();
  return daten.result;
}


/* ===== Kleine Helfer ===== */

// Baut aus der Kennung eines Sanity-Bildes die Adresse der Bilddatei -
// dieselbe Rechnung wie in js/inhalt.js.
function bildAdresse(bild) {
  if (!bild || !bild.asset) return "";

  const teile = bild.asset._ref.split("-");

  return (
    "https://cdn.sanity.io/images/" + PROJEKT_ID + "/" + DATASET + "/" +
    teile[1] + "-" + teile[2] + "." + teile[3] +
    "?w=" + BILD_BREITE + "&auto=format"
  );
}

// Der Dateiname einer Seite.
function dateiname(seite) {
  if (seite.art === "start") return "index.html";
  const adresse = seite.adresse && seite.adresse.current;
  return adresse ? adresse + ".html" : null;
}


/* ===== Der Helfer für Bausteine und Rahmen ===== */

// Liefert den deutschen Text und sammelt dabei die Übersetzungen ein.
//
// Die Kennung wird nur gesetzt, wenn es auch etwas zu übersetzen gibt.
// Ein Attribut, hinter dem keine Übersetzung steht, wäre nur Ballast im
// HTML - und js/sprache.js liesse den deutschen Text ohnehin stehen.
function erzeugerHilfe(seitenSchluessel, sammlung, seitenNachId) {
  function text(feld, teil) {
    if (!feld) return {wert: "", kennung: null};

    // Ein einfacher Text stammt aus "Kopf- und Fusszeile" - diese Felder
    // sind noch nicht auf die vier Sprachen umgestellt. Ihre Übersetzung
    // steht in der alten Tabelle.
    if (typeof feld === "string") {
      const feste = FESTE_KENNUNGEN[teil] || null;
      if (feste) sammlung.feste.add(feste);
      return {wert: feld, kennung: feste};
    }

    const kennung = seitenSchluessel + "." + teil;
    const hatUebersetzung = Boolean(feld.it || feld.fr || feld.en);

    if (hatUebersetzung) {
      sammlung.neue[kennung] = {it: feld.it || "", fr: feld.fr || "", en: feld.en || ""};
    }

    return {wert: feld.de || "", kennung: hatUebersetzung ? kennung : null};
  }

  return {
    sprache: "de",
    text: text,

    // Ein Menüpunkt: seine Kennung hängt am Ziel, nicht an seiner Stelle.
    menueText: function (punkt) {
      const feste = MENUE_KENNUNGEN[punkt.ziel] || null;
      if (feste) sammlung.feste.add(feste);
      return {wert: punkt.beschriftung || "", kennung: feste};
    },

    menueZiel: function (punkt) {
      return punkt.ziel || "#";
    },

    // Die Startseite heisst immer index.html, siehe dateiname().
    startseite: "index.html",

    bild: bildAdresse,

    // Ein Link zeigt entweder auf eine Seite dieser Website oder nach
    // draussen. Intern ist es ein Verweis auf ein Dokument - deshalb der
    // Umweg über die Liste der Seiten.
    link: function (ziel) {
      if (!ziel) return "#";
      if (ziel.art === "extern") return ziel.adresse || "#";

      // Eine Stelle weiter unten auf derselben Seite
      if (ziel.art === "anker") return "#" + (ziel.anker || "");

      const verweis = ziel.seite && ziel.seite._ref;
      const datei = verweis ? seitenNachId[verweis] : null;

      if (!datei) {
        sammlung.warnungen.push("Ein Link zeigt auf eine Seite, die es nicht gibt.");
        return "#";
      }

      return datei;
    },
  };
}


/* ===== Eine Seite bauen ===== */

function baueSeite(seite, allgemein, vorlage, sammlung, seitenNachId) {
  const schluessel = seite.art === "start" ? "start" : seite.adresse.current;
  const hilfe = erzeugerHilfe(schluessel, sammlung, seitenNachId);

  const teile = [Seitenrahmen.zeichneKopf(allgemein, hilfe, seite.art, seite.titel)]
    .concat(Bausteine.zeichneAbschnitte(seite.abschnitte, hilfe))
    .concat([Seitenrahmen.zeichneFusszeile(allgemein, hilfe)]);

  let inhalt = "";

  teile.forEach(function (knoten, nummer) {
    if (nummer > 0) inhalt += "\n\n";
    inhalt += Bausteine.zuHtml(knoten, 2);
  });

  // Die Skripte, jeweils mit dem Hinweis darüber, wofür sie da sind.
  const skripte = seite.art === "start" ? SKRIPTE_START.concat(SKRIPTE_ALLE) : SKRIPTE_ALLE;
  let skripteText = "";

  skripte.forEach(function (eintrag, nummer) {
    if (nummer > 0) skripteText += "\n";
    if (eintrag[1]) skripteText += "    <!-- " + eintrag[1] + " -->\n";
    skripteText += '    <script src="' + eintrag[0] + '"></script>';
  });

  const titel = (seite.seitentitel && seite.seitentitel.de) || seite.name || "";
  const beschreibung = (seite.beschreibung && seite.beschreibung.de) || "";
  const datei = dateiname(seite);

  // In Attributwerten dürfen keine Anführungszeichen stehen.
  function fuerAttribut(wert) {
    return String(wert).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  }

  return vorlage
    .replace(/\{\{SPRACHE\}\}/g, "de")
    .replace(/\{\{TITEL\}\}/g, fuerAttribut(titel))
    .replace(/\{\{BESCHREIBUNG\}\}/g, fuerAttribut(beschreibung))
    .replace(/\{\{ADRESSE\}\}/g, BASIS + "/" + (datei === "index.html" ? "" : datei))
    .replace(/\{\{KOERPER_KLASSE\}\}/g, seite.ohneScrollen ? ' class="eine-seite"' : "")
    .replace(/\{\{INHALT\}\}/g, inhalt)
    .replace(/\{\{SKRIPTE\}\}/g, skripteText);
}


/* ===== Die Übersetzungsdatei schreiben ===== */

function baueUebersetzungen(sammlung, alteTabelle) {
  let text =
    "// Die Übersetzungen der erzeugten Seiten.\n" +
    "//\n" +
    "// ERZEUGT - nicht von Hand ändern. Beim nächsten Lauf von\n" +
    "// erzeuger/erzeuge-seiten.js wäre jede Änderung wieder weg.\n" +
    "// Die Texte stehen im Studio, je einmal für Deutsch, Italienisch,\n" +
    "// Französisch und Englisch.\n" +
    "//\n" +
    "// Deutsch fehlt hier mit Absicht: es steht fest im HTML und ist die\n" +
    "// Rückfallebene. Fehlt eine Übersetzung, bleibt der deutsche Text\n" +
    "// stehen - eine leere Stelle gibt es nie.\n" +
    "\n" +
    "const UEBERSETZUNGEN = {\n";

  const zeilen = [];

  // Zuerst die Kennungen aus der alten Tabelle: Menü, Vereinsname,
  // Fusszeile. Nur die, die auch wirklich vorkommen.
  Array.from(sammlung.feste).sort().forEach(function (kennung) {
    const eintrag = alteTabelle[kennung];
    if (!eintrag) return;
    zeilen.push(eintragZuText(kennung, eintrag));
  });

  // Dann die Texte aus den Bausteinen.
  Object.keys(sammlung.neue).sort().forEach(function (kennung) {
    zeilen.push(eintragZuText(kennung, sammlung.neue[kennung]));
  });

  text += zeilen.join(",\n\n") + "\n};\n";

  return text;
}

// Ein einzelner Eintrag der Tabelle.
function eintragZuText(kennung, eintrag) {
  const teile = [];

  ["it", "fr", "en"].forEach(function (sprache) {
    if (!eintrag[sprache]) return;
    teile.push("    " + sprache + ": " + JSON.stringify(eintrag[sprache]));
  });

  // Kennungen mit einem Punkt darin sind keine gültigen Namen in
  // JavaScript und brauchen Anführungszeichen.
  const name = kennung.indexOf(".") > -1 ? JSON.stringify(kennung) : kennung;

  return "  " + name + ": {\n" + teile.join(",\n") + "\n  }";
}


/* ===== Die Sitemap schreiben ===== */

// Liste aller Seiten für Google.
//
// Gelesen wird das Verzeichnis selbst und nicht nur das Studio: solange
// noch handgeschriebene Seiten danebenliegen, gehören auch sie hinein.
// Nach der vollständigen Umstellung bleibt dasselbe Vorgehen richtig.
function baueSitemap() {
  // Die interne Präsentation und die Animationswerkstatt gehören nicht
  // in die Suche - so steht es auch in robots.txt.
  const INTERN = ["praesentation.html", "animation.html"];

  const dateien = fs.readdirSync(WURZEL).filter(function (name) {
    if (!name.endsWith(".html")) return false;
    return INTERN.indexOf(name) === -1;
  });

  dateien.sort();

  let text =
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    "<!-- ERZEUGT von erzeuger/erzeuge-seiten.js - nicht von Hand ändern. -->\n" +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';

  // Die Startseite zuerst und mit dem höchsten Gewicht.
  if (dateien.indexOf("index.html") > -1) {
    text += "  <url>\n    <loc>" + BASIS + "/</loc>\n    <priority>1.0</priority>\n  </url>\n";
  }

  dateien.forEach(function (name) {
    if (name === "index.html") return;
    text += "  <url>\n    <loc>" + BASIS + "/" + name + "</loc>\n    <priority>0.8</priority>\n  </url>\n";
  });

  return text + "</urlset>\n";
}


/* ===== Der Durchlauf ===== */

async function hauptlauf() {
  const vorlage = fs.readFileSync(pfad.join(__dirname, "vorlage.html"), "utf8");
  const alteTabelle = leseAlteUebersetzungen();

  const inhalte = await holeInhalte();

  if (!inhalte || !inhalte.allgemein) {
    throw new Error('Das Dokument "Kopf- und Fusszeile" fehlt im Studio.');
  }

  const seiten = inhalte.seiten || [];

  if (seiten.length === 0) {
    console.log("Es gibt noch keine Seiten im Studio. Nichts zu tun.");
    return;
  }

  // Welches Dokument wird zu welcher Datei - für die internen Links.
  const seitenNachId = {};
  const vergeben = {};
  const fehler = [];
  let startseiten = 0;

  seiten.forEach(function (seite) {
    const datei = dateiname(seite);

    if (!datei) {
      fehler.push('Die Seite "' + (seite.name || seite._id) + '" hat keine Adresse.');
      return;
    }

    if (vergeben[datei]) {
      fehler.push("Zwei Seiten wollen beide " + datei + " heissen.");
      return;
    }

    if (seite.art === "start") startseiten += 1;

    vergeben[datei] = true;
    seitenNachId[seite._id] = datei;
  });

  if (startseiten > 1) {
    fehler.push("Es gibt " + startseiten + " Startseiten. Es darf nur eine geben.");
  }

  if (fehler.length > 0) {
    fehler.forEach(function (zeile) {
      console.error("Fehler: " + zeile);
    });
    throw new Error("Abgebrochen - im Studio stimmt etwas nicht.");
  }

  // Alles, was beim Zeichnen anfällt: Übersetzungen und Hinweise.
  const sammlung = {neue: {}, feste: new Set(), warnungen: []};

  const geschrieben = [];

  seiten.forEach(function (seite) {
    const datei = dateiname(seite);
    const html = baueSeite(seite, inhalte.allgemein, vorlage, sammlung, seitenNachId);

    fs.writeFileSync(pfad.join(WURZEL, datei), html, "utf8");
    geschrieben.push(datei);
  });

  fs.writeFileSync(
    pfad.join(WURZEL, "js", "uebersetzungen-erzeugt.js"),
    baueUebersetzungen(sammlung, alteTabelle),
    "utf8",
  );

  fs.writeFileSync(pfad.join(WURZEL, "sitemap.xml"), baueSitemap(), "utf8");

  // Bericht
  console.log("Geschrieben:");
  geschrieben.forEach(function (datei) {
    console.log("  " + datei);
  });
  console.log("  js/uebersetzungen-erzeugt.js  (" +
    (Object.keys(sammlung.neue).length + sammlung.feste.size) + " Kennungen)");
  console.log("  sitemap.xml");

  if (sammlung.warnungen.length > 0) {
    console.log("");
    console.log("Hinweise:");
    Array.from(new Set(sammlung.warnungen)).forEach(function (zeile) {
      console.log("  " + zeile);
    });
  }
}

hauptlauf().catch(function (fehler) {
  console.error(String(fehler.message || fehler));
  process.exit(1);
});
