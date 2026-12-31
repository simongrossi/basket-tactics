// Systèmes ATO (After-Timeout), fins de match et Press Breakers officiels :
// Double Rip Lob, Fake DHO Backdoor, Buzzer Hammer, Double Elevator,
// Zipper Rip, Slip vs Switch, Press Breaker Diamant, Press Breaker Middle Flash.
//
// Convention d'écriture : « l'étape N décrit ce qui mène à N » (étape 0 = Setup),
// convertie au chargement par `loadTemplate` / `toDepartureLabels`.

import type { AttackerPositions, Annotation } from '../types';
import type { Template } from './templates';
import { defaultDef } from './templateHelpers';

// ============================================================
// 1. ATO — DOUBLE RIP LOB (OOP FIN DE MATCH)
// ============================================================
const drlSetup: AttackerPositions = {
  O1: { x: 240, y: 390 }, // meneur passeur lob
  O2: { x: 485, y: 295 }, // ailier droit (leurre pindown)
  O3: { x: 105, y: 280 }, // finisseur athlétique côté faible (cible du lob)
  O4: { x: 225, y: 190 }, // coude gauche (1er rip screen)
  O5: { x: 350, y: 185 }, // coude droit (2e rip screen)
};

const drlDecoy: AttackerPositions = {
  ...drlSetup,
  O2: { x: 465, y: 220 }, // O2 feinte de plonger pour fixer le côté droit
  O4: { x: 195, y: 225 }, // O4 oriente le rip back screen sur le défenseur de O3
};

const drlCut: AttackerPositions = {
  ...drlDecoy,
  O3: { x: 245, y: 145 }, // O3 passe dans le dos d'O4 vers le panier
  O5: { x: 325, y: 155 }, // O5 verrouille l'aide intérieure (2e écran)
  O1: { x: 315, y: 355 }, // O1 avance pour l'angle de passe lobée
};

const drlLob: AttackerPositions = {
  ...drlCut,
  O3: { x: 285, y: 105 }, // O3 reçoit l'alley-oop au cercle !
};

const ATO_DOUBLE_RIP_LOB: Template = {
  id: 'ato-double-rip-lob',
  name: 'ATO · Double Rip Lob',
  tags: ['ato', 'lob', 'back-screen', 'fin-de-match', 'cut'],
  description:
    "Système après temps-mort (ATO) pour marquer vite au cercle : double écran dans le dos d'O4 et " +
    "O5 libérant O3 sur une coupe diagonale vers l'anneau pour un lob direct d'O1.",
  defenseInitial: defaultDef(drlSetup),
  steps: [
    { label: 'Setup ATO Double Rip Lob', off: drlSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'O2 fixe à droite, O4 oriente le rip screen',
      off: drlDecoy,
      ballCarrier: 'O1',
      annotations: [
        { type: 'cut', fromId: 'O2', toId: null, from: drlSetup.O2, to: drlDecoy.O2 } as Annotation,
        { type: 'cut', fromId: 'O4', toId: null, from: drlSetup.O4, to: drlDecoy.O4 } as Annotation,
        { type: 'screen', fromId: 'O4', toId: null, from: drlDecoy.O4, to: { x: drlDecoy.O4.x, y: drlDecoy.O4.y - 18 } } as Annotation,
      ],
    },
    {
      label: 'O3 coupe sur le rip, O5 verrouille l’aide intérieure',
      off: drlCut,
      ballCarrier: 'O1',
      annotations: [
        { type: 'cut', fromId: 'O3', toId: null, from: drlDecoy.O3, to: drlCut.O3 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: drlDecoy.O5, to: drlCut.O5 } as Annotation,
        { type: 'screen', fromId: 'O5', toId: null, from: drlCut.O5, to: { x: drlCut.O5.x, y: drlCut.O5.y + 18 } } as Annotation,
        { type: 'dribble', fromId: 'O1', toId: null, from: drlDecoy.O1, to: drlCut.O1 } as Annotation,
      ],
    },
    {
      label: 'Passe lobée O1 → O3 au cercle (alley-oop)',
      off: drlLob,
      ballCarrier: 'O3',
      annotations: [
        { type: 'cut', fromId: 'O3', toId: null, from: drlCut.O3, to: drlLob.O3 } as Annotation,
        { type: 'pass', fromId: 'O1', toId: 'O3', from: drlCut.O1, to: drlLob.O3 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 2. ATO — FAKE HANDOFF BACKDOOR (PIÈGE ANTI-DENY)
// ============================================================
const fdbSetup: AttackerPositions = {
  O1: { x: 245, y: 390 }, // meneur
  O2: { x: 505, y: 295 }, // arrière surveillé de très près (deny)
  O3: { x: 75, y: 125 },  // coin gauche (espace)
  O4: { x: 115, y: 295 }, // aile gauche
  O5: { x: 380, y: 250 }, // pivot au coude droit (passeur backdoor)
};

const fdbEntry: AttackerPositions = {
  ...fdbSetup,
  O2: { x: 455, y: 315 }, // O2 feinte de remonter prendre un DHO d'O5 (attire D2 haut)
  O1: { x: 205, y: 375 }, // O1 s'écarte pour ouvrir la ligne de coupe
};

const fdbBackdoor: AttackerPositions = {
  ...fdbEntry,
  O2: { x: 360, y: 155 }, // O2 plante son appui et explose backdoor dans le dos de D2 !
};

const fdbLayup: AttackerPositions = {
  ...fdbBackdoor,
  O2: { x: 325, y: 105 }, // passe à rebond O5 → O2 seul au panier
};

const ATO_FAKE_DHO_BACKDOOR: Template = {
  id: 'ato-fake-dho-backdoor',
  name: 'ATO · Fake DHO Backdoor',
  tags: ['ato', 'backdoor', 'dho', 'fin-de-match', 'cut'],
  description:
    "Piège après temps-mort contre une défense agressive qui conteste les lignes de passe : " +
    "entrée au coude sur O5, feinte de main-à-main d'O2 qui plante son appui et file backdoor au panier.",
  defenseInitial: defaultDef(fdbSetup),
  steps: [
    { label: 'Setup Fake DHO Backdoor', off: fdbSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'Entrée O1 → O5, O2 feinte le main-à-main vers le haut',
      off: fdbEntry,
      ballCarrier: 'O5',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O5', from: fdbSetup.O1, to: fdbSetup.O5 } as Annotation,
        { type: 'cut', fromId: 'O2', toId: null, from: fdbSetup.O2, to: fdbEntry.O2 } as Annotation,
        { type: 'cut', fromId: 'O1', toId: null, from: fdbSetup.O1, to: fdbEntry.O1 } as Annotation,
      ],
    },
    {
      label: 'O2 plante son appui et coupe backdoor au cercle',
      off: fdbBackdoor,
      ballCarrier: 'O5',
      annotations: [
        { type: 'cut', fromId: 'O2', toId: null, from: fdbEntry.O2, to: fdbBackdoor.O2 } as Annotation,
      ],
    },
    {
      label: 'Passe à rebond O5 → O2 pour layup direct',
      off: fdbLayup,
      ballCarrier: 'O2',
      annotations: [
        { type: 'cut', fromId: 'O2', toId: null, from: fdbBackdoor.O2, to: fdbLayup.O2 } as Annotation,
        { type: 'pass', fromId: 'O5', toId: 'O2', from: fdbBackdoor.O5, to: fdbLayup.O2 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 3. ATO — BUZZER HAMMER (3 POINTS COIN FAIBLE)
// ============================================================
const bhSetup: AttackerPositions = {
  O1: { x: 465, y: 315 }, // porteur rapide aile droite
  O2: { x: 255, y: 390 }, // arrière soupape
  O3: { x: 110, y: 270 }, // tireur d'élite aile gauche (va plonger au coin)
  O4: { x: 215, y: 175 }, // poste 4 prêt à poser le hammer screen côté faible
  O5: { x: 380, y: 235 }, // pivot qui dégage la ligne de drive droite
};

const bhDrive: AttackerPositions = {
  ...bhSetup,
  O1: { x: 415, y: 190 }, // O1 attaque fort la ligne de fond droite
  O5: { x: 365, y: 335 }, // O5 s'écarte haut pour ouvrir le couloir
  O4: { x: 155, y: 180 }, // O4 glisse poser le hammer screen sur le défenseur d'O3
};

const bhHammer: AttackerPositions = {
  ...bhDrive,
  O1: { x: 375, y: 130 }, // O1 fixe toute l'aide côté droit
  O3: { x: 65, y: 115 },  // O3 jaillit au coin gauche via le hammer screen d'O4 !
};

const bhSkip: AttackerPositions = {
  ...bhHammer,
  O3: { x: 55, y: 110 },  // passe laser transversale O1 → O3 pour le 3pts au buzzer
};

const ATO_BUZZER_HAMMER: Template = {
  id: 'ato-buzzer-hammer',
  name: 'ATO · Buzzer Hammer (3pts)',
  tags: ['ato', 'hammer', 'shooter', 'fin-de-match', 'drive'],
  description:
    "Système de dernière possession pour un tir à 3 points dans le coin : O1 attaque la ligne de fond " +
    "droite pour aspirer l'aide pendant qu'O4 pose un hammer screen libérant O3 au coin opposé.",
  defenseInitial: defaultDef(bhSetup),
  steps: [
    { label: 'Setup Buzzer Hammer', off: bhSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'Drive baseline d’O1, O4 place le hammer screen',
      off: bhDrive,
      ballCarrier: 'O1',
      annotations: [
        { type: 'dribble', fromId: 'O1', toId: null, from: bhSetup.O1, to: bhDrive.O1 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: bhSetup.O5, to: bhDrive.O5 } as Annotation,
        { type: 'cut', fromId: 'O4', toId: null, from: bhSetup.O4, to: bhDrive.O4 } as Annotation,
        { type: 'screen', fromId: 'O4', toId: null, from: bhDrive.O4, to: { x: bhDrive.O4.x, y: bhDrive.O4.y + 18 } } as Annotation,
      ],
    },
    {
      label: 'O1 fixe la raquette, O3 plonge au coin gauche',
      off: bhHammer,
      ballCarrier: 'O1',
      annotations: [
        { type: 'dribble', fromId: 'O1', toId: null, from: bhDrive.O1, to: bhHammer.O1 } as Annotation,
        { type: 'cut', fromId: 'O3', toId: null, from: bhDrive.O3, to: bhHammer.O3 } as Annotation,
      ],
    },
    {
      label: 'Skip pass O1 → O3 ouvert au coin pour 3pts',
      off: bhSkip,
      ballCarrier: 'O3',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O3', from: bhHammer.O1, to: bhSkip.O3 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 4. ATO — DOUBLE ELEVATOR (LEURRE + PORTES 3PTS)
// ============================================================
const deSetup: AttackerPositions = {
  O1: { x: 465, y: 315 }, // porteur / passeur aile droite
  O2: { x: 295, y: 120 }, // tireur n°1 sous le cercle (cible des portes)
  O3: { x: 95, y: 125 },  // tireur n°2 au coin gauche (leurre aile gauche)
  O4: { x: 235, y: 235 }, // porte gauche (coude gauche)
  O5: { x: 365, y: 235 }, // porte droite (coude droit)
};

const deDecoy: AttackerPositions = {
  ...deSetup,
  O3: { x: 115, y: 295 }, // O3 lève en leurre à l'aile gauche pour détourner l'attention
  O2: { x: 300, y: 220 }, // O2 sprinte dans l'axe entre O4 et O5
};

const deClose: AttackerPositions = {
  ...deDecoy,
  O2: { x: 295, y: 355 }, // O2 sort grand ouvert à 3pts axial
  O4: { x: 270, y: 245 }, // O4 ferme la porte gauche (60 px d'écart avec O5)
  O5: { x: 330, y: 245 }, // O5 ferme la porte droite
};

const deCatch: AttackerPositions = {
  ...deClose,
  O2: { x: 300, y: 360 }, // passe O1 → O2 pour tir 3pts égalisateur / gagnant
};

const ATO_DOUBLE_ELEVATOR: Template = {
  id: 'ato-double-elevator',
  name: 'ATO · Elevator + Leurre aile',
  tags: ['ato', 'elevator', 'shooter', 'fin-de-match', 'off-ball'],
  description:
    "Variante ATO de l'Elevator avec leurre côté faible : O3 remonte attirer l'attention à l'aile " +
    "gauche pendant qu'O2 jaillit entre les portes d'O4 et O5 pour un tir ouvert à 3 points en tête.",
  defenseInitial: defaultDef(deSetup),
  steps: [
    { label: 'Setup ATO Elevator', off: deSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'Leurre d’O3 à gauche, O2 file entre les portes',
      off: deDecoy,
      ballCarrier: 'O1',
      annotations: [
        { type: 'cut', fromId: 'O3', toId: null, from: deSetup.O3, to: deDecoy.O3 } as Annotation,
        { type: 'cut', fromId: 'O2', toId: null, from: deSetup.O2, to: deDecoy.O2 } as Annotation,
      ],
    },
    {
      label: 'O4 et O5 referment les portes, O2 sort à 3pts',
      off: deClose,
      ballCarrier: 'O1',
      annotations: [
        { type: 'cut', fromId: 'O2', toId: null, from: deDecoy.O2, to: deClose.O2 } as Annotation,
        { type: 'cut', fromId: 'O4', toId: null, from: deDecoy.O4, to: deClose.O4 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: deDecoy.O5, to: deClose.O5 } as Annotation,
        { type: 'screen', fromId: 'O4', toId: null, from: deClose.O4, to: { x: deClose.O4.x, y: deClose.O4.y - 18 } } as Annotation,
        { type: 'screen', fromId: 'O5', toId: null, from: deClose.O5, to: { x: deClose.O5.x, y: deClose.O5.y - 18 } } as Annotation,
      ],
    },
    {
      label: 'Passe O1 → O2 pour tir 3pts au buzzer',
      off: deCatch,
      ballCarrier: 'O2',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O2', from: deClose.O1, to: deCatch.O2 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 5. ATO — ZIPPER RIP (MISMATCH POSTE BAS)
// ============================================================
const zrSetup: AttackerPositions = {
  O1: { x: 425, y: 385 }, // meneur
  O2: { x: 225, y: 135 }, // arrière au bloc bas gauche (zipper cut)
  O3: { x: 525, y: 120 }, // coin droit
  O4: { x: 235, y: 235 }, // coude gauche (pose le zipper puis reçoit cross screen !)
  O5: { x: 375, y: 155 }, // poste bas droit (pose le cross screen pour O4)
};

const zrZip: AttackerPositions = {
  ...zrSetup,
  O2: { x: 235, y: 325 }, // O2 remonte sur le zipper screen d'O4 pour recevoir
};

const zrCross: AttackerPositions = {
  ...zrZip,
  O5: { x: 280, y: 170 }, // O5 glisse poser le cross screen pour O4
  O4: { x: 350, y: 135 }, // O4 plonge au bloc droit libre sur le rip/cross screen !
  O1: { x: 490, y: 280 }, // O1 glisse à l'aile droite (passeur poste bas)
};

const zrFeed: AttackerPositions = {
  ...zrCross,
  O4: { x: 365, y: 125 }, // O2 → O1 → O4 au poste bas (ou passe directe)
};

const ATO_ZIPPER_RIP: Template = {
  id: 'ato-zipper-rip',
  name: 'ATO · Zipper Rip (poste bas)',
  tags: ['ato', 'zipper', 'post', 'mismatch', 'off-ball'],
  description:
    "Système rapide pour obtenir 2 points sûrs près du cercle : sortie zipper d'O2 pour attirer la " +
    "défense haute, immédiatement suivie d'un cross screen d'O5 libérant O4 profond au bloc bas.",
  defenseInitial: defaultDef(zrSetup),
  steps: [
    { label: 'Setup ATO Zipper Rip', off: zrSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'Zipper cut d’O2 et passe O1 → O2',
      off: zrZip,
      ballCarrier: 'O2',
      annotations: [
        { type: 'screen', fromId: 'O4', toId: null, from: zrSetup.O4, to: { x: zrSetup.O4.x, y: zrSetup.O4.y + 18 } } as Annotation,
        { type: 'cut', fromId: 'O2', toId: null, from: zrSetup.O2, to: zrZip.O2 } as Annotation,
        { type: 'pass', fromId: 'O1', toId: 'O2', from: zrSetup.O1, to: zrZip.O2 } as Annotation,
      ],
    },
    {
      label: 'O5 pose le cross screen, O4 plonge au bloc bas',
      off: zrCross,
      ballCarrier: 'O2',
      annotations: [
        { type: 'cut', fromId: 'O5', toId: null, from: zrZip.O5, to: zrCross.O5 } as Annotation,
        { type: 'screen', fromId: 'O5', toId: null, from: zrCross.O5, to: { x: zrCross.O5.x, y: zrCross.O5.y + 18 } } as Annotation,
        { type: 'cut', fromId: 'O4', toId: null, from: zrZip.O4, to: zrCross.O4 } as Annotation,
        { type: 'cut', fromId: 'O1', toId: null, from: zrZip.O1, to: zrCross.O1 } as Annotation,
      ],
    },
    {
      label: 'Passe intérieure O2 → O4 profond au panier',
      off: zrFeed,
      ballCarrier: 'O4',
      annotations: [
        { type: 'pass', fromId: 'O2', toId: 'O4', from: zrCross.O2, to: zrFeed.O4 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 6. ATO — SLIP TO RIM (CONTRE SWITCH ALL)
// ============================================================
const slSetup: AttackerPositions = {
  O1: { x: 300, y: 400 }, // porteur en tête
  O2: { x: 105, y: 270 }, // aile gauche (spacing)
  O3: { x: 495, y: 270 }, // aile droite (spacing)
  O4: { x: 75, y: 120 },  // coin gauche
  O5: { x: 355, y: 240 }, // pivot qui sprinte poser un faux écran puis slip !
};

const slApproach: AttackerPositions = {
  ...slSetup,
  O5: { x: 340, y: 335 }, // O5 sprinte vers D1 pour déclencher l'appel « SWITCH ! »
  O1: { x: 275, y: 390 }, // O1 ouvre son angle de passe à gauche
};

const slSlip: AttackerPositions = {
  ...slApproach,
  O5: { x: 305, y: 200 }, // O5 glisse (slip) sans contact droit vers le cercle !
  O1: { x: 235, y: 345 }, // O1 fixe le switch du défenseur d'O5
};

const slPass: AttackerPositions = {
  ...slSlip,
  O5: { x: 300, y: 125 }, // passe lobée / piquée O1 → O5 seul au panier
};

const ATO_SLIP_SWITCH: Template = {
  id: 'ato-slip-switch',
  name: 'ATO · Slip contre Switch All',
  tags: ['ato', 'slip', 'pnr', 'fin-de-match', 'cut'],
  description:
    "Antidote immédiat aux défenses « Switch tout » en fin de match : O5 sprinte amorcer un ball " +
    "screen pour déclencher l'anticipation du switch puis slip aussitôt droit vers le cercle.",
  defenseInitial: defaultDef(slSetup),
  steps: [
    { label: 'Setup ATO Slip vs Switch', off: slSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'O5 sprinte amorcer l’écran (provoque le switch)',
      off: slApproach,
      ballCarrier: 'O1',
      annotations: [
        { type: 'cut', fromId: 'O5', toId: null, from: slSetup.O5, to: slApproach.O5 } as Annotation,
        { type: 'dribble', fromId: 'O1', toId: null, from: slSetup.O1, to: slApproach.O1 } as Annotation,
      ],
    },
    {
      label: 'Slip immédiat d’O5 vers le cercle sans contact',
      off: slSlip,
      ballCarrier: 'O1',
      annotations: [
        { type: 'cut', fromId: 'O5', toId: null, from: slApproach.O5, to: slSlip.O5 } as Annotation,
        { type: 'dribble', fromId: 'O1', toId: null, from: slApproach.O1, to: slSlip.O1 } as Annotation,
      ],
    },
    {
      label: 'Passe intérieure O1 → O5 pour dunk / layup',
      off: slPass,
      ballCarrier: 'O5',
      annotations: [
        { type: 'cut', fromId: 'O5', toId: null, from: slSlip.O5, to: slPass.O5 } as Annotation,
        { type: 'pass', fromId: 'O1', toId: 'O5', from: slSlip.O1, to: slPass.O5 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 7. PRESS BREAKER — DIAMANT (CASSER LA PRESSE 1-2-1-1)
// ============================================================
const pdSetup: AttackerPositions = {
  O1: { x: 300, y: 505 }, // porteur qui franchit la ligne médiane sous pression
  O2: { x: 115, y: 395 }, // couloir aile gauche
  O3: { x: 485, y: 395 }, // couloir aile droite
  O4: { x: 300, y: 325 }, // pivot relais au cœur de la presse (middle man)
  O5: { x: 300, y: 145 }, // joueur profond qui étire le dernier défenseur (safety)
};

const pdSideline: AttackerPositions = {
  ...pdSetup,
  O1: { x: 415, y: 455 }, // O1 passe sur l'aile droite (attire la trappe latérale)
  O4: { x: 315, y: 345 }, // O4 s'ouvre face au ballon au milieu du terrain
};

const pdMiddle: AttackerPositions = {
  ...pdSideline,
  O4: { x: 300, y: 310 }, // passe au milieu O3 → O4 (la presse est cassée !)
  O2: { x: 115, y: 245 }, // O2 sprinte le couloir faible en supériorité numérique
  O5: { x: 345, y: 120 }, // O5 plonge côté opposé au safety
};

const pdFinish: AttackerPositions = {
  ...pdMiddle,
  O2: { x: 215, y: 135 }, // passe diagonale O4 → O2 pour layup en 3c2 !
};

const ATO_PRESS_DIAMOND: Template = {
  id: 'ato-press-diamond',
  name: 'Press Breaker · Diamant (milieu)',
  tags: ['ato', 'press-break', 'anti-trap', 'passe', 'transition'],
  description:
    "Sortie de presse 1-2-1-1 (principe fondamental du milieu) : passe à l'aile O3 pour aspirer la " +
    "trappe, renversement immédiat sur O4 au milieu du terrain puis passe diagonale vers O2 en surnombre.",
  defenseInitial: defaultDef(pdSetup),
  steps: [
    { label: 'Setup Press Breaker (entrée mi-terrain)', off: pdSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'Passe O1 → O3 côté touche (attire la trappe)',
      off: pdSideline,
      ballCarrier: 'O3',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O3', from: pdSetup.O1, to: pdSetup.O3 } as Annotation,
        { type: 'cut', fromId: 'O1', toId: null, from: pdSetup.O1, to: pdSideline.O1 } as Annotation,
      ],
    },
    {
      label: 'Passe au milieu O3 → O4 (presse brisée)',
      off: pdMiddle,
      ballCarrier: 'O4',
      annotations: [
        { type: 'pass', fromId: 'O3', toId: 'O4', from: pdSideline.O3, to: pdMiddle.O4 } as Annotation,
        { type: 'cut', fromId: 'O2', toId: null, from: pdSideline.O2, to: pdMiddle.O2 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: pdSideline.O5, to: pdMiddle.O5 } as Annotation,
      ],
    },
    {
      label: 'Passe diagonale O4 → O2 vers le panier (surnombre)',
      off: pdFinish,
      ballCarrier: 'O2',
      annotations: [
        { type: 'cut', fromId: 'O2', toId: null, from: pdMiddle.O2, to: pdFinish.O2 } as Annotation,
        { type: 'pass', fromId: 'O4', toId: 'O2', from: pdMiddle.O4, to: pdFinish.O2 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 8. PRESS BREAKER — MIDDLE FLASH (ANTI-TRAPPE AILE)
// ============================================================
const pmSetup: AttackerPositions = {
  O1: { x: 475, y: 400 }, // porteur piégé près de la touche droite
  O2: { x: 350, y: 465 }, // soupape arrière (safety valve)
  O3: { x: 115, y: 315 }, // ailier côté faible (cible du renversement)
  O4: { x: 255, y: 215 }, // poste 4 qui va flasher au nail (milieu)
  O5: { x: 385, y: 120 }, // pivot bas prêt à plonger
};

const pmFlash: AttackerPositions = {
  ...pmSetup,
  O4: { x: 335, y: 280 }, // O4 flash agressivement au milieu (ligne de passe dégagée)
  O2: { x: 325, y: 450 }, // O2 reste en sécurité arrière
};

const pmReverse: AttackerPositions = {
  ...pmFlash,
  O3: { x: 125, y: 255 }, // O4 pivote immédiatement et renverse sur O3 côté faible !
  O5: { x: 285, y: 125 }, // O5 plonge devant le cercle
};

const pmAttack: AttackerPositions = {
  ...pmReverse,
  O3: { x: 215, y: 165 }, // O3 attaque en 4c3 face à une défense en retard
};

const ATO_PRESS_MIDDLE_FLASH: Template = {
  id: 'ato-press-middle-flash',
  name: 'Press Breaker · Flash milieu',
  tags: ['ato', 'press-break', 'anti-trap', 'passe', 'high-post'],
  description:
    "Sortie d'une trappe demi-terrain sur l'aile : O4 flash fort au milieu (nail) pour offrir un relais " +
    "court à O1 piégé, puis renverse aussitôt sur O3 côté faible pour attaquer en 4 contre 3.",
  defenseInitial: defaultDef(pmSetup),
  steps: [
    { label: 'Setup — porteur piégé touche droite', off: pmSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'O4 flash au milieu, passe de sortie O1 → O4',
      off: pmFlash,
      ballCarrier: 'O4',
      annotations: [
        { type: 'cut', fromId: 'O4', toId: null, from: pmSetup.O4, to: pmFlash.O4 } as Annotation,
        { type: 'pass', fromId: 'O1', toId: 'O4', from: pmSetup.O1, to: pmFlash.O4 } as Annotation,
      ],
    },
    {
      label: 'Renversement express O4 → O3 côté faible',
      off: pmReverse,
      ballCarrier: 'O3',
      annotations: [
        { type: 'pass', fromId: 'O4', toId: 'O3', from: pmFlash.O4, to: pmReverse.O3 } as Annotation,
        { type: 'cut', fromId: 'O3', toId: null, from: pmFlash.O3, to: pmReverse.O3 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: pmFlash.O5, to: pmReverse.O5 } as Annotation,
      ],
    },
    {
      label: 'O3 attaque le 4c3 vers la raquette',
      off: pmAttack,
      ballCarrier: 'O3',
      annotations: [
        { type: 'dribble', fromId: 'O3', toId: null, from: pmReverse.O3, to: pmAttack.O3 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 9. ATO — CROSS-SCREEN SEAL (2 POINTS SÛRS PRÈS DU CERCLE)
// ============================================================
const csSetup: AttackerPositions = {
  O1: { x: 465, y: 315 }, // passeur aile droite
  O2: { x: 255, y: 385 }, // arrière soupape
  O3: { x: 130, y: 235 }, // ailier gauche (va poser le cross screen rapide)
  O4: { x: 525, y: 120 }, // coin droit (espace)
  O5: { x: 225, y: 125 }, // pivot au bloc bas gauche (cible du seal)
};

const csScreen: AttackerPositions = {
  ...csSetup,
  O3: { x: 295, y: 145 }, // O3 plonge poser le cross screen sur le défenseur d'O5
  O4: { x: 475, y: 220 }, // O4 monte libérer la ligne de passe basse
};

const csSeal: AttackerPositions = {
  ...csScreen,
  O5: { x: 365, y: 115 }, // O5 traverse et scelle profond au bloc droit face au cercle !
  O3: { x: 125, y: 145 }, // O3 ressort vers le coin faible
};

const csFeed: AttackerPositions = {
  ...csSeal,
  O5: { x: 350, y: 105 }, // passe intérieure O1 → O5 pour 2 points rapides
};

const ATO_CROSS_SEAL: Template = {
  id: 'ato-cross-seal',
  name: 'ATO · Cross-Screen Seal (2pts)',
  tags: ['ato', 'post', 'fin-de-match', 'off-ball', 'mismatch'],
  description:
    "Système ultra-direct après temps-mort lorsqu'on cherche 2 points rapides : O3 plonge poser un " +
    "cross screen dans la peinture pour permettre à O5 de sceller profond au bloc fort.",
  defenseInitial: defaultDef(csSetup),
  steps: [
    { label: 'Setup ATO Cross-Screen Seal', off: csSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'O3 plonge poser le cross screen, O4 dégage la ligne',
      off: csScreen,
      ballCarrier: 'O1',
      annotations: [
        { type: 'cut', fromId: 'O3', toId: null, from: csSetup.O3, to: csScreen.O3 } as Annotation,
        { type: 'screen', fromId: 'O3', toId: null, from: csScreen.O3, to: { x: csScreen.O3.x, y: csScreen.O3.y + 18 } } as Annotation,
        { type: 'cut', fromId: 'O4', toId: null, from: csSetup.O4, to: csScreen.O4 } as Annotation,
      ],
    },
    {
      label: 'O5 traverse et scelle profond sous le panier',
      off: csSeal,
      ballCarrier: 'O1',
      annotations: [
        { type: 'cut', fromId: 'O5', toId: null, from: csScreen.O5, to: csSeal.O5 } as Annotation,
        { type: 'cut', fromId: 'O3', toId: null, from: csScreen.O3, to: csSeal.O3 } as Annotation,
      ],
    },
    {
      label: 'Passe intérieure O1 → O5 pour 2pts sûrs',
      off: csFeed,
      ballCarrier: 'O5',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O5', from: csSeal.O1, to: csFeed.O5 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 10. ATO — STAGGER FLARE (3 POINTS AILE AU BUZZER)
// ============================================================
const sf2Setup: AttackerPositions = {
  O1: { x: 245, y: 390 }, // meneur passeur côté gauche
  O2: { x: 350, y: 270 }, // tireur au coude / slot (va utiliser le double flare !)
  O3: { x: 75, y: 120 },  // coin gauche
  O4: { x: 405, y: 235 }, // 1er écran flare
  O5: { x: 465, y: 215 }, // 2e écran flare en échelon
};

const sf2Set: AttackerPositions = {
  ...sf2Setup,
  O2: { x: 435, y: 295 }, // O2 contourne le 1er écran flare d'O4 vers la droite
  O1: { x: 275, y: 380 }, // O1 ouvre l'angle de skip pass
};

const sf2Fade: AttackerPositions = {
  ...sf2Set,
  O2: { x: 525, y: 260 }, // O2 sort du 2e écran flare grand ouvert à 3pts !
  O4: { x: 325, y: 145 }, // O4 roule vers le cercle en sécurité
};

const sf2Pass: AttackerPositions = {
  ...sf2Fade,
  O2: { x: 530, y: 255 }, // passe O1 → O2 pour le tir à 3 points ouvert
};

const ATO_STAGGER_FLARE: Template = {
  id: 'ato-stagger-flare',
  name: 'ATO · Stagger Flare (3pts aile)',
  tags: ['ato', 'flare', 'stagger', 'shooter', 'fin-de-match'],
  description:
    "Double écran flare en échelon (O4 + O5) dessiné après temps-mort pour libérer le meilleur tireur " +
    "O2 en reculant derrière la ligne à 3 points à l'aile droite.",
  defenseInitial: defaultDef(sf2Setup),
  steps: [
    { label: 'Setup ATO Stagger Flare', off: sf2Setup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'O2 contourne le 1er écran flare d’O4',
      off: sf2Set,
      ballCarrier: 'O1',
      annotations: [
        { type: 'screen', fromId: 'O4', toId: null, from: sf2Setup.O4, to: { x: sf2Setup.O4.x, y: sf2Setup.O4.y - 18 } } as Annotation,
        { type: 'screen', fromId: 'O5', toId: null, from: sf2Setup.O5, to: { x: sf2Setup.O5.x, y: sf2Setup.O5.y - 18 } } as Annotation,
        { type: 'cut', fromId: 'O2', toId: null, from: sf2Setup.O2, to: sf2Set.O2 } as Annotation,
        { type: 'dribble', fromId: 'O1', toId: null, from: sf2Setup.O1, to: sf2Set.O1 } as Annotation,
      ],
    },
    {
      label: 'O2 sort du 2e écran flare grand ouvert à 3pts',
      off: sf2Fade,
      ballCarrier: 'O1',
      annotations: [
        { type: 'cut', fromId: 'O2', toId: null, from: sf2Set.O2, to: sf2Fade.O2 } as Annotation,
        { type: 'cut', fromId: 'O4', toId: null, from: sf2Set.O4, to: sf2Fade.O4 } as Annotation,
      ],
    },
    {
      label: 'Skip pass O1 → O2 pour le 3 points décisif',
      off: sf2Pass,
      ballCarrier: 'O2',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O2', from: sf2Fade.O1, to: sf2Pass.O2 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 11. ATO — QUICK GHOST SLIP (2 SECONDES À JOUER)
// ============================================================
const gsSetup: AttackerPositions = {
  O1: { x: 300, y: 405 }, // porteur en tête
  O2: { x: 105, y: 270 }, // aile gauche (spacing)
  O3: { x: 485, y: 270 }, // ailier tireur qui sprinte en ghost screen éclair !
  O4: { x: 75, y: 120 },  // coin gauche
  O5: { x: 525, y: 120 }, // coin droit
};

const gsGhost: AttackerPositions = {
  ...gsSetup,
  O3: { x: 365, y: 345 }, // O3 sprinte feinter un ball screen éclair sur D1
  O1: { x: 255, y: 365 }, // O1 feinte de refuser puis attaque l'axe
};

const gsPop: AttackerPositions = {
  ...gsGhost,
  O1: { x: 275, y: 265 }, // O1 fixe deux défenseurs dans la raquette
  O3: { x: 445, y: 345 }, // O3 pop instantanément derrière l'arc !
};

const gsPass: AttackerPositions = {
  ...gsPop,
  O3: { x: 455, y: 340 }, // passe O1 → O3 en rythme pour le tir au buzzer
};

const ATO_GHOST_SLIP: Template = {
  id: 'ato-ghost-slip',
  name: 'ATO · Quick Ghost (2 secondes)',
  tags: ['ato', 'ghost', 'shooter', 'fin-de-match', 'pnr'],
  description:
    "Système éclair pour moins de 3 secondes au chrono : faux écran (ghost) express d'O3 qui " +
    "ressort immédiatement derrière l'arc pendant qu'O1 attaque pour provoquer l'hésitation du switch.",
  defenseInitial: defaultDef(gsSetup),
  steps: [
    { label: 'Setup Quick Ghost (5-Out)', off: gsSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'O3 sprinte feinter le ghost screen sur D1',
      off: gsGhost,
      ballCarrier: 'O1',
      annotations: [
        { type: 'cut', fromId: 'O3', toId: null, from: gsSetup.O3, to: gsGhost.O3 } as Annotation,
        { type: 'dribble', fromId: 'O1', toId: null, from: gsSetup.O1, to: gsGhost.O1 } as Annotation,
      ],
    },
    {
      label: 'O1 attaque l’axe, O3 pop instantanément à 3pts',
      off: gsPop,
      ballCarrier: 'O1',
      annotations: [
        { type: 'dribble', fromId: 'O1', toId: null, from: gsGhost.O1, to: gsPop.O1 } as Annotation,
        { type: 'cut', fromId: 'O3', toId: null, from: gsGhost.O3, to: gsPop.O3 } as Annotation,
      ],
    },
    {
      label: 'Passe éclair O1 → O3 pour tir 3 points',
      off: gsPass,
      ballCarrier: 'O3',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O3', from: gsPop.O1, to: gsPass.O3 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 12. PRESS BREAKER — TRIANGLE 2-1-2 (SORTIE LONGUE)
// ============================================================
const p2Setup: AttackerPositions = {
  O1: { x: 225, y: 500 }, // garde gauche (2 arrières bas)
  O2: { x: 375, y: 500 }, // garde droit
  O3: { x: 105, y: 315 }, // aile gauche profonde
  O4: { x: 300, y: 355 }, // relais axial (1 au milieu)
  O5: { x: 485, y: 215 }, // finisseur profond côté droit
};

const p2Swing: AttackerPositions = {
  ...p2Setup,
  O2: { x: 405, y: 455 }, // renversement O1 → O2 pour déplacer la 1re ligne de presse
  O4: { x: 340, y: 345 }, // O4 se montre au milieu dans la fenêtre
};

const p2Mid: AttackerPositions = {
  ...p2Swing,
  O4: { x: 315, y: 310 }, // O4 reçoit au milieu et pivote face au panier
  O5: { x: 425, y: 145 }, // O5 plonge attaquer le panier côté droit
  O3: { x: 145, y: 175 }, // O3 sprinte équilibrer côté gauche
};

const p2Finish: AttackerPositions = {
  ...p2Mid,
  O5: { x: 345, y: 115 }, // passe longue O4 → O5 en supériorité numérique
};

const ATO_PRESS_212: Template = {
  id: 'ato-press-212',
  name: 'Press Breaker · 2-1-2 (Sortie rapide)',
  tags: ['ato', 'press-break', 'anti-trap', 'passe', 'transition'],
  description:
    "Sortie de presse en 2-1-2 : renversement entre les deux arrières O1 → O2 pour désorganiser " +
    "la première rideau, entrée au milieu sur O4 puis passe profonde vers O5 en surnombre.",
  defenseInitial: defaultDef(p2Setup),
  steps: [
    { label: 'Setup Press Breaker 2-1-2', off: p2Setup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'Renversement O1 → O2 (déplace le 1er rideau)',
      off: p2Swing,
      ballCarrier: 'O2',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O2', from: p2Setup.O1, to: p2Swing.O2 } as Annotation,
        { type: 'cut', fromId: 'O2', toId: null, from: p2Setup.O2, to: p2Swing.O2 } as Annotation,
        { type: 'cut', fromId: 'O4', toId: null, from: p2Setup.O4, to: p2Swing.O4 } as Annotation,
      ],
    },
    {
      label: 'Entrée au milieu O2 → O4, O3 et O5 sprintent',
      off: p2Mid,
      ballCarrier: 'O4',
      annotations: [
        { type: 'pass', fromId: 'O2', toId: 'O4', from: p2Swing.O2, to: p2Mid.O4 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: p2Swing.O5, to: p2Mid.O5 } as Annotation,
        { type: 'cut', fromId: 'O3', toId: null, from: p2Swing.O3, to: p2Mid.O3 } as Annotation,
      ],
    },
    {
      label: 'Passe profonde O4 → O5 vers le cercle',
      off: p2Finish,
      ballCarrier: 'O5',
      annotations: [
        { type: 'cut', fromId: 'O5', toId: null, from: p2Mid.O5, to: p2Finish.O5 } as Annotation,
        { type: 'pass', fromId: 'O4', toId: 'O5', from: p2Mid.O4, to: p2Finish.O5 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// EXPORT
// ============================================================

export const ATO_SPECIAL_TEMPLATES: Template[] = [
  ATO_DOUBLE_RIP_LOB,
  ATO_FAKE_DHO_BACKDOOR,
  ATO_BUZZER_HAMMER,
  ATO_DOUBLE_ELEVATOR,
  ATO_ZIPPER_RIP,
  ATO_SLIP_SWITCH,
  ATO_PRESS_DIAMOND,
  ATO_PRESS_MIDDLE_FLASH,
  ATO_CROSS_SEAL,
  ATO_STAGGER_FLARE,
  ATO_GHOST_SLIP,
  ATO_PRESS_212,
];
