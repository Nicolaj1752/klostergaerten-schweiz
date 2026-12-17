// Kopfzeile und Fusszeile - der Rahmen um die Abschnitte.
//
// Läuft wie js/bausteine.js an zwei Orten: im Erzeuger (Node) und in der
// Vorschau (Browser). Derselbe Grund: zwei Fassungen liefen auseinander,
// und dann zeigte die Vorschau einen anderen Kopf als die fertige Seite.
//
// Der Rahmen kommt aus dem Dokument "Kopf- und Fusszeile" im Studio:
// der Vereinsname, die beiden Menüs und die drei Zeilen zuunterst.
//
// Die Sprachwahl und das Burger-Menü stehen fest - sie haben keinen
// Inhalt, den der Kunde pflegen könnte.
//
// hilfe braucht hier vier Dinge:
//   text(feld, teil)      -> {wert, kennung}  wie bei den Bausteinen
//   menueText(punkt, teil)-> {wert, kennung}  für einen Menüpunkt
//   menueZiel(punkt)      -> die Adresse, auf die der Punkt zeigt
//   startseite            -> die Adresse der Startseite
//   sprache               -> welche Sprache gerade gewählt ist

// Die Bausteine liefern el(). Im Browser steht es am Fenster, in Node
// kommt es über require. Die Bedingung wird im Browser nie wahr, dort
// gibt es kein module - require wird also nie aufgerufen.
const RAHMEN_B =
  typeof module !== "undefined" && module.exports
    ? require("./bausteine.js")
    : window.Bausteine;

const rahmenEl = RAHMEN_B.el;


/* ===== Die vier Sprachen ===== */

// Beschriftung, Sprachkennung und Vorlesename der vier Knöpfe.
const RAHMEN_SPRACHEN = [
  {kurz: "DE", kennung: "de", name: "Deutsch"},
  {kurz: "IT", kennung: "it", name: "Italiano"},
  {kurz: "FR", kennung: "fr", name: "Français"},
  {kurz: "EN", kennung: "en", name: "English"},
];


/* ===== Kopfzeile ===== */

// Die vier Sprachknöpfe. Der gewählte ist ein gefülltes Kästchen, die
// anderen stehen als Schrift da - das macht das CSS über aria-pressed.
function zeichneSprachwahl(sprache) {
  const knoepfe = [];

  RAHMEN_SPRACHEN.forEach(function (eintrag) {
    knoepfe.push(
      rahmenEl("button", {
        type: "button",
        class: "knopf sprache-knopf",
        "data-sprache": eintrag.kennung,
        lang: eintrag.kennung,
        "aria-label": eintrag.name,
        "aria-pressed": eintrag.kennung === sprache ? "true" : "false",
      }, [
        rahmenEl("span", {class: "knopf-text"}, [eintrag.kurz]),
      ]),
    );
  });

  return rahmenEl("div", {class: "sprachwahl", role: "group", "aria-label": "Sprache"}, knoepfe);
}

// Das Menü oben rechts.
function zeichneKopfMenue(punkte, hilfe) {
  const eintraege = [];

  (punkte || []).forEach(function (punkt, nummer) {
    // menueText statt text: welche Kennung ein Menüpunkt bekommt, hängt
    // an seinem Ziel, nicht an seiner Stelle in der Liste. So verrutscht
    // die Übersetzung nicht, wenn der Kunde das Menü umsortiert.
    const beschriftung = hilfe.menueText(punkt, "menue" + nummer);

    const text = rahmenEl("span", {class: "knopf-text", "data-text": beschriftung.kennung}, [beschriftung.wert]);

    // Ein Punkt, der noch nicht aktiv ist, steht ausgebleicht da und ist
    // kein Link - die Seite dahinter gibt es noch nicht. Ein <a> ohne
    // Ziel waere trotzdem anklickbar und fuehrte ins Leere.
    const kaestchen = punkt.nochNichtAktiv
      ? rahmenEl("span", {class: "knopf ruhend", "aria-disabled": "true"}, [text])
      : rahmenEl("a", {class: "knopf", href: hilfe.menueZiel(punkt)}, [text]);

    eintraege.push(
      rahmenEl("li", punkt.nurImKlappmenue ? {class: "nur-menue"} : {}, [kaestchen]),
    );
  });

  return rahmenEl("ul", {class: "kopf-menue"}, eintraege);
}

// Die ganze Kopfzeile.
//
// art "start" bekommt das Keyvisual und den grossen Titel, alles andere
// die schmale Fassung. Das Visual und der Klosterindex bleiben leer:
// js/keyvisual.js zeichnet sie bei jedem Laden neu.
function zeichneKopf(daten, hilfe, art, titel) {
  const name = hilfe.text(daten.vereinsname, "vereinsname");

  const kopf = rahmenEl("header", {class: "kopf"}, [
    // Der Vereinsname führt zurück auf die Startseite. Das CSS dafür
    // steht schon in .kopf-name a: keine Linie, dieselbe Farbe.
    rahmenEl("div", {class: "kopf-name"}, [
      rahmenEl("a", {href: hilfe.startseite, "data-text": name.kennung}, [name.wert]),
    ]),

    rahmenEl("button", {
      class: "burger",
      id: "burger",
      "aria-expanded": "false",
      "aria-controls": "hauptmenue",
      "aria-label": "Menü öffnen",
    }, [
      rahmenEl("span", {class: "burger-balken"}, []),
      rahmenEl("span", {class: "burger-balken"}, []),
      rahmenEl("span", {class: "burger-balken"}, []),
    ]),

    rahmenEl("nav", {id: "hauptmenue", class: "hauptmenue"}, [
      zeichneKopfMenue(daten.menue, hilfe),
      zeichneSprachwahl(hilfe.sprache || "de"),
    ]),
  ]);

  if (art !== "start") {
    return rahmenEl("section", {class: "hero-innen hero-ohne-titel"}, [kopf]);
  }

  const grosserTitel = hilfe.text(titel, "titel");

  return rahmenEl("section", {class: "hero"}, [
    kopf,
    rahmenEl("svg", {class: "keyvisual", role: "img", "aria-label": "Abstrakter Klostergarten von oben"}, []),
    rahmenEl("p", {class: "garten-index"}, []),
    rahmenEl("h1", {class: "titel", "data-text": grosserTitel.kennung}, [grosserTitel.wert]),
  ]);
}


/* ===== Fusszeile ===== */

function zeichneFusszeile(daten, hilfe) {
  const menue = [];

  (daten.fussMenue || []).forEach(function (punkt, nummer) {
    const beschriftung = hilfe.menueText(punkt, "fussMenue" + nummer);

    // Noch nicht aktiv: hier unten genauso ausgebleicht wie oben.
    if (punkt.nochNichtAktiv) {
      menue.push(
        rahmenEl("span", {class: "ruhend", "data-text": beschriftung.kennung}, [beschriftung.wert]),
      );
      return;
    }

    menue.push(
      rahmenEl("a", {href: hilfe.menueZiel(punkt), "data-text": beschriftung.kennung}, [beschriftung.wert]),
    );
  });

  const projekt = hilfe.text(daten.fussProjekt, "fussProjekt");
  const gestaltung = hilfe.text(daten.fussGestaltung, "fussGestaltung");
  const recht = hilfe.text(daten.fussRecht, "fussRecht");

  // "Konzept und Design: …" wird zum Link, sobald im Studio eine
  // Adresse dafür steht. Der ganze Satz ist der Link - ihn mitten im
  // Text aufzuteilen wäre für diese eine Zeile zu umständlich. Er geht
  // in einem neuen Fenster auf, damit die Website offen bleibt.
  let gestaltungAbsatz = {"data-text": gestaltung.kennung};
  let gestaltungInhalt = [gestaltung.wert];

  if (daten.fussGestaltungZiel) {
    gestaltungAbsatz = {};
    gestaltungInhalt = [
      rahmenEl("a", {
        class: "textlink",
        href: daten.fussGestaltungZiel,
        target: "_blank",
        rel: "noopener",
        "data-text": gestaltung.kennung,
      }, [gestaltung.wert]),
    ];
  }

  return rahmenEl("footer", {class: "band dunkel fusszeile"}, [
    rahmenEl("nav", {class: "fuss-menue"}, menue),
    rahmenEl("div", {class: "fuss-angaben"}, [
      rahmenEl("p", {"data-text": projekt.kennung}, RAHMEN_B.mitUmbruechen(projekt.wert)),
      rahmenEl("p", gestaltungAbsatz, gestaltungInhalt),
      rahmenEl("p", {class: "fuss-recht", "data-text": recht.kennung}, [recht.wert]),
    ]),
  ]);
}


/* ===== Hinausgeben ===== */

const Seitenrahmen = {
  zeichneKopf: zeichneKopf,
  zeichneFusszeile: zeichneFusszeile,
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = Seitenrahmen;
} else {
  window.Seitenrahmen = Seitenrahmen;
}
