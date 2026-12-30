// Alle Typen, die das Studio kennen soll.
//
// Drei Gruppen:
//
//   Die festen Seiten   - von jedem gibt es genau ein Dokument. Sie tragen
//                         die fuenf handgeschriebenen HTML-Seiten und
//                         bleiben, bis der Erzeuger sie abloest.
//   Die freien Seiten   - davon beliebig viele. Der Kunde legt sie selbst
//                         an und stellt sie aus Bausteinen zusammen.
//   Bausteine und Teile - was in den Seiten vorkommt.

import {allgemein} from './allgemein'
import {seiteStart} from './seiteStart'
import {seiteWissen} from './seiteWissen'
import {seiteUeberUns} from './seiteUeberUns'
import {seiteMitgliedschaft} from './seiteMitgliedschaft'
import {seiteKontakt} from './seiteKontakt'

import {seite} from './seite'

import {bild} from './bild'
import {menuepunkt} from './menuepunkt'
import {feld} from './feld'
import {beitrag} from './beitrag'
import {textMitLink} from './textMitLink'

import {uebersetzteZeile} from './uebersetzteZeile'
import {uebersetzterText} from './uebersetzterText'
import {linkZiel} from './linkZiel'
import {knopf} from './knopf'
import {bildUebersetzt} from './bildUebersetzt'
import {kachel} from './kachel'
import {beitragZeile} from './beitragZeile'
import {angabe} from './angabe'
import {zahlung} from './zahlung'
import {textMitLinkUebersetzt} from './textMitLinkUebersetzt'
import {presseEintrag} from './presseEintrag'

import {bausteinAussage} from './bausteinAussage'
import {bausteinAussageBreit} from './bausteinAussageBreit'
import {bausteinAussageKnopf} from './bausteinAussageKnopf'
import {bausteinAufruf} from './bausteinAufruf'
import {bausteinBild} from './bausteinBild'
import {bausteinBildGross} from './bausteinBildGross'
import {bausteinBilderraster} from './bausteinBilderraster'
import {bausteinKacheln} from './bausteinKacheln'
import {bausteinAufzaehlung} from './bausteinAufzaehlung'
import {bausteinBeitraege} from './bausteinBeitraege'
import {bausteinAngaben} from './bausteinAngaben'
import {bausteinFormular} from './bausteinFormular'
import {bausteinPresse} from './bausteinPresse'
import {bausteinBildListe} from './bausteinBildListe'
import {bausteinInstagram} from './bausteinInstagram'

export const schemaTypes = [
  // Die festen Seiten
  allgemein,
  seiteStart,
  seiteWissen,
  seiteUeberUns,
  seiteMitgliedschaft,
  seiteKontakt,

  // Die freien Seiten
  seite,

  // Teile der alten Seiten
  bild,
  menuepunkt,
  feld,
  beitrag,
  textMitLink,

  // Teile der Bausteine
  uebersetzteZeile,
  uebersetzterText,
  linkZiel,
  knopf,
  bildUebersetzt,
  kachel,
  beitragZeile,
  angabe,
  zahlung,
  textMitLinkUebersetzt,
  presseEintrag,

  // Die Bausteine
  bausteinAussage,
  bausteinAussageBreit,
  bausteinAussageKnopf,
  bausteinAufruf,
  bausteinBild,
  bausteinBildGross,
  bausteinBilderraster,
  bausteinKacheln,
  bausteinAufzaehlung,
  bausteinBeitraege,
  bausteinAngaben,
  bausteinFormular,
  bausteinPresse,
  bausteinBildListe,
  bausteinInstagram,
]
