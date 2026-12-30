// Die Bausteine, aus denen der Kunde eine Seite zusammenstellt.
//
// Diese Datei läuft an zwei Orten:
//
//   im Browser - für die Vorschau im Studio (window.Bausteine)
//   in Node    - für den Erzeuger, der die HTML-Dateien schreibt
//
// Beides aus einer Datei, mit Absicht. Zwei getrennte Fassungen würden
// irgendwann auseinanderlaufen, und dann zeigte die Vorschau etwas
// anderes als die fertige Seite.
//
// Wie das geht: die Bausteine bauen keine HTML-Zeichenkette und keine
// DOM-Elemente, sondern eine einfache Beschreibung aus Objekten. Zwei
// kleine Übersetzer machen daraus das eine oder das andere.
//
//   el("p", {class: "marke"}, ["Vision"])
//     -> zuHtml(...)  ergibt  <p class="marke">Vision</p>
//     -> zuDom(...)   ergibt  ein echtes <p>-Element
//
// Die Klassennamen unten sind dieselben wie in den handgeschriebenen
// Seiten. Das ist der ganze Trick: der Kunde setzt zusammen, was es
// schon gibt - es entsteht kein neues Aussehen.


/* ===== Ein Element beschreiben ===== */

// name          das Tag, zum Beispiel "p"
// eigenschaften die Attribute, zum Beispiel {class: "marke"}
// kinder        Text (Zeichenkette) oder weitere Elemente
function el(name, eigenschaften, kinder) {
  return {
    name: name,
    eigenschaften: eigenschaften || {},
    kinder: kinder || [],
  };
}

// Diese Tags haben nie ein schliessendes Gegenstück.
const LEERE_TAGS = ["img", "br", "input", "meta", "link"];

// Der Zugang zum Formulardienst und der Betreff der Mail. Beide stehen
// hier und nicht im Studio: ein falsch eingestelltes Formular verschickt
// nichts oder an die falsche Adresse.
//
// Der Schluessel darf offen dastehen - damit laesst sich nur an die eine
// dort hinterlegte Adresse senden.
const FORMULAR_SCHLUESSEL = "c18bbfd7-5a97-4fd6-a560-267ee5b42f7b";
const FORMULAR_BETREFF = "Newsletter-Anmeldung über klostergaerten.ch";

// Diese Tags stehen mitten im Satz und dürfen nicht auf eine eigene Zeile
// gesetzt werden - der Umbruch wäre sonst im Text als Leerzeichen sichtbar.
const INLINE_TAGS = ["br", "a", "span", "em", "strong", "b", "i"];

// Wirft leere Einträge aus einer Kinderliste. So darf ein Baustein
// einfach null einsetzen, wo ein Teil fehlt, statt vorher zu prüfen.
function nurEchte(liste) {
  const heraus = [];

  liste.forEach(function (eintrag) {
    if (eintrag !== null && eintrag !== undefined && eintrag !== false && eintrag !== "") {
      heraus.push(eintrag);
    }
  });

  return heraus;
}


/* ===== Ausgabe 1: HTML als Text (für den Erzeuger in Node) ===== */

// Macht Zeichen unschädlich, die im HTML eine Bedeutung haben.
//
// Wichtig für die Sicherheit: im Studio darf jemand "<script>" in ein
// Textfeld tippen. Im Browser verhindert textContent, dass daraus Code
// wird. Beim Schreiben einer Datei gibt es diesen Schutz nicht - hier
// ist diese Funktion die einzige Stelle, die ihn herstellt.
function entschaerfe(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

// Zusätzlich die Anführungszeichen: ein Attributwert steht in solchen.
function entschaerfeWert(text) {
  return entschaerfe(text).replace(/"/g, "&quot;");
}

// Baut aus der Beschreibung eine HTML-Zeichenkette.
//
// Der Einzug ist nur Kosmetik, aber er macht die erzeugten Dateien
// lesbar - jemand soll sie öffnen und verstehen können, so wie die
// handgeschriebenen Seiten.
function zuHtml(knoten, tiefe) {
  const einzug = "  ".repeat(tiefe || 0);

  if (typeof knoten === "string") return einzug + entschaerfe(knoten);

  let eigenschaften = "";

  Object.keys(knoten.eigenschaften).forEach(function (name) {
    const wert = knoten.eigenschaften[name];
    if (wert === null || wert === undefined || wert === false) return;

    // Attribute ohne Wert, zum Beispiel hidden
    if (wert === true) {
      eigenschaften += " " + name;
      return;
    }

    eigenschaften += " " + name + '="' + entschaerfeWert(wert) + '"';
  });

  if (LEERE_TAGS.indexOf(knoten.name) > -1) {
    return einzug + "<" + knoten.name + eigenschaften + " />";
  }

  const kinder = nurEchte(knoten.kinder);

  // Enthält ein Element nur Text und Inline-Tags, bleibt alles auf einer
  // Zeile. Das ist nicht nur schöner: der Einzug schöbe sonst echte
  // Leerzeichen mitten in den Satz - vor jedes <br> und um jeden Link.
  const alleInline = kinder.every(function (kind) {
    if (typeof kind === "string") return true;
    return INLINE_TAGS.indexOf(kind.name) > -1;
  });

  if (alleInline) {
    let inhalt = "";
    kinder.forEach(function (kind) {
      inhalt += zuHtml(kind, 0);
    });
    return einzug + "<" + knoten.name + eigenschaften + ">" + inhalt + "</" + knoten.name + ">";
  }

  let inneres = "";

  kinder.forEach(function (kind) {
    inneres += "\n" + zuHtml(kind, (tiefe || 0) + 1);
  });

  return (
    einzug + "<" + knoten.name + eigenschaften + ">" +
    inneres + "\n" +
    einzug + "</" + knoten.name + ">"
  );
}


/* ===== Ausgabe 2: echte Elemente (für die Vorschau im Browser) ===== */

// Eine Zeichnung lebt in einem eigenen Namensraum. Mit createElement
// entstünde ein Element, das der Browser nicht als SVG erkennt - es
// bliebe unsichtbar. Dieselbe Regel steht in js/keyvisual.js.
const SVG_RAUM = "http://www.w3.org/2000/svg";

// imSvg ist true, sobald wir innerhalb eines <svg> sind: alles darin
// gehört in denselben Raum, nicht nur das <svg> selbst.
function zuDom(knoten, imSvg) {
  if (typeof knoten === "string") return document.createTextNode(knoten);

  const zeichnung = imSvg === true || knoten.name === "svg";

  const element = zeichnung
    ? document.createElementNS(SVG_RAUM, knoten.name)
    : document.createElement(knoten.name);

  Object.keys(knoten.eigenschaften).forEach(function (name) {
    const wert = knoten.eigenschaften[name];
    if (wert === null || wert === undefined || wert === false) return;

    element.setAttribute(name, wert === true ? "" : wert);
  });

  nurEchte(knoten.kinder).forEach(function (kind) {
    element.appendChild(zuDom(kind, zeichnung));
  });

  return element;
}


/* ===== Texte und Sprachen ===== */

// Zerlegt einen Text an den Zeilenumbrüchen und setzt echte <br> dazwischen.
//
// Vor jedem Umbruch steht ein Leerzeichen - genau wie in den
// handgeschriebenen Seiten. Auf dem Handy blendet das CSS die <br> im
// Aufruf aus, damit der Text von allein fliesst; ohne das Leerzeichen
// klebten die Wörter dann aneinander ("undvernetzen").
function mitUmbruechen(text) {
  const zeilen = String(text).split("\n");
  const kinder = [];

  zeilen.forEach(function (zeile, nummer) {
    if (nummer > 0) {
      kinder.push(" ");
      kinder.push(el("br", {}, []));
    }
    kinder.push(zeile);
  });

  return kinder;
}

// Baut ein Textelement aus einem übersetzten Feld.
//
// Ist das Feld leer, kommt null zurück. Der Baustein setzt es dann
// einfach nicht - so verschwindet zum Beispiel die kleine Überschrift,
// wenn der Kunde keine eingetragen hat.
function textFeld(hilfe, feld, teil, tag, klasse) {
  if (!feld) return null;

  const gesetzt = hilfe.text(feld, teil);
  if (!gesetzt || !gesetzt.wert) return null;

  return el(tag, {class: klasse, "data-text": gesetzt.kennung}, mitUmbruechen(gesetzt.wert));
}

// Ein Knopf: gefülltes Kästchen mit Beschriftung.
function knopfFeld(hilfe, knopf, teil, gross) {
  if (!knopf || !knopf.beschriftung) return null;

  // teil ist leer, wenn der Baustein nur einen Knopf hat - dann entfiele
  // sonst ein Punkt zu viel in der Kennung ("k3..knopf").
  const gesetzt = hilfe.text(knopf.beschriftung, teil ? teil + ".knopf" : "knopf");

  return el("a", {class: gross ? "knopf knopf-gross" : "knopf", href: hilfe.link(knopf.ziel)}, [
    el("span", {class: "knopf-text", "data-text": gesetzt.kennung}, [gesetzt.wert]),
  ]);
}

// Die Klasse des Abschnitts. Dunkel heisst immer auch Band: nur ein Band
// bekommt von schief.js die schräge Kante zum nächsten Abschnitt.
function abschnittKlasse(grund, dunkel) {
  return dunkel ? "band " + grund + " dunkel" : grund;
}


/* ===== Die Bausteine ===== */

// Aussage mit Begleittext - der häufigste Abschnitt der Website.
// Links die grosse Aussage, rechts der kleinere Text daneben.
function zeichneAussage(a, h) {
  return el("section", {class: abschnittKlasse("block", a.dunkel)}, [
    textFeld(h, a.marke, "marke", "p", "marke"),
    el("div", {class: "zwei-spalten"}, [
      textFeld(h, a.aussage, "aussage", "h2", "aussage"),
      textFeld(h, a.begleittext, "begleittext", "p", "fliesstext tief"),
    ]),
  ]);
}

// Breite Aussage - die Aussage über die halbe Breite, der Text darunter.
function zeichneAussageBreit(a, h) {
  return el("section", {class: abschnittKlasse("block", a.dunkel)}, [
    textFeld(h, a.marke, "marke", "p", "marke"),
    textFeld(h, a.aussage, "aussage", "h2", "aussage aussage-halb"),
    textFeld(h, a.begleittext, "begleittext", "p", "fliesstext fliesstext-breit"),
  ]);
}

// Aussage mit Knopf - links der Satz, rechts ein grosser Knopf.
function zeichneAussageKnopf(a, h) {
  return el("section", {class: abschnittKlasse("block", a.dunkel)}, [
    textFeld(h, a.marke, "marke", "p", "marke"),
    el("div", {class: "machen-reihe"}, [
      textFeld(h, a.aussage, "aussage", "h2", "aussage"),
      el("div", {class: "machen-knopf"}, [knopfFeld(h, a.knopf, "", true)]),
    ]),
  ]);
}

// Aufruf - mittig gesetzter Text mit grossem Knopf darunter.
function zeichneAufruf(a, h) {
  return el("section", {class: abschnittKlasse("block aufruf", a.dunkel)}, [
    textFeld(h, a.text, "text", "p", "aussage aufruf-text"),
    knopfFeld(h, a.knopf, "", true),
  ]);
}

// Einzelbild über die volle Breite.
function zeichneBild(a, h) {
  const beschreibung = h.text(a.bild && a.bild.alt, "alt");

  return el("section", {class: "wissen-bild"}, [
    el("div", {class: "bild"}, [
      el("img", {
        src: h.bild(a.bild),
        alt: beschreibung.wert,
        "data-text-alt": beschreibung.kennung,
        loading: "lazy",
      }, []),
    ]),
  ]);
}

// Grosses Bild mit Angaben darunter - links der Ort, rechts ein Satz.
function zeichneBildGross(a, h) {
  const beschreibung = h.text(a.bild && a.bild.alt, "alt");

  // Die Angaben zum Kloster werden nicht übersetzt - Orts- und
  // Klosternamen bleiben in ihrer Regionalsprache.
  const zeilen = [];

  (a.angaben || []).forEach(function (zeile) {
    zeilen.push(el("div", {}, [zeile]));
  });

  return el("section", {class: "schau"}, [
    el("div", {class: "schau-buehne bild"}, [
      el("img", {
        src: h.bild(a.bild),
        alt: beschreibung.wert,
        "data-text-alt": beschreibung.kennung,
      }, []),
    ]),
    el("div", {class: "schau-fuss"}, [
      el("div", {class: "schau-info"}, zeilen),
      textFeld(h, a.text, "text", "p", "schau-text"),
    ]),
  ]);
}

// Bilderraster - mehrere Fotos nebeneinander.
function zeichneBilderraster(a, h) {
  const bilder = [];

  (a.bilder || []).forEach(function (bild, nummer) {
    const beschreibung = h.text(bild.alt, "bild" + nummer);

    bilder.push(
      el("div", {class: "bild bild-laedt"}, [
        el("img", {
          loading: "lazy",
          src: h.bild(bild),
          alt: beschreibung.wert,
          "data-text-alt": beschreibung.kennung,
        }, []),
      ]),
    );
  });

  return el("section", {class: "block"}, [
    textFeld(h, a.marke, "marke", "p", "marke"),
    el("div", {class: "bilder-raster"}, bilder),
  ]);
}

// Kacheln - Kästen mit Titel und Text, als Reihe oder als Kreuz.
function zeichneKacheln(a, h) {
  const kacheln = [];

  (a.kacheln || []).forEach(function (kachel, nummer) {
    // Namen von Personen werden nicht übersetzt, deshalb bekommen sie
    // keine Kennung - so steht es in der Übersetzungstabelle.
    const titel = a.namenAlsTitel
      ? el("h2", {class: "feld-titel feld-name"}, [h.text(kachel.titel, "kachel" + nummer + ".titel").wert])
      : textFeld(h, kachel.titel, "kachel" + nummer + ".titel", "h2", "feld-titel");

    kacheln.push(
      el("div", {class: "feld"}, [
        titel,
        textFeld(h, kachel.text, "kachel" + nummer + ".text", "p", "fliesstext"),
      ]),
    );
  });

  const raster = a.anordnung === "kreuz" ? "felder felder-kreuz" : "felder";

  return el("section", {class: "block"}, [
    textFeld(h, a.marke, "marke", "p", "marke"),
    textFeld(h, a.einleitung, "einleitung", "p", "fliesstext fliesstext-breit felder-einleitung"),
    el("div", {class: raster}, kacheln),
  ]);
}

// Aufzählung - eine Liste mit Punkten, daneben wahlweise ein Absatz.
function zeichneAufzaehlung(a, h) {
  const punkte = [];

  (a.punkte || []).forEach(function (punkt, nummer) {
    const gesetzt = h.text(punkt, "punkt" + nummer);
    punkte.push(el("li", {"data-text": gesetzt.kennung}, mitUmbruechen(gesetzt.wert)));
  });

  return el("section", {class: abschnittKlasse("block", a.dunkel)}, [
    textFeld(h, a.marke, "marke", "p", "marke"),
    el("div", {class: "zwei-spalten"}, [
      el("ul", {class: "vorteile"}, punkte),
      zeichneAbsatzMitLink(a.nebentext, h, "nebentext", "fliesstext tief"),
    ]),
  ]);
}

// Beitragsliste - links die Bezeichnung, rechts der Betrag.
function zeichneBeitraege(a, h) {
  const zeilen = [];

  (a.zeilen || []).forEach(function (zeile, nummer) {
    const bezeichnung = h.text(zeile.bezeichnung, "beitrag" + nummer + ".bezeichnung");
    const betrag = h.text(zeile.betrag, "beitrag" + nummer + ".betrag");

    zeilen.push(
      el("div", {class: "beitrag"}, [
        el("dt", {"data-text": bezeichnung.kennung}, [bezeichnung.wert]),
        el("dd", {"data-text": betrag.kennung}, [betrag.wert]),
      ]),
    );
  });

  return el("section", {class: abschnittKlasse("block", a.dunkel)}, [
    textFeld(h, a.marke, "marke", "p", "marke"),
    el("div", {class: "beitraege-reihe"}, [
      el("dl", {class: "beitraege"}, zeilen),
      zeichneZahlung(a.zahlung, h),
    ]),
  ]);
}

// Der Zahlungsblock neben den Beiträgen.
//
// Das Knopfbild liegt fest im Projekt und kommt nicht aus dem Studio:
// es ist das offizielle Bild des Zahlungsdienstes und darf nicht
// umgefärbt oder ersetzt werden.
function zeichneZahlung(z, h) {
  if (!z) return null;

  const logo = h.text(z.logo && z.logo.alt, "zahlung.logo");
  const code = h.text(z.code && z.code.alt, "zahlung.code");

  return el("div", {class: "twint band dunkel", id: "twint"}, [
    textFeld(h, z.titel, "zahlung.titel", "p", "twint-titel"),

    z.logo ? el("img", {class: "twint-logo", src: h.bild(z.logo), alt: logo.wert}, []) : null,

    z.code
      ? el("img", {
          class: "twint-code",
          src: h.bild(z.code),
          alt: code.wert,
          "data-text-alt": code.kennung,
        }, [])
      : null,

    z.knopfZiel
      ? el("a", {
          class: "twint-knopf",
          href: z.knopfZiel,
          target: "_blank",
          rel: "noopener",
        }, [
          el("img", {src: "assets/bilder/twint-knopf.svg", alt: "Mit TWINT bezahlen"}, []),
        ])
      : null,

    textFeld(h, z.kontoMarke, "zahlung.kontoMarke", "p", "konto-marke"),

    // Die Bankverbindung wird nicht übersetzt - Zahlen bleiben Zahlen.
    z.kontoAngaben ? el("p", {class: "konto-angaben"}, mitUmbruechen(z.kontoAngaben)) : null,

    textFeld(h, z.hinweis, "zahlung.hinweis", "p", "twint-hinweis"),
  ]);
}

// Anmeldeformular.
//
// Wohin es sendet, der Schutz gegen Roboter und die Art der Felder
// stehen fest. Aus dem Studio kommen nur die Wörter - ein falsch
// eingestelltes Formular verschickt sonst nichts oder an die falsche
// Adresse.
//
// action und method stehen am Formular selbst, damit es auch ohne
// JavaScript abgeschickt wird.
function zeichneFormular(a, h) {
  const name = h.text(a.feldName, "feldName");
  const mail = h.text(a.feldMail, "feldMail");
  const knopf = h.text(a.knopf, "knopf");

  return el("section", {class: abschnittKlasse("block", a.dunkel), id: "newsletter"}, [
    textFeld(h, a.marke, "marke", "p", "marke"),
    textFeld(h, a.aussage, "aussage", "h2", "aussage aussage-halb"),

    el("form", {
      class: "formular",
      id: "newsletter-formular",
      action: "https://api.web3forms.com/submit",
      method: "POST",
    }, [
      // Der Schlüssel darf offen dastehen: damit lässt sich nur an die
      // eine dort hinterlegte Adresse senden, an keine andere.
      el("input", {type: "hidden", name: "access_key", value: FORMULAR_SCHLUESSEL}, []),
      el("input", {type: "hidden", name: "subject", value: FORMULAR_BETREFF}, []),

      // Honigtopf gegen Spam: ein Feld, das nur Roboter ausfüllen.
      el("input", {
        type: "checkbox",
        name: "botcheck",
        class: "versteckt",
        tabindex: "-1",
        autocomplete: "off",
      }, []),

      el("div", {class: "feld-reihe"}, [
        el("label", {class: "formular-feld"}, [
          el("span", {class: "formular-name", "data-text": name.kennung}, [name.wert]),
          el("input", {type: "text", name: "name", required: true, autocomplete: "name"}, []),
        ]),

        // "email" ist der Name, den der Dienst erwartet: er setzt diese
        // Adresse als Antwortadresse der Mail.
        el("label", {class: "formular-feld"}, [
          el("span", {class: "formular-name", "data-text": mail.kennung}, [mail.wert]),
          el("input", {type: "email", name: "email", required: true, autocomplete: "email"}, []),
        ]),
      ]),

      el("button", {type: "submit", class: "knopf knopf-gross"}, [
        el("span", {class: "knopf-text", "data-text": knopf.kennung}, [knopf.wert]),
      ]),

      // Füllt js/anmeldung.js nach dem Absenden
      el("p", {class: "formular-hinweis", id: "formular-hinweis", hidden: true}, []),
    ]),
  ]);
}

// Adressen und Angaben - mehrere Angaben untereinander, je mit eigener
// kleiner Überschrift. So ist heute die ganze Kontaktseite gebaut.
function zeichneAngaben(a, h) {
  const teile = [];

  (a.angaben || []).forEach(function (angabe, nummer) {
    // Ab der zweiten Angabe mehr Luft nach oben, sonst klebt die
    // Überschrift an der Angabe darüber.
    // Die kleine Fassung bringt ihren Abstand selbst mit (.konto-marke
    // setzt margin), deshalb bekommt sie kein marke-weiter dazu.
    let marke = "marke";
    if (angabe.klein) {
      marke += " konto-marke";
    } else if (nummer > 0) {
      marke += " marke-weiter";
    }

    teile.push(textFeld(h, angabe.marke, "angabe" + nummer + ".marke", "p", marke));

    if (angabe.art === "link") {
      const beschriftung = h.text(angabe.linkText, "angabe" + nummer + ".link");

      teile.push(
        el("address", {class: "anschrift aussage"}, [
          el("a", {href: h.link(angabe.linkZiel), "data-text": beschriftung.kennung}, [beschriftung.wert]),
        ]),
      );
      return;
    }

    // Die Zeilen selbst werden nicht übersetzt: Postadresse, Mailadresse
    // und Kontoangaben bleiben, wie sie sind.
    const klasse = angabe.klein ? "fliesstext konto-angaben" : "anschrift aussage";
    const tag = angabe.klein ? "p" : "address";

    teile.push(el(tag, {class: klasse}, mitUmbruechen(angabe.zeilen || "")));
  });

  const grund = a.fuelltSeite ? "block block-fuellt" : "block";

  return el("section", {class: abschnittKlasse(grund, a.dunkel)}, teile);
}

// Die Monatsnamen fuer die Presseliste. Ausgeschrieben statt ueber
// toLocaleDateString: diese Datei laeuft in Node und im Browser, und
// beide sollen dasselbe Datum zeigen - unabhaengig davon, welche
// Sprachpakete gerade installiert sind.
const MONATE = [
  "Januar", "Februar", "März", "April", "Mai", "Juni",
  "Juli", "August", "September", "Oktober", "November", "Dezember",
];

// Macht aus 2026-10-01 die Zeile "1. Oktober 2026".
function deutschesDatum(datum) {
  if (!datum) return "";

  const teile = String(datum).split("-");
  if (teile.length < 3) return String(datum);

  const monat = MONATE[Number(teile[1]) - 1];
  if (!monat) return String(datum);

  return Number(teile[2]) + ". " + monat + " " + teile[0];
}

// Bild mit Liste daneben - links das Bild mit seinen Angaben, rechts
// eine Aufzaehlung. Auf "Über uns" ist das der Vorstand: das Gruppenfoto
// und daneben, wer dazugehoert.
//
// Die Angaben unter dem Bild werden nicht uebersetzt - es sind Namen,
// dieselbe Regel wie bei den Angaben unter dem grossen Bild.
function zeichneBildListe(a, h) {
  const beschreibung = h.text(a.bild && a.bild.alt, "alt");

  const zeilen = [];

  (a.angaben || []).forEach(function (zeile) {
    zeilen.push(el("div", {}, [zeile]));
  });

  const punkte = [];

  (a.punkte || []).forEach(function (punkt, nummer) {
    const gesetzt = h.text(punkt, "punkt" + nummer);
    punkte.push(el("li", {"data-text": gesetzt.kennung}, mitUmbruechen(gesetzt.wert)));
  });

  return el("section", {class: abschnittKlasse("block", a.dunkel)}, [
    textFeld(h, a.marke, "marke", "p", "marke"),
    el("div", {class: "zwei-spalten"}, [
      el("div", {}, [
        el("div", {class: "bild bild-spalte"}, [
          el("img", {
            loading: "lazy",
            src: h.bild(a.bild),
            alt: beschreibung.wert,
            "data-text-alt": beschreibung.kennung,
          }, []),
        ]),

        zeilen.length > 0 ? el("div", {class: "schau-info bild-angaben"}, zeilen) : null,
      ]),

      el("ul", {class: "vorteile"}, punkte),
    ]),
  ]);
}


// Presseliste - Berichte in anderen Medien.
//
// Ein Bericht steht im gewohnten Raster der Website: in der linken
// Spalte Medium und Datum, darunter der Titel und das Vorschaubild.
// Es sind dieselben Klassen wie ueberall - die Presseseite bringt kein
// eigenes Aussehen mit, sie setzt zusammen, was es schon gibt.
//
// Titel und Bild sind beide der Link zum Artikel. Einen Knopf braucht
// es daneben nicht: wohin es geht, steht im Medium ueber dem Titel.
//
// Titel, Medium und Datum werden nicht uebersetzt: ein Artikel heisst in
// jeder Sprache gleich und steht in der Sprache, in der er geschrieben
// wurde. Uebersetzt wird nur, was die Website selbst sagt - die kleine
// Ueberschrift, die Einleitung und die Bildbeschreibung.
function zeichnePresse(a, h) {
  const teile = nurEchte([
    textFeld(h, a.marke, "marke", "p", "marke"),
    textFeld(h, a.einleitung, "einleitung", "h2", "aussage aussage-halb"),
  ]);

  // Den Abstand zwischen den Berichten setzt das CSS
  // (.presse-bericht), nicht diese Datei.
  (a.eintraege || []).forEach(function (eintrag, nummer) {
    const ziel = eintrag.adresse || "#";

    // Das gewohnte Raster der Website, nur mit der rechten Spalte leer:
    // so steht der Titel auf derselben Breite wie die Aussagesaetze in
    // den Abschnitten darueber. zeichneAufzaehlung macht es genauso,
    // wenn kein Absatz daneben steht.
    teile.push(
      el("div", {class: "zwei-spalten presse-bericht"}, [
        el("div", {}, [
          // Zwischen Medium und Datum steht ein gerader Strich. Fehlt
          // eines von beiden, faellt er mit weg.
          el("p", {class: "marke"}, nurEchte([
            eintrag.medium,
            eintrag.medium && eintrag.datum ? el("span", {class: "trenner"}, []) : null,
            deutschesDatum(eintrag.datum),
          ])),
          el("h3", {class: "aussage"}, [
            el("a", fremderLink("textlink", ziel), [eintrag.titel || ""]),
          ]),
          zeichnePresseBild(eintrag, h, nummer, ziel),
        ]),
      ]),
    );
  });

  return el("section", {class: abschnittKlasse("block", a.dunkel)}, teile);
}

// Die Eigenschaften eines Links, der auf eine fremde Seite fuehrt.
//
// Er geht in einem neuen Fenster auf, damit die Website offen bleibt.
// rel="noopener" gehoert dazu: ohne das koennte die fremde Seite auf
// dieses Fenster zugreifen.
function fremderLink(klasse, ziel) {
  return {class: klasse, href: ziel, target: "_blank", rel: "noopener"};
}

// Das Vorschaubild eines Berichts - meist ein Bildschirmfoto des
// Artikels, eingefasst in einen dunkelgruenen Rahmen. Fehlt das Bild,
// kommt null zurueck und der Bericht steht ohne da.
//
// tabindex="-1" nimmt das Bild aus der Tastaturreihenfolge: es fuehrt
// an dieselbe Stelle wie der Titel darueber, und zweimal dasselbe Ziel
// anzuspringen ist nur laestig. Mit der Maus bleibt es anklickbar.
function zeichnePresseBild(eintrag, h, nummer, ziel) {
  if (!eintrag.bild) return null;

  const beschreibung = h.text(eintrag.bild.alt, "bericht" + nummer + ".alt");

  return el("a", {
    class: "presse-rahmen dunkel",
    href: ziel,
    target: "_blank",
    rel: "noopener",
    tabindex: "-1",
  }, [
    el("span", {class: "presse-bild bild"}, [
      el("img", {
        loading: "lazy",
        src: h.bild(eintrag.bild),
        alt: beschreibung.wert,
        "data-text-alt": beschreibung.kennung,
      }, []),
    ]),
  ]);
}


// Ein Absatz, in dem mitten im Satz ein Link steht.
function zeichneAbsatzMitLink(feld, h, teil, klasse) {
  if (!feld) return null;

  const davor = h.text(feld.davor, teil + ".davor");
  const linkText = h.text(feld.linkText, teil + ".link");
  const danach = h.text(feld.danach, teil + ".danach");

  if (!davor.wert && !linkText.wert && !danach.wert) return null;

  const kinder = [];

  if (davor.wert) mitUmbruechen(davor.wert).forEach(function (k) { kinder.push(k); });

  if (linkText.wert) {
    kinder.push(el("a", {href: h.link(feld.linkZiel), "data-text": linkText.kennung}, [linkText.wert]));
  }

  if (danach.wert) mitUmbruechen(danach.wert).forEach(function (k) { kinder.push(k); });

  // Die Kennungen von davor und danach hängen am Absatz selbst - so
  // findet sie die Sprachwahl wieder, wie bei den handgeschriebenen
  // Seiten (data-text-davor, data-text-danach).
  return el("p", {
    class: klasse,
    "data-text-davor": davor.kennung,
    "data-text-danach": danach.kennung,
  }, kinder);
}

// Instagram-Feed - der Beitragsstrom von Elfsight.
//
// Elfsight liefert selbst kein HTML, sondern nur ein leeres <div> mit
// einer Kennung im Klassennamen. Ihr Skript sucht dieses div im Browser
// und fuellt es.
//
// Das Skript steht deshalb hier im Baustein und nicht in der Skriptliste
// des Erzeugers: so laedt es nur auf Seiten, die den Feed wirklich
// zeigen, und die Vorschau im Studio bekommt es auf demselben Weg. Ein
// Feed pro Seite - zwei wuerden das Skript zweimal laden.
//
// Achtung: das ist die einzige Stelle der Website, die etwas aus einer
// CDN nachlaedt. Ohne Netz bleibt der Abschnitt leer, die Seite steht
// aber vollstaendig da.
//
// In der Vorschau im Studio wird die Seite bei jeder Aenderung neu
// gezeichnet, dabei laedt auch dieses Skript neu. Auf der fertigen Seite
// passiert das nur einmal.
//
// Auf der Seite:  .block mit .marke und dem leeren div von Elfsight
function zeichneInstagram(a, h) {
  // Der Kunde darf die ganze Klasse aus dem Einbettungscode einsetzen
  // oder nur die Kennung daraus - beides fuehrt zum selben Ergebnis.
  let kennung = String(a.kennung || "").trim().replace(/^elfsight-app-/, "");

  // Der Wert landet in einem Klassennamen, deshalb bleiben nur Ziffern,
  // Buchstaben und Striche stehen.
  kennung = kennung.replace(/[^a-zA-Z0-9-]/g, "");

  // Ohne Kennung gaebe es nur ein leeres div - dann lieber nichts.
  if (!kennung) return null;

  // id="instagram": darauf zeigt das Instagram-Zeichen in der Kopfzeile.
  // Die Kennung steht in js/seitenrahmen.js als RAHMEN_INSTAGRAM_ZIEL.
  return el("section", {class: abschnittKlasse("block", a.dunkel), id: "instagram"}, [
    textFeld(h, a.marke, "marke", "p", "marke"),
    el("div", {
      class: "elfsight-app-" + kennung,
      "data-elfsight-app-lazy": true,
    }, []),
    el("script", {src: "https://elfsightcdn.com/platform.js", async: true}, []),
  ]);
}


/* ===== Der Verteiler ===== */

// Welcher Typ aus dem Studio von welcher Funktion gezeichnet wird.
const ZEICHNER = {
  bausteinAussage: zeichneAussage,
  bausteinAussageBreit: zeichneAussageBreit,
  bausteinAussageKnopf: zeichneAussageKnopf,
  bausteinAufruf: zeichneAufruf,
  bausteinBild: zeichneBild,
  bausteinBildGross: zeichneBildGross,
  bausteinBilderraster: zeichneBilderraster,
  bausteinKacheln: zeichneKacheln,
  bausteinAufzaehlung: zeichneAufzaehlung,
  bausteinBeitraege: zeichneBeitraege,
  bausteinAngaben: zeichneAngaben,
  bausteinFormular: zeichneFormular,
  bausteinPresse: zeichnePresse,
  bausteinBildListe: zeichneBildListe,
  bausteinInstagram: zeichneInstagram,
};

// Diese Bausteine sind dunkel, wenn der Kunde den Schalter gesetzt hat.
// Nur sie haben ihn überhaupt - ein Bild zum Beispiel nicht.
function istDunkel(abschnitt) {
  return abschnitt.dunkel === true;
}

// Gibt den Helfer für einen einzelnen Abschnitt zurück.
//
// Der Zweck ist die Kennung: jeder Text braucht eine eigene, und sie muss
// zwischen zwei Durchläufen gleich bleiben - sonst schriebe der Erzeuger
// bei jedem Lauf die ganze Übersetzungsdatei um. Der _key des Abschnitts
// kommt aus Sanity und ändert sich nie, deshalb steht er vorn.
function fuerAbschnitt(hilfe, schluessel) {
  return {
    text: function (feld, teil) {
      return hilfe.text(feld, schluessel + "." + teil);
    },
    bild: hilfe.bild,
    link: hilfe.link,
  };
}

// Zeichnet alle Abschnitte einer Seite.
//
// hilfe braucht drei Dinge:
//   text(feld, kennung) -> {wert, kennung}   der Text in der gewünschten
//                                            Sprache, dazu seine Kennung
//   bild(bild)          -> Adresse des Fotos
//   link(ziel)          -> Adresse eines Links
//
// Wer diese drei liefert, bestimmt den Rest: der Erzeuger gibt Deutsch
// mit Kennungen zurück, die Vorschau gibt die gewählte Sprache ohne.
function zeichneAbschnitte(abschnitte, hilfe) {
  const fertige = [];

  (abschnitte || []).forEach(function (abschnitt, nummer) {
    const zeichner = ZEICHNER[abschnitt._type];

    // Ein unbekannter Typ wird übersprungen statt die ganze Seite zu
    // zerstören. Das passiert, wenn im Studio ein Baustein angelegt wird,
    // den diese Datei noch nicht kennt.
    if (!zeichner) {
      fertige.push(null);
      return;
    }

    fertige.push(zeichner(abschnitt, fuerAbschnitt(hilfe, abschnitt._key || "a" + nummer)));
  });

  // Folgt ein Einzelbild auf ein dunkles Band, muss das Band oben liegen:
  // das Bild rückt 32 px nach oben und würde das Band sonst überdecken.
  // Das entscheidet der Erzeuger, nicht der Kunde.
  (abschnitte || []).forEach(function (abschnitt, nummer) {
    const naechster = abschnitte[nummer + 1];
    if (!naechster || naechster._type !== "bausteinBild") return;
    if (!istDunkel(abschnitt)) return;

    const knoten = fertige[nummer];
    if (!knoten) return;

    knoten.eigenschaften.class = knoten.eigenschaften.class + " band-ueber-bild";
  });

  return nurEchte(fertige);
}


/* ===== Hinausgeben =====
   Dieselbe Datei wird im Browser als <script> geladen und in Node mit
   require() geholt. Deshalb beide Wege. */

const Bausteine = {
  el: el,
  zuHtml: zuHtml,
  zuDom: zuDom,
  mitUmbruechen: mitUmbruechen,
  zeichneAbschnitte: zeichneAbschnitte,
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = Bausteine;
} else {
  window.Bausteine = Bausteine;
}
