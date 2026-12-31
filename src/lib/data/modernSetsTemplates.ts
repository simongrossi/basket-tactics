// Systèmes demi-terrain modernes (NBA / Euroleague) : sets PnR, DHO,
// actions shooters et ATO de référence.
//
// Convention d'écriture : « l'étape N décrit ce qui mène à N » (étape 0 = Setup),
// convertie au chargement par `loadTemplate` / `toDepartureLabels`.
// Toutes les étapes respectent :
//  - Règle 1 : ≥ 34 px entre deux joueurs quelconques (marge ≥ 42 px visée)
//  - Distance par étape ≤ 5.5 m (≤ 203 px ; ≤ 175 px visé)

import type { AttackerPositions, Annotation } from '../types';
import type { Template } from './templates';
import { defaultDef } from './templateHelpers';

// ============================================================
// 1. PISTOL (21 SERIES — KEEP / DHO / ROLL)
// ============================================================
const pistolSetup: AttackerPositions = {
  O1: { x: 300, y: 410 }, // meneur en transition / early offense
  O2: { x: 485, y: 310 }, // arrière à l'aile droite
  O3: { x: 110, y: 280 }, // ailier côté faible
  O4: { x: 80, y: 120 },  // poste 4 au coin faible
  O5: { x: 390, y: 245 }, // pivot au coude droit (trailer)
};

const pistolEntry: AttackerPositions = {
  ...pistolSetup,
  O1: { x: 415, y: 355 }, // O1 suit sa passe vers O2 (chase)
};

const pistolDho: AttackerPositions = {
  ...pistolEntry,
  O1: { x: 460, y: 265 }, // O1 prend le main-à-main autour d'O2
  O2: { x: 525, y: 300 }, // O2 s'écarte après le main-à-main
  O5: { x: 395, y: 235 }, // O5 prêt pour le ball screen enchaîné
};

const pistolScreen: AttackerPositions = {
  ...pistolDho,
  O1: { x: 415, y: 295 }, // O1 attaque l'écran d'O5 vers l'axe
  O5: { x: 375, y: 240 }, // O5 tient l'écran
};

const pistolRoll: AttackerPositions = {
  ...pistolScreen,
  O1: { x: 305, y: 255 }, // O1 tourne le coin dans l'axe
  O5: { x: 335, y: 130 }, // O5 plonge vers le cercle
  O2: { x: 535, y: 155 }, // O2 glisse vers le coin fort (spacing)
};

const PISTOL_21: Template = {
  id: 'pistol-21',
  name: 'Pistol (21 Series)',
  tags: ['set', 'pistol', 'dho', 'pnr', 'porteur'],
  description:
    "Action 21 en early offense : O1 passe à O2 à l'aile, suit en main-à-main (DHO) puis enchaîne " +
    "directement sur un pick-and-roll avec O5 au coude. Met le défenseur du meneur à travers deux écrans.",
  defenseInitial: defaultDef(pistolSetup),
  scriptedActions: [
    { kind: 'offensive', id: 'pistol-1', type: 'pass', params: { from: 'O1', to: 'O2' }, label: 'Passe à l’aile' },
    { kind: 'offensive', id: 'pistol-2', type: 'hand-off', params: { giver: 'O2', receiver: 'O1' }, label: 'Main-à-main (chase)' },
    { kind: 'offensive', id: 'pistol-3', type: 'pick-and-roll', params: { ballHandler: 'O1', screener: 'O5', side: 'axe' }, label: 'Enchaînement PnR O5' },
  ],
  steps: [
    { label: 'Setup Pistol', off: pistolSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'O1 → O2 puis chase vers l’aile',
      off: pistolEntry,
      ballCarrier: 'O2',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O2', from: pistolSetup.O1, to: pistolSetup.O2 } as Annotation,
        { type: 'cut', fromId: 'O1', toId: null, from: pistolSetup.O1, to: pistolEntry.O1 } as Annotation,
      ],
    },
    {
      label: 'Main-à-main O2 → O1',
      off: pistolDho,
      ballCarrier: 'O1',
      annotations: [
        { type: 'pass', fromId: 'O2', toId: 'O1', from: pistolEntry.O2, to: pistolDho.O1 } as Annotation,
        { type: 'cut', fromId: 'O1', toId: null, from: pistolEntry.O1, to: pistolDho.O1 } as Annotation,
        { type: 'cut', fromId: 'O2', toId: null, from: pistolEntry.O2, to: pistolDho.O2 } as Annotation,
      ],
    },
    {
      label: 'O5 pose le ball screen dans l’axe',
      off: pistolScreen,
      ballCarrier: 'O1',
      forcedScreener: 'O5',
      annotations: [
        { type: 'dribble', fromId: 'O1', toId: null, from: pistolDho.O1, to: pistolScreen.O1 } as Annotation,
        { type: 'screen', fromId: 'O5', toId: null, from: pistolScreen.O5, to: { x: pistolScreen.O5.x + 18, y: pistolScreen.O5.y + 8 } } as Annotation,
      ],
    },
    {
      label: 'O1 attaque l’axe, O5 plonge au cercle',
      off: pistolRoll,
      ballCarrier: 'O1',
      annotations: [
        { type: 'dribble', fromId: 'O1', toId: null, from: pistolScreen.O1, to: pistolRoll.O1 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: pistolScreen.O5, to: pistolRoll.O5 } as Annotation,
        { type: 'cut', fromId: 'O2', toId: null, from: pistolScreen.O2, to: pistolRoll.O2 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 2. CHICAGO / ZOOM ACTION (PINDOWN + DHO)
// ============================================================
const chicagoSetup: AttackerPositions = {
  O1: { x: 290, y: 390 }, // meneur en tête de raquette
  O2: { x: 525, y: 125 }, // tireur au coin droit
  O3: { x: 100, y: 290 }, // ailier côté faible
  O4: { x: 455, y: 300 }, // poste 4 à l'aile droite (futur passeur DHO)
  O5: { x: 410, y: 175 }, // pivot côté fort (poseur du pindown)
};

const chicagoEntry: AttackerPositions = {
  ...chicagoSetup,
  O5: { x: 485, y: 195 }, // O5 glisse poser le pindown sur le défenseur de O2
};

const chicagoPin: AttackerPositions = {
  ...chicagoEntry,
  O2: { x: 515, y: 255 }, // O2 remonte en utilisant le pindown d'O5
  O4: { x: 455, y: 285 }, // O4 prépare le main-à-main
};

const chicagoZoom: AttackerPositions = {
  ...chicagoPin,
  O2: { x: 420, y: 330 }, // O2 reçoit en course autour d'O4 (Zoom DHO)
  O4: { x: 465, y: 250 }, // O4 pivote après le main-à-main
  O1: { x: 205, y: 365 }, // O1 dégage l'axe côté faible
};

const chicagoDrive: AttackerPositions = {
  ...chicagoZoom,
  O2: { x: 315, y: 270 }, // O2 attaque l'axe ou tire à 3pts
  O4: { x: 365, y: 145 }, // O4 plonge vers le cercle après le DHO
  O5: { x: 535, y: 115 }, // O5 pop/glisse vers le coin droit
};

const CHICAGO_ZOOM: Template = {
  id: 'chicago-zoom',
  name: 'Chicago (Zoom action)',
  tags: ['set', 'chicago', 'zoom', 'dho', 'pindown', 'shooter'],
  description:
    "Action Chicago / Zoom : passe au poste 4 à l'aile, pindown d'O5 pour O2 qui remonte du coin " +
    "directement dans un main-à-main (DHO) avec O4. Libère un tir en rythme ou une pénétration centrale.",
  defenseInitial: defaultDef(chicagoSetup),
  scriptedActions: [
    { kind: 'offensive', id: 'chicago-1', type: 'pass', params: { from: 'O1', to: 'O4' }, label: 'Passe à O4 à l’aile' },
    { kind: 'offensive', id: 'chicago-2', type: 'pin-down', params: { screener: 'O5', cutter: 'O2' }, label: 'Pindown O5 pour O2' },
    { kind: 'offensive', id: 'chicago-3', type: 'hand-off', params: { giver: 'O4', receiver: 'O2' }, label: 'Zoom DHO O4 → O2' },
  ],
  steps: [
    { label: 'Setup Chicago', off: chicagoSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'O1 → O4, O5 pose le pindown',
      off: chicagoEntry,
      ballCarrier: 'O4',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O4', from: chicagoSetup.O1, to: chicagoSetup.O4 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: chicagoSetup.O5, to: chicagoEntry.O5 } as Annotation,
        { type: 'screen', fromId: 'O5', toId: null, from: chicagoEntry.O5, to: { x: chicagoEntry.O5.x, y: chicagoEntry.O5.y + 18 } } as Annotation,
      ],
    },
    {
      label: 'O2 remonte sur le pindown vers O4',
      off: chicagoPin,
      ballCarrier: 'O4',
      annotations: [
        { type: 'cut', fromId: 'O2', toId: null, from: chicagoEntry.O2, to: chicagoPin.O2 } as Annotation,
      ],
    },
    {
      label: 'Zoom DHO : O4 remet à O2 en pleine course',
      off: chicagoZoom,
      ballCarrier: 'O2',
      annotations: [
        { type: 'pass', fromId: 'O4', toId: 'O2', from: chicagoPin.O4, to: chicagoZoom.O2 } as Annotation,
        { type: 'cut', fromId: 'O2', toId: null, from: chicagoPin.O2, to: chicagoZoom.O2 } as Annotation,
        { type: 'cut', fromId: 'O1', toId: null, from: chicagoPin.O1, to: chicagoZoom.O1 } as Annotation,
      ],
    },
    {
      label: 'O2 attaque l’axe, O4 plonge au cercle',
      off: chicagoDrive,
      ballCarrier: 'O2',
      annotations: [
        { type: 'dribble', fromId: 'O2', toId: null, from: chicagoZoom.O2, to: chicagoDrive.O2 } as Annotation,
        { type: 'cut', fromId: 'O4', toId: null, from: chicagoZoom.O4, to: chicagoDrive.O4 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: chicagoZoom.O5, to: chicagoDrive.O5 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 3. HORNS TWIST (DOUBLE BALL SCREEN RE-SCREEN)
// ============================================================
const htSetup: AttackerPositions = {
  O1: { x: 300, y: 400 },
  O2: { x: 70, y: 120 },  // coin gauche
  O3: { x: 530, y: 120 }, // coin droit
  O4: { x: 225, y: 245 }, // coude gauche
  O5: { x: 375, y: 245 }, // coude droit
};

const htScreen1: AttackerPositions = {
  ...htSetup,
  O4: { x: 265, y: 335 }, // O4 monte poser le 1er ball screen à gauche
};

const htUse1: AttackerPositions = {
  ...htScreen1,
  O1: { x: 205, y: 345 }, // O1 attaque à gauche en contournant l'écran d'O4
  O5: { x: 315, y: 295 }, // O5 glisse préparer le re-screen (twist)
};

const htTwist: AttackerPositions = {
  ...htUse1,
  O1: { x: 265, y: 340 }, // O1 renverse vers le 2e écran (O5)
  O4: { x: 145, y: 295 }, // O4 pop à 3 points côté gauche
  O5: { x: 315, y: 285 }, // O5 tient le re-screen
};

const htRoll: AttackerPositions = {
  ...htTwist,
  O1: { x: 365, y: 275 }, // O1 attaque à droite après le twist
  O5: { x: 310, y: 155 }, // O5 plonge vers le cercle
};

const HORNS_TWIST: Template = {
  id: 'horns-twist',
  name: 'Horns twist',
  tags: ['set', 'horns', 'pnr', 'porteur'],
  description:
    "Alignement Horns avec double écran porteur inversé : O4 pose à gauche puis pop à 3 points, " +
    "O5 enchaîne immédiatement en re-screen vers la droite et plonge au cercle.",
  defenseInitial: defaultDef(htSetup),
  steps: [
    { label: 'Setup Horns (2 coins + 2 coudes)', off: htSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'O4 monte poser le 1er écran porteur',
      off: htScreen1,
      ballCarrier: 'O1',
      forcedScreener: 'O4',
      annotations: [
        { type: 'cut', fromId: 'O4', toId: null, from: htSetup.O4, to: htScreen1.O4 } as Annotation,
        { type: 'screen', fromId: 'O4', toId: null, from: htScreen1.O4, to: { x: htScreen1.O4.x - 16, y: htScreen1.O4.y + 8 } } as Annotation,
      ],
    },
    {
      label: 'O1 amorce à gauche, O5 prépare le twist',
      off: htUse1,
      ballCarrier: 'O1',
      annotations: [
        { type: 'dribble', fromId: 'O1', toId: null, from: htScreen1.O1, to: htUse1.O1 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: htScreen1.O5, to: htUse1.O5 } as Annotation,
      ],
    },
    {
      label: 'Twist : O4 pop à 3pts, O5 pose le re-screen',
      off: htTwist,
      ballCarrier: 'O1',
      forcedScreener: 'O5',
      annotations: [
        { type: 'dribble', fromId: 'O1', toId: null, from: htUse1.O1, to: htTwist.O1 } as Annotation,
        { type: 'cut', fromId: 'O4', toId: null, from: htUse1.O4, to: htTwist.O4 } as Annotation,
        { type: 'screen', fromId: 'O5', toId: null, from: htTwist.O5, to: { x: htTwist.O5.x + 16, y: htTwist.O5.y + 8 } } as Annotation,
      ],
    },
    {
      label: 'O1 attaque à droite, O5 plonge au cercle',
      off: htRoll,
      ballCarrier: 'O1',
      annotations: [
        { type: 'dribble', fromId: 'O1', toId: null, from: htTwist.O1, to: htRoll.O1 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: htTwist.O5, to: htRoll.O5 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 4. HORNS CHEST / DIVE (HIGH-POST ENTRY + GIVE & GO)
// ============================================================
const hcSetup: AttackerPositions = {
  O1: { x: 300, y: 390 },
  O2: { x: 75, y: 120 },  // coin gauche
  O3: { x: 525, y: 120 }, // coin droit
  O4: { x: 225, y: 245 }, // coude gauche
  O5: { x: 375, y: 245 }, // coude droit
};

const hcEntry: AttackerPositions = {
  ...hcSetup,
  O4: { x: 235, y: 265 }, // O4 fait un appel au coude gauche
};

const hcCut: AttackerPositions = {
  ...hcEntry,
  O1: { x: 295, y: 270 }, // O1 coupe fort autour d'O4 (ou back-screen d'O5)
  O5: { x: 345, y: 205 }, // O5 glisse vers le milieu pour poser un back screen
};

const hcDive: AttackerPositions = {
  ...hcCut,
  O1: { x: 315, y: 130 }, // O1 plonge au cercle sur l'écran d'O5
  O3: { x: 475, y: 265 }, // O3 remonte à l'aile droite (soupape 3pts)
};

const hcPass: AttackerPositions = {
  ...hcDive,
  O1: { x: 305, y: 115 }, // O1 finit au cercle sur passe intérieure d'O4
};

const HORNS_CHEST: Template = {
  id: 'horns-chest',
  name: 'Horns chest (dive)',
  tags: ['set', 'horns', 'high-post', 'off-ball', 'cut'],
  description:
    "Entrée au coude gauche sur O4 depuis Horns. O5 pose un écran dans le dos (back screen) pour " +
    "libérer la coupe directe d'O1 vers le cercle ; O3 remonte à l'aile en soupape.",
  defenseInitial: defaultDef(hcSetup),
  steps: [
    { label: 'Setup Horns', off: hcSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'Entrée au poste haut O1 → O4',
      off: hcEntry,
      ballCarrier: 'O4',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O4', from: hcSetup.O1, to: hcEntry.O4 } as Annotation,
        { type: 'cut', fromId: 'O4', toId: null, from: hcSetup.O4, to: hcEntry.O4 } as Annotation,
      ],
    },
    {
      label: 'O1 amorce sa coupe, O5 pose le back screen',
      off: hcCut,
      ballCarrier: 'O4',
      annotations: [
        { type: 'cut', fromId: 'O1', toId: null, from: hcEntry.O1, to: hcCut.O1 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: hcEntry.O5, to: hcCut.O5 } as Annotation,
        { type: 'screen', fromId: 'O5', toId: null, from: hcCut.O5, to: { x: hcCut.O5.x - 16, y: hcCut.O5.y + 8 } } as Annotation,
      ],
    },
    {
      label: 'O1 plonge au panier, O3 lève à l’aile',
      off: hcDive,
      ballCarrier: 'O4',
      annotations: [
        { type: 'cut', fromId: 'O1', toId: null, from: hcCut.O1, to: hcDive.O1 } as Annotation,
        { type: 'cut', fromId: 'O3', toId: null, from: hcCut.O3, to: hcDive.O3 } as Annotation,
      ],
    },
    {
      label: 'Passe intérieure O4 → O1 pour layup',
      off: hcPass,
      ballCarrier: 'O1',
      annotations: [
        { type: 'pass', fromId: 'O4', toId: 'O1', from: hcDive.O4, to: hcPass.O1 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 5. RAM PNR (DOWN SCREEN POUR LE POSEUR PUIS BALL SCREEN)
// ============================================================
const ramSetup: AttackerPositions = {
  O1: { x: 300, y: 405 }, // meneur en tête de raquette
  O2: { x: 95, y: 265 },  // aile gauche
  O3: { x: 520, y: 125 }, // coin droit
  O4: { x: 390, y: 265 }, // poste 4 haut prêt à descendre le Ram screen
  O5: { x: 370, y: 135 }, // pivot au bloc bas droit (futur poseur PnR)
};

const ramDownScreen: AttackerPositions = {
  ...ramSetup,
  O4: { x: 405, y: 195 }, // O4 descend poser un pindown pour O5
};

const ramBigUp: AttackerPositions = {
  ...ramDownScreen,
  O5: { x: 345, y: 315 }, // O5 jaillit libre pour poser le PnR sur D1
  O4: { x: 485, y: 270 }, // O4 s'écarte à l'aile droite
};

const ramUse: AttackerPositions = {
  ...ramBigUp,
  O1: { x: 395, y: 325 }, // O1 attaque l'écran d'O5 (D5 est en retard !)
};

const ramRoll: AttackerPositions = {
  ...ramUse,
  O1: { x: 365, y: 230 }, // O1 pénètre dans l'intervalle
  O5: { x: 295, y: 165 }, // O5 plonge au cercle
};

const RAM_PNR: Template = {
  id: 'ram-pnr',
  name: 'Ram PNR',
  tags: ['set', 'ram', 'pnr', 'porteur'],
  description:
    "Écran pour le poseur : O4 descend poser un pindown sur le défenseur d'O5 (Ram screen), puis O5 " +
    "remonte aussitôt poser le pick-and-roll pour O1. Met le pivot défenseur en retard sur la couverture.",
  defenseInitial: defaultDef(ramSetup),
  steps: [
    { label: 'Setup Ram PNR', off: ramSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'O4 pose le Ram screen (pindown) pour O5',
      off: ramDownScreen,
      ballCarrier: 'O1',
      annotations: [
        { type: 'cut', fromId: 'O4', toId: null, from: ramSetup.O4, to: ramDownScreen.O4 } as Annotation,
        { type: 'screen', fromId: 'O4', toId: null, from: ramDownScreen.O4, to: { x: ramDownScreen.O4.x, y: ramDownScreen.O4.y + 18 } } as Annotation,
      ],
    },
    {
      label: 'O5 sort libre poser le ball screen',
      off: ramBigUp,
      ballCarrier: 'O1',
      forcedScreener: 'O5',
      annotations: [
        { type: 'cut', fromId: 'O5', toId: null, from: ramDownScreen.O5, to: ramBigUp.O5 } as Annotation,
        { type: 'cut', fromId: 'O4', toId: null, from: ramDownScreen.O4, to: ramBigUp.O4 } as Annotation,
        { type: 'screen', fromId: 'O5', toId: null, from: ramBigUp.O5, to: { x: ramBigUp.O5.x + 16, y: ramBigUp.O5.y + 8 } } as Annotation,
      ],
    },
    {
      label: 'O1 utilise l’écran d’O5',
      off: ramUse,
      ballCarrier: 'O1',
      annotations: [
        { type: 'dribble', fromId: 'O1', toId: null, from: ramBigUp.O1, to: ramUse.O1 } as Annotation,
      ],
    },
    {
      label: 'O1 attaque l’intervalle, O5 roll au cercle',
      off: ramRoll,
      ballCarrier: 'O1',
      annotations: [
        { type: 'dribble', fromId: 'O1', toId: null, from: ramUse.O1, to: ramRoll.O1 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: ramUse.O5, to: ramRoll.O5 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 6. DOUBLE DRAG (TRANSITION / EARLY OFFENSE)
// ============================================================
const ddSetup: AttackerPositions = {
  O1: { x: 430, y: 440 }, // meneur montant la balle côté droit
  O2: { x: 545, y: 150 }, // coin droit (spacing fort)
  O3: { x: 65, y: 150 },  // coin gauche (spacing faible)
  O4: { x: 350, y: 365 }, // 1er trailer (pop)
  O5: { x: 280, y: 325 }, // 2e trailer (roll)
};

const ddSet: AttackerPositions = {
  ...ddSetup,
  O1: { x: 410, y: 395 }, // O1 s'engage vers le double écran en échelon
  O4: { x: 355, y: 345 }, // 1er écran posé
  O5: { x: 270, y: 315 }, // 2e écran posé en décalé
};

const ddUse1: AttackerPositions = {
  ...ddSet,
  O1: { x: 295, y: 365 }, // O1 passe le 1er écran et attaque le 2e
  O4: { x: 425, y: 340 }, // O4 pop à 3 points derrière le ballon
};

const ddFinish: AttackerPositions = {
  ...ddUse1,
  O1: { x: 195, y: 275 }, // O1 sort du 2e écran vers l'aile gauche
  O5: { x: 275, y: 170 }, // O5 plonge fort au cercle
};

const DOUBLE_DRAG: Template = {
  id: 'double-drag',
  name: 'Double drag (transition)',
  tags: ['pnr', 'drag', 'transition', 'porteur'],
  description:
    "Double écran de transition en échelon : O4 et O5 arrivent en trailers et enchaînent deux écrans " +
    "porteur pour O1. O4 pop à 3 points, O5 plonge au cercle (action signature du jeu rapide moderne).",
  defenseInitial: defaultDef(ddSetup),
  steps: [
    { label: 'Setup Double drag', off: ddSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'O4 et O5 posent le double écran en échelon',
      off: ddSet,
      ballCarrier: 'O1',
      forcedScreener: 'O4',
      annotations: [
        { type: 'dribble', fromId: 'O1', toId: null, from: ddSetup.O1, to: ddSet.O1 } as Annotation,
        { type: 'screen', fromId: 'O4', toId: null, from: ddSet.O4, to: { x: ddSet.O4.x - 16, y: ddSet.O4.y + 8 } } as Annotation,
        { type: 'screen', fromId: 'O5', toId: null, from: ddSet.O5, to: { x: ddSet.O5.x - 16, y: ddSet.O5.y + 8 } } as Annotation,
      ],
    },
    {
      label: 'O1 passe le 1er écran, O4 pop à 3pts',
      off: ddUse1,
      ballCarrier: 'O1',
      forcedScreener: 'O5',
      annotations: [
        { type: 'dribble', fromId: 'O1', toId: null, from: ddSet.O1, to: ddUse1.O1 } as Annotation,
        { type: 'cut', fromId: 'O4', toId: null, from: ddSet.O4, to: ddUse1.O4 } as Annotation,
      ],
    },
    {
      label: 'O1 attaque la gauche, O5 plonge au cercle',
      off: ddFinish,
      ballCarrier: 'O1',
      annotations: [
        { type: 'dribble', fromId: 'O1', toId: null, from: ddUse1.O1, to: ddFinish.O1 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: ddUse1.O5, to: ddFinish.O5 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 7. STEP-UP PNR (ÉCRAN DOS À LA LIGNE DE FOND)
// ============================================================
const suSetup: AttackerPositions = {
  O1: { x: 465, y: 315 }, // porteur à l'aile droite
  O2: { x: 540, y: 120 }, // coin droit (espace bas)
  O3: { x: 115, y: 295 }, // aile gauche
  O4: { x: 75, y: 120 },  // coin gauche
  O5: { x: 385, y: 185 }, // pivot côté fort qui remonte en step-up
};

const suSet: AttackerPositions = {
  ...suSetup,
  O5: { x: 425, y: 255 }, // O5 remonte dos à la baseline pour empêcher l'ICE
};

const suDrive: AttackerPositions = {
  ...suSet,
  O1: { x: 345, y: 280 }, // O1 attaque l'axe en frôlant l'écran step-up
};

const suRoll: AttackerPositions = {
  ...suDrive,
  O1: { x: 280, y: 220 }, // O1 attaque le cœur de la raquette
  O5: { x: 365, y: 135 }, // O5 plonge derrière le porteur
  O3: { x: 175, y: 350 }, // O3 remonte en soupape en tête de raquette
};

const STEP_UP_PNR: Template = {
  id: 'step-up-pnr',
  name: 'Step-up PNR',
  tags: ['pnr', 'step-up', 'porteur', 'wing'],
  description:
    "Écran porteur posé dos à la ligne de fond (step-up) sur l'aile droite : neutralise la couverture " +
    "ICE et ouvre un couloir direct vers l'axe pour O1, avec plongeon d'O5 derrière le ballon.",
  defenseInitial: defaultDef(suSetup),
  steps: [
    { label: 'Setup Step-up (aile droite)', off: suSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'O5 remonte poser le step-up dos à la baseline',
      off: suSet,
      ballCarrier: 'O1',
      forcedScreener: 'O5',
      annotations: [
        { type: 'cut', fromId: 'O5', toId: null, from: suSetup.O5, to: suSet.O5 } as Annotation,
        { type: 'screen', fromId: 'O5', toId: null, from: suSet.O5, to: { x: suSet.O5.x, y: suSet.O5.y + 18 } } as Annotation,
      ],
    },
    {
      label: 'O1 attaque l’axe en sortie d’écran',
      off: suDrive,
      ballCarrier: 'O1',
      annotations: [
        { type: 'dribble', fromId: 'O1', toId: null, from: suSet.O1, to: suDrive.O1 } as Annotation,
      ],
    },
    {
      label: 'O1 pénètre au cœur, O5 plonge au cercle',
      off: suRoll,
      ballCarrier: 'O1',
      annotations: [
        { type: 'dribble', fromId: 'O1', toId: null, from: suDrive.O1, to: suRoll.O1 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: suDrive.O5, to: suRoll.O5 } as Annotation,
        { type: 'cut', fromId: 'O3', toId: null, from: suDrive.O3, to: suRoll.O3 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 8. GHOST SCREEN (FAUX ÉCRAN D'UN ARRIÈRE + POP 3PTS)
// ============================================================
const ghSetup: AttackerPositions = {
  O1: { x: 250, y: 380 }, // porteur slot gauche
  O2: { x: 455, y: 300 }, // tireur aile droite qui va sprinter en ghost screen
  O3: { x: 75, y: 120 },  // coin gauche
  O4: { x: 525, y: 120 }, // coin droit
  O5: { x: 355, y: 130 }, // dunker spot droit
};

const ghFake: AttackerPositions = {
  ...ghSetup,
  O2: { x: 325, y: 330 }, // O2 sprinte feinter l'écran sur D1 sans contact
};

const ghPop: AttackerPositions = {
  ...ghFake,
  O1: { x: 315, y: 270 }, // O1 attaque l'intervalle vers la raquette
  O2: { x: 435, y: 330 }, // O2 s'écarte instantanément à 3 points (ghost pop)
};

const ghKick: AttackerPositions = {
  ...ghPop,
  O1: { x: 290, y: 215 }, // O1 fixe l'aide et ressort à O2 ouvert à 3pts
};

const GHOST_SCREEN: Template = {
  id: 'ghost-screen',
  name: 'Ghost screen (faux écran)',
  tags: ['pnr', 'ghost', 'porteur', 'shooter'],
  description:
    "Faux écran (ghost) d'un arrière tireur : O2 sprinte feinter un écran porteur sur D1 puis glisse " +
    "aussitôt derrière l'arc à 3 points pour sanctionner l'hésitation d'un switch.",
  defenseInitial: defaultDef(ghSetup),
  steps: [
    { label: 'Setup Ghost screen', off: ghSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'O2 sprinte feinter l’écran porteur',
      off: ghFake,
      ballCarrier: 'O1',
      annotations: [
        { type: 'cut', fromId: 'O2', toId: null, from: ghSetup.O2, to: ghFake.O2 } as Annotation,
        { type: 'screen', fromId: 'O2', toId: null, from: ghFake.O2, to: { x: ghFake.O2.x - 16, y: ghFake.O2.y + 8 } } as Annotation,
      ],
    },
    {
      label: 'O2 slip/pop à 3pts pendant que O1 attaque',
      off: ghPop,
      ballCarrier: 'O1',
      annotations: [
        { type: 'dribble', fromId: 'O1', toId: null, from: ghFake.O1, to: ghPop.O1 } as Annotation,
        { type: 'cut', fromId: 'O2', toId: null, from: ghFake.O2, to: ghPop.O2 } as Annotation,
      ],
    },
    {
      label: 'Kick-out O1 → O2 ouvert à 3 points',
      off: ghKick,
      ballCarrier: 'O2',
      annotations: [
        { type: 'dribble', fromId: 'O1', toId: null, from: ghPop.O1, to: ghKick.O1 } as Annotation,
        { type: 'pass', fromId: 'O1', toId: 'O2', from: ghKick.O1, to: ghKick.O2 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 9. WARRIORS POST SPLIT (SPLIT CUTS AU POSTE BAS)
// ============================================================
const wsSetup: AttackerPositions = {
  O1: { x: 145, y: 315 }, // porteur à l'aile gauche
  O2: { x: 300, y: 385 }, // arrière en tête de raquette
  O3: { x: 525, y: 120 }, // coin faible droit
  O4: { x: 475, y: 295 }, // aile droite
  O5: { x: 205, y: 175 }, // pivot au mi-poste gauche
};

const wsEntry: AttackerPositions = {
  ...wsSetup,
  O1: { x: 215, y: 335 }, // O1 entre au poste puis glisse poser l'écran split
};

const wsSplit: AttackerPositions = {
  ...wsEntry,
  O1: { x: 265, y: 330 }, // O1 pose l'écran split pour O2
  O2: { x: 185, y: 335 }, // O2 ressort sur l'écran côté ballon (ou flare)
};

const wsCounter: AttackerPositions = {
  ...wsSplit,
  O2: { x: 120, y: 290 }, // O2 s'ouvre à 3 points à l'aile gauche
  O1: { x: 290, y: 165 }, // O1 slip vers le panier après son écran
};

const wsPass: AttackerPositions = {
  ...wsCounter,
  O2: { x: 115, y: 285 }, // O5 ressort à O2 pour le tir en rythme
};

const WARRIORS_SPLIT: Template = {
  id: 'warriors-split',
  name: 'Post split (Warriors)',
  tags: ['set', 'split', 'post', 'off-ball', 'shooter'],
  description:
    "Action Split Cuts signature des Warriors : entrée au poste sur O5, puis écran croisé entre " +
    "O1 et O2. O2 ressort à 3 points pendant qu'O1 slip vers le cercle — double menace sur la passe d'O5.",
  defenseInitial: defaultDef(wsSetup),
  steps: [
    { label: 'Setup Post split', off: wsSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'Entrée au poste O1 → O5',
      off: wsEntry,
      ballCarrier: 'O5',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O5', from: wsSetup.O1, to: wsSetup.O5 } as Annotation,
        { type: 'cut', fromId: 'O1', toId: null, from: wsSetup.O1, to: wsEntry.O1 } as Annotation,
      ],
    },
    {
      label: 'Écran split d’O1 pour O2',
      off: wsSplit,
      ballCarrier: 'O5',
      annotations: [
        { type: 'cut', fromId: 'O1', toId: null, from: wsEntry.O1, to: wsSplit.O1 } as Annotation,
        { type: 'screen', fromId: 'O1', toId: null, from: wsSplit.O1, to: { x: wsSplit.O1.x + 16, y: wsSplit.O1.y + 8 } } as Annotation,
        { type: 'cut', fromId: 'O2', toId: null, from: wsEntry.O2, to: wsSplit.O2 } as Annotation,
      ],
    },
    {
      label: 'O2 sort à 3pts, O1 slip vers le cercle',
      off: wsCounter,
      ballCarrier: 'O5',
      annotations: [
        { type: 'cut', fromId: 'O2', toId: null, from: wsSplit.O2, to: wsCounter.O2 } as Annotation,
        { type: 'cut', fromId: 'O1', toId: null, from: wsSplit.O1, to: wsCounter.O1 } as Annotation,
      ],
    },
    {
      label: 'Passe O5 → O2 ouvert à l’aile',
      off: wsPass,
      ballCarrier: 'O2',
      annotations: [
        { type: 'pass', fromId: 'O5', toId: 'O2', from: wsCounter.O5, to: wsPass.O2 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 10. DIAMOND (ALIGNEMENT LOSANGE — DOUBLE SORTIE SHOOTER)
// ============================================================
const diaSetup: AttackerPositions = {
  O1: { x: 300, y: 405 }, // meneur en tête
  O2: { x: 300, y: 260 }, // sommet du losange (tireur)
  O4: { x: 220, y: 190 }, // côté gauche du losange
  O5: { x: 380, y: 190 }, // côté droit du losange
  O3: { x: 300, y: 120 }, // base du losange sous le cercle
};

const diaScreens: AttackerPositions = {
  ...diaSetup,
  O2: { x: 160, y: 270 }, // O2 sort à gauche sur l'écran d'O4
  O5: { x: 360, y: 155 }, // O5 glisse poser le pindown pour O3
  O3: { x: 425, y: 185 }, // O3 amorce sa sortie droite
};

const diaPop: AttackerPositions = {
  ...diaScreens,
  O2: { x: 115, y: 285 }, // O2 ouvert à l'aile gauche
  O3: { x: 485, y: 275 }, // O3 sort au tir à l'aile droite
  O4: { x: 260, y: 140 }, // O4 roule vers le cercle après son écran
};

const diaPass: AttackerPositions = {
  ...diaPop,
  O3: { x: 485, y: 275 }, // O1 sert O3 en rythme à l'aile droite
};

const DIAMOND_SET: Template = {
  id: 'diamond-set',
  name: 'Diamond (losange)',
  tags: ['set', 'diamond', 'off-ball', 'shooter'],
  description:
    "Alignement classique en losange : O2 sort à l'aile gauche pendant qu'O5 pose un pindown pour O3 " +
    "vers l'aile droite, créant deux sorties de tireurs simultanées et un plongeon d'O4 au cercle.",
  defenseInitial: defaultDef(diaSetup),
  steps: [
    { label: 'Setup Diamond (losange)', off: diaSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'O2 sort à gauche, O5 pose l’écran pour O3',
      off: diaScreens,
      ballCarrier: 'O1',
      annotations: [
        { type: 'cut', fromId: 'O2', toId: null, from: diaSetup.O2, to: diaScreens.O2 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: diaSetup.O5, to: diaScreens.O5 } as Annotation,
        { type: 'screen', fromId: 'O5', toId: null, from: diaScreens.O5, to: { x: diaScreens.O5.x, y: diaScreens.O5.y + 18 } } as Annotation,
        { type: 'cut', fromId: 'O3', toId: null, from: diaSetup.O3, to: diaScreens.O3 } as Annotation,
      ],
    },
    {
      label: 'O3 sort à 3pts à droite, O4 plonge au cercle',
      off: diaPop,
      ballCarrier: 'O1',
      annotations: [
        { type: 'cut', fromId: 'O2', toId: null, from: diaScreens.O2, to: diaPop.O2 } as Annotation,
        { type: 'cut', fromId: 'O3', toId: null, from: diaScreens.O3, to: diaPop.O3 } as Annotation,
        { type: 'cut', fromId: 'O4', toId: null, from: diaScreens.O4, to: diaPop.O4 } as Annotation,
      ],
    },
    {
      label: 'Passe O1 → O3 pour tir ouvert à 3 points',
      off: diaPass,
      ballCarrier: 'O3',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O3', from: diaPop.O1, to: diaPass.O3 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 11. LOOP (DOUBLE ÉCRAN BASELINE POUR SHOOTER)
// ============================================================
const lpSetup: AttackerPositions = {
  O1: { x: 300, y: 395 }, // meneur en tête
  O2: { x: 115, y: 295 }, // tireur à l'aile gauche (va boucler sous le cercle)
  O3: { x: 485, y: 295 }, // ailier droit (receveur relais)
  O4: { x: 225, y: 145 }, // bloc bas gauche (1er écran)
  O5: { x: 385, y: 165 }, // bloc bas droit (2e écran)
};

const lpEntry: AttackerPositions = {
  ...lpSetup,
  O2: { x: 165, y: 170 }, // O2 plonge vers la ligne de fond
};

const lpBaseline: AttackerPositions = {
  ...lpEntry,
  O2: { x: 325, y: 120 }, // O2 passe sous le panier autour d'O4
  O5: { x: 410, y: 190 }, // O5 angle son 2e écran vers l'aile droite
  O3: { x: 460, y: 355 }, // O3 lève en tête droite pour laisser l'aile libre
};

const lpExit: AttackerPositions = {
  ...lpBaseline,
  O2: { x: 470, y: 225 }, // O2 sort de la boucle à l'aile droite
};

const lpCatch: AttackerPositions = {
  ...lpExit,
  O2: { x: 495, y: 260 }, // O2 reçoit de O3 pour un tir à 3pts
};

const LOOP_SET: Template = {
  id: 'loop-set',
  name: 'Loop (boucle baseline)',
  tags: ['set', 'loop', 'stagger', 'off-ball', 'shooter'],
  description:
    "Boucle complète sous le cercle : après la passe à l'aile droite, O2 contourne la ligne de fond " +
    "derrière le double écran d'O4 et O5 pour ressortir à 3 points côté ballon.",
  defenseInitial: defaultDef(lpSetup),
  steps: [
    { label: 'Setup Loop', off: lpSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'O1 → O3, O2 amorce sa plongée baseline',
      off: lpEntry,
      ballCarrier: 'O3',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O3', from: lpSetup.O1, to: lpSetup.O3 } as Annotation,
        { type: 'cut', fromId: 'O2', toId: null, from: lpSetup.O2, to: lpEntry.O2 } as Annotation,
        { type: 'screen', fromId: 'O4', toId: null, from: lpEntry.O4, to: { x: lpEntry.O4.x - 16, y: lpEntry.O4.y } } as Annotation,
      ],
    },
    {
      label: 'O2 boucle sous le panier, O5 oriente le 2e écran',
      off: lpBaseline,
      ballCarrier: 'O3',
      annotations: [
        { type: 'cut', fromId: 'O2', toId: null, from: lpEntry.O2, to: lpBaseline.O2 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: lpEntry.O5, to: lpBaseline.O5 } as Annotation,
        { type: 'screen', fromId: 'O5', toId: null, from: lpBaseline.O5, to: { x: lpBaseline.O5.x + 12, y: lpBaseline.O5.y + 14 } } as Annotation,
        { type: 'dribble', fromId: 'O3', toId: null, from: lpEntry.O3, to: lpBaseline.O3 } as Annotation,
      ],
    },
    {
      label: 'O2 sort à l’aile droite sur l’écran d’O5',
      off: lpExit,
      ballCarrier: 'O3',
      annotations: [
        { type: 'cut', fromId: 'O2', toId: null, from: lpBaseline.O2, to: lpExit.O2 } as Annotation,
      ],
    },
    {
      label: 'Passe O3 → O2 pour tir 3 points en rythme',
      off: lpCatch,
      ballCarrier: 'O2',
      annotations: [
        { type: 'pass', fromId: 'O3', toId: 'O2', from: lpExit.O3, to: lpCatch.O2 } as Annotation,
        { type: 'cut', fromId: 'O2', toId: null, from: lpExit.O2, to: lpCatch.O2 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 12. ELEVATOR DOORS (DEMI-TERRAIN — PORTES D'ASCENSEUR)
// ============================================================
const elSetup: AttackerPositions = {
  O1: { x: 250, y: 390 }, // meneur slot gauche
  O2: { x: 475, y: 300 }, // ailier droit (passeur de l'action)
  O3: { x: 300, y: 120 }, // tireur sous le panier
  O4: { x: 235, y: 235 }, // porte gauche (coude gauche)
  O5: { x: 365, y: 235 }, // porte droite (coude droit)
};

const elEntry: AttackerPositions = {
  ...elSetup,
  O3: { x: 300, y: 215 }, // O3 sprinte entre les deux portes ouvertes
  O1: { x: 115, y: 285 }, // O1 s'écarte à l'aile gauche (spacing)
};

const elClose: AttackerPositions = {
  ...elEntry,
  O3: { x: 300, y: 345 }, // O3 ressort à 3 points plein axe
  O4: { x: 272, y: 245 }, // O4 ferme la porte gauche (56 px d'écart avec O5)
  O5: { x: 328, y: 245 }, // O5 ferme la porte droite sur le défenseur de O3
};

const elCatch: AttackerPositions = {
  ...elClose,
  O3: { x: 300, y: 350 }, // O2 sert O3 grand ouvert à 3pts
};

const ELEVATOR_SET: Template = {
  id: 'elevator-set',
  name: 'Elevator doors (demi-terrain)',
  tags: ['set', 'elevator', 'ato', 'off-ball', 'shooter'],
  description:
    "Système ATO rendu célèbre par les Spurs et les Warriors : O3 sprinte entre O4 et O5 postés aux " +
    "coudes, qui referment aussitôt les « portes d'ascenseur » sur son défenseur pour un tir à 3 points axial.",
  defenseInitial: defaultDef(elSetup),
  steps: [
    { label: 'Setup Elevator (portes aux coudes)', off: elSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'O1 → O2, O3 s’engage entre les portes',
      off: elEntry,
      ballCarrier: 'O2',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O2', from: elSetup.O1, to: elSetup.O2 } as Annotation,
        { type: 'cut', fromId: 'O3', toId: null, from: elSetup.O3, to: elEntry.O3 } as Annotation,
        { type: 'cut', fromId: 'O1', toId: null, from: elSetup.O1, to: elEntry.O1 } as Annotation,
      ],
    },
    {
      label: 'Les portes se referment : O3 sort à 3pts axial',
      off: elClose,
      ballCarrier: 'O2',
      annotations: [
        { type: 'cut', fromId: 'O3', toId: null, from: elEntry.O3, to: elClose.O3 } as Annotation,
        { type: 'cut', fromId: 'O4', toId: null, from: elEntry.O4, to: elClose.O4 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: elEntry.O5, to: elClose.O5 } as Annotation,
        { type: 'screen', fromId: 'O4', toId: null, from: elClose.O4, to: { x: elClose.O4.x, y: elClose.O4.y - 18 } } as Annotation,
        { type: 'screen', fromId: 'O5', toId: null, from: elClose.O5, to: { x: elClose.O5.x, y: elClose.O5.y - 18 } } as Annotation,
      ],
    },
    {
      label: 'Passe O2 → O3 pour tir ouvert à 3 points',
      off: elCatch,
      ballCarrier: 'O3',
      annotations: [
        { type: 'pass', fromId: 'O2', toId: 'O3', from: elClose.O2, to: elCatch.O3 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// EXPORT
// ============================================================

export const MODERN_SET_TEMPLATES: Template[] = [
  PISTOL_21,
  CHICAGO_ZOOM,
  HORNS_TWIST,
  HORNS_CHEST,
  RAM_PNR,
  DOUBLE_DRAG,
  STEP_UP_PNR,
  GHOST_SCREEN,
  WARRIORS_SPLIT,
  DIAMOND_SET,
  LOOP_SET,
  ELEVATOR_SET,
];
