// Systèmes officiels NBA modernes (Nuggets, Celtics, Spurs, Warriors, Suns,
// Mavericks) : Pistol Rip, Two-Man Game DHO, Double DHO, Inverted PnR,
// Spurs Weak, Horns Out, Get Action, Wide Pin-down, Chin PnR, 77 Spread PnR.
//
// Convention d'écriture : « l'étape N décrit ce qui mène à N » (étape 0 = Setup),
// convertie au chargement par `loadTemplate` / `toDepartureLabels`.

import type { AttackerPositions, Annotation } from '../types';
import type { Template } from './templates';
import { defaultDef } from './templateHelpers';

// ============================================================
// 1. 21 RIP (CONTRE DU PISTOL — BACK SCREEN AU CERCLE)
// ============================================================
const prSetup: AttackerPositions = {
  O1: { x: 300, y: 405 }, // meneur
  O2: { x: 485, y: 300 }, // arrière aile droite
  O3: { x: 105, y: 270 }, // aile gauche
  O4: { x: 75, y: 120 },  // coin gauche
  O5: { x: 380, y: 245 }, // pivot au coude droit (pose le rip back screen)
};

const prPass: AttackerPositions = {
  ...prSetup,
  O1: { x: 355, y: 345 }, // O1 feinte de suivre le Pistol DHO puis plonge vers O5
  O5: { x: 355, y: 265 }, // O5 tourne son dos vers le panier (rip screen)
};

const prCut: AttackerPositions = {
  ...prPass,
  O1: { x: 335, y: 175 }, // O1 coupe fort dans le dos de son défenseur
};

const prLob: AttackerPositions = {
  ...prCut,
  O1: { x: 315, y: 115 }, // O2 glisse la passe lobée au cercle à O1
  O5: { x: 385, y: 335 }, // O5 ressort en soupape à 3pts
};

const NBA_PISTOL_RIP: Template = {
  id: 'nba-pistol-rip',
  name: '21 Rip (contre Pistol)',
  tags: ['nba', 'pistol', 'back-screen', 'cut', 'set'],
  description:
    "Contre direct du Pistol (21 Series) quand le défenseur anticipe le main-à-main : O1 plonge " +
    "derrière un rip back screen d'O5 au coude pour recevoir la passe lobée d'O2 au cercle.",
  defenseInitial: defaultDef(prSetup),
  steps: [
    { label: 'Setup 21 Rip', off: prSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'O1 → O2, O5 pose le rip back screen au coude',
      off: prPass,
      ballCarrier: 'O2',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O2', from: prSetup.O1, to: prSetup.O2 } as Annotation,
        { type: 'cut', fromId: 'O1', toId: null, from: prSetup.O1, to: prPass.O1 } as Annotation,
        { type: 'screen', fromId: 'O5', toId: null, from: prPass.O5, to: { x: prPass.O5.x, y: prPass.O5.y - 18 } } as Annotation,
      ],
    },
    {
      label: 'O1 coupe fort vers le cercle sur le rip screen',
      off: prCut,
      ballCarrier: 'O2',
      annotations: [
        { type: 'cut', fromId: 'O1', toId: null, from: prPass.O1, to: prCut.O1 } as Annotation,
      ],
    },
    {
      label: 'Passe lobée O2 → O1 pour layup, O5 pop',
      off: prLob,
      ballCarrier: 'O1',
      annotations: [
        { type: 'cut', fromId: 'O1', toId: null, from: prCut.O1, to: prLob.O1 } as Annotation,
        { type: 'pass', fromId: 'O2', toId: 'O1', from: prCut.O2, to: prLob.O1 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: prCut.O5, to: prLob.O5 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 2. TWO-MAN GAME (NUGGETS — ELBOW DHO / RE-SCREEN)
// ============================================================
const ngSetup: AttackerPositions = {
  O1: { x: 115, y: 270 }, // aile faible (spacing)
  O2: { x: 475, y: 315 }, // arrière créateur côté fort
  O3: { x: 70, y: 120 },  // coin gauche
  O4: { x: 245, y: 115 }, // dunker spot gauche (prêt à couper)
  O5: { x: 375, y: 240 }, // pivot passeur au coude droit
};

const ngEntry: AttackerPositions = {
  ...ngSetup,
  O2: { x: 430, y: 265 }, // O2 passe à O5 au coude et vient au contact pour le DHO
};

const ngDho: AttackerPositions = {
  ...ngEntry,
  O2: { x: 330, y: 300 }, // O2 reçoit le main-à-main vers l'axe
  O5: { x: 385, y: 225 }, // O5 pivote en protection
};

const ngRoll: AttackerPositions = {
  ...ngDho,
  O2: { x: 265, y: 225 }, // O2 fixe dans la peinture
  O5: { x: 345, y: 145 }, // O5 short roll / plongeon (option floater ou passe dunker O4)
  O4: { x: 275, y: 105 }, // O4 glisse en réception sous le cercle
};

const NBA_NUGGETS_DHO: Template = {
  id: 'nba-nuggets-dho',
  name: 'Two-Man Game (Nuggets DHO)',
  tags: ['nba', 'dho', 'two-man', 'high-post', 'pnr'],
  description:
    "Jeu à deux signature de Denver côté fort : entrée au coude sur le pivot passeur O5, main-à-main " +
    "serré avec O2 vers l'axe et short roll d'O5 avec O4 au dunker spot opposé.",
  defenseInitial: defaultDef(ngSetup),
  steps: [
    { label: 'Setup Two-Man Game (coude droit)', off: ngSetup, ballCarrier: 'O2', annotations: [] },
    {
      label: 'Entrée O2 → O5 au coude puis appel DHO',
      off: ngEntry,
      ballCarrier: 'O5',
      annotations: [
        { type: 'pass', fromId: 'O2', toId: 'O5', from: ngSetup.O2, to: ngSetup.O5 } as Annotation,
        { type: 'cut', fromId: 'O2', toId: null, from: ngSetup.O2, to: ngEntry.O2 } as Annotation,
      ],
    },
    {
      label: 'Main-à-main O5 → O2 vers l’axe',
      off: ngDho,
      ballCarrier: 'O2',
      forcedScreener: 'O5',
      annotations: [
        { type: 'pass', fromId: 'O5', toId: 'O2', from: ngEntry.O5, to: ngDho.O2 } as Annotation,
        { type: 'cut', fromId: 'O2', toId: null, from: ngEntry.O2, to: ngDho.O2 } as Annotation,
      ],
    },
    {
      label: 'O2 fixe l’aide, O5 plonge, O4 au dunker spot',
      off: ngRoll,
      ballCarrier: 'O2',
      annotations: [
        { type: 'dribble', fromId: 'O2', toId: null, from: ngDho.O2, to: ngRoll.O2 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: ngDho.O5, to: ngRoll.O5 } as Annotation,
        { type: 'cut', fromId: 'O4', toId: null, from: ngDho.O4, to: ngRoll.O4 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 3. DOUBLE DHO 5-OUT (CHAÎNE DE MAIN-À-MAIN CELTICS)
// ============================================================
const d2Setup: AttackerPositions = {
  O1: { x: 240, y: 385 }, // meneur slot gauche
  O2: { x: 105, y: 270 }, // aile gauche (1er main-à-main)
  O3: { x: 485, y: 270 }, // aile droite (2e main-à-main)
  O4: { x: 70, y: 120 },  // coin gauche
  O5: { x: 355, y: 355 }, // pivot au sommet droit (hub 5-out)
};

const d2First: AttackerPositions = {
  ...d2Setup,
  O1: { x: 155, y: 315 }, // O1 dribble main-à-main vers O2
  O2: { x: 230, y: 345 }, // O2 reçoit le 1er DHO vers l'axe
};

const d2Pass: AttackerPositions = {
  ...d2First,
  O2: { x: 260, y: 365 }, // O2 renverse sur le pivot O5 au sommet
  O1: { x: 105, y: 265 }, // O1 remplace à l'aile gauche
};

const d2Second: AttackerPositions = {
  ...d2Pass,
  O3: { x: 365, y: 300 }, // O3 sprinte recevoir le 2e DHO de O5 vers le cœur
  O5: { x: 425, y: 335 }, // O5 pivote après le main-à-main
};

const d2Attack: AttackerPositions = {
  ...d2Second,
  O3: { x: 280, y: 220 }, // O3 attaque la raquette vide !
  O5: { x: 480, y: 295 }, // O5 pop à 3 points à l'aile droite
};

const NBA_DOUBLE_DHO: Template = {
  id: 'nba-double-dho',
  name: 'Double DHO (5-Out Celtics)',
  tags: ['nba', '5-out', 'dho', 'motion', 'porteur'],
  description:
    "Chaîne de deux main-à-main en 5-Out (style Boston) : DHO côté gauche O1 → O2, renversement sur " +
    "le pivot O5 en tête de raquette puis second DHO lancé pour O3 qui attaque une peinture vide.",
  defenseInitial: defaultDef(d2Setup),
  steps: [
    { label: 'Setup 5-Out Double DHO', off: d2Setup, ballCarrier: 'O1', annotations: [] },
    {
      label: '1er DHO côté gauche : O1 → O2',
      off: d2First,
      ballCarrier: 'O2',
      annotations: [
        { type: 'dribble', fromId: 'O1', toId: null, from: d2Setup.O1, to: d2First.O1 } as Annotation,
        { type: 'cut', fromId: 'O2', toId: null, from: d2Setup.O2, to: d2First.O2 } as Annotation,
        { type: 'pass', fromId: 'O1', toId: 'O2', from: d2First.O1, to: d2First.O2 } as Annotation,
      ],
    },
    {
      label: 'Renversement O2 → O5 au sommet',
      off: d2Pass,
      ballCarrier: 'O5',
      annotations: [
        { type: 'pass', fromId: 'O2', toId: 'O5', from: d2First.O2, to: d2Pass.O5 } as Annotation,
        { type: 'cut', fromId: 'O1', toId: null, from: d2First.O1, to: d2Pass.O1 } as Annotation,
      ],
    },
    {
      label: '2e DHO lancé : O5 → O3 vers l’axe',
      off: d2Second,
      ballCarrier: 'O3',
      annotations: [
        { type: 'cut', fromId: 'O3', toId: null, from: d2Pass.O3, to: d2Second.O3 } as Annotation,
        { type: 'pass', fromId: 'O5', toId: 'O3', from: d2Pass.O5, to: d2Second.O3 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: d2Pass.O5, to: d2Second.O5 } as Annotation,
      ],
    },
    {
      label: 'O3 attaque la raquette vide, O5 pop à 3pts',
      off: d2Attack,
      ballCarrier: 'O3',
      annotations: [
        { type: 'dribble', fromId: 'O3', toId: null, from: d2Second.O3, to: d2Attack.O3 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: d2Second.O5, to: d2Attack.O5 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 4. INVERTED PNR (ARRIÈRE POSE L'ÉCRAN POUR L'AILIER/POSTE 4)
// ============================================================
const invSetup: AttackerPositions = {
  O4: { x: 300, y: 390 }, // ailier-fort créateur avec ballon
  O1: { x: 465, y: 315 }, // meneur / tireur qui vient poser l'écran inversé !
  O2: { x: 115, y: 285 }, // aile gauche
  O3: { x: 70, y: 120 },  // coin gauche
  O5: { x: 525, y: 120 }, // coin droit (espace la raquette)
};

const invScreen: AttackerPositions = {
  ...invSetup,
  O1: { x: 350, y: 325 }, // le petit O1 pose l'écran sur le grand défenseur D4
};

const invDrive: AttackerPositions = {
  ...invScreen,
  O4: { x: 395, y: 270 }, // O4 attaque à droite (force un switch ou un drop profond)
  O1: { x: 265, y: 365 }, // O1 pop derrière l'arc (libre si D1 suit O4)
};

const invFinish: AttackerPositions = {
  ...invDrive,
  O4: { x: 345, y: 185 }, // O4 attaque le mismatch ou ressort à O1
};

const NBA_INVERTED_PNR: Template = {
  id: 'nba-inverted-pnr',
  name: 'Inverted PNR (écran inversé)',
  tags: ['nba', 'pnr', 'inverted', 'mismatch', 'shooter'],
  description:
    "Pick-and-roll inversé moderne : le meneur tireur O1 pose l'écran porteur pour le créateur grand " +
    "O4. Si la défense switch → mismatch d'O4 au cercle ; si elle drop → pop d'O1 grand ouvert à 3 points.",
  defenseInitial: defaultDef(invSetup),
  steps: [
    { label: 'Setup Inverted PNR (O4 porteur)', off: invSetup, ballCarrier: 'O4', annotations: [] },
    {
      label: 'O1 (meneur) vient poser l’écran porteur pour O4',
      off: invScreen,
      ballCarrier: 'O4',
      forcedScreener: 'O1',
      annotations: [
        { type: 'cut', fromId: 'O1', toId: null, from: invSetup.O1, to: invScreen.O1 } as Annotation,
        { type: 'screen', fromId: 'O1', toId: null, from: invScreen.O1, to: { x: invScreen.O1.x, y: invScreen.O1.y + 18 } } as Annotation,
      ],
    },
    {
      label: 'O4 attaque l’écran, O1 pop à 3pts',
      off: invDrive,
      ballCarrier: 'O4',
      annotations: [
        { type: 'dribble', fromId: 'O4', toId: null, from: invScreen.O4, to: invDrive.O4 } as Annotation,
        { type: 'cut', fromId: 'O1', toId: null, from: invScreen.O1, to: invDrive.O1 } as Annotation,
      ],
    },
    {
      label: 'O4 enfonce le mismatch vers le cercle',
      off: invFinish,
      ballCarrier: 'O4',
      annotations: [
        { type: 'dribble', fromId: 'O4', toId: null, from: invDrive.O4, to: invFinish.O4 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 5. SPURS MOTION WEAK (COUPE + FLARE CÔTÉ FAIBLE)
// ============================================================
const swSetup: AttackerPositions = {
  O1: { x: 275, y: 375 }, // meneur
  O2: { x: 475, y: 290 }, // aile droite (côté fort)
  O3: { x: 115, y: 290 }, // aile gauche (futur tireur sur flare)
  O4: { x: 225, y: 215 }, // coude gauche (poseur du flare côté faible)
  O5: { x: 385, y: 155 }, // poste bas droit
};

const swCut: AttackerPositions = {
  ...swSetup,
  O1: { x: 365, y: 225 }, // O1 passe à O2 puis coupe à travers la raquette
  O4: { x: 175, y: 295 }, // O4 glisse poser le flare screen côté faible pour O3
};

const swFlare: AttackerPositions = {
  ...swCut,
  O1: { x: 515, y: 135 }, // O1 termine sa coupe dans le coin fort
  O3: { x: 245, y: 370 }, // O3 ressort sur le flare screen vers l'axe gauche
  O4: { x: 235, y: 185 }, // O4 slip/plonge après son écran flare
};

const swSkip: AttackerPositions = {
  ...swFlare,
  O3: { x: 255, y: 375 }, // renversement O2 → O3 à 3pts (ou passe intérieure O5)
};

const NBA_SPURS_WEAK: Template = {
  id: 'nba-spurs-weak',
  name: 'Spurs Motion Weak',
  tags: ['nba', 'spurs', 'motion', 'flare', 'off-ball'],
  description:
    "Série « Weak » emblématique de San Antonio : passe à l'aile droite, coupe d'O1 vers le coin fort " +
    "pour fixer le côté ballon pendant qu'O4 pose un écran flare côté faible pour O3.",
  defenseInitial: defaultDef(swSetup),
  steps: [
    { label: 'Setup Spurs Motion Weak', off: swSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'O1 → O2 puis coupe, O4 pose le flare côté faible',
      off: swCut,
      ballCarrier: 'O2',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O2', from: swSetup.O1, to: swSetup.O2 } as Annotation,
        { type: 'cut', fromId: 'O1', toId: null, from: swSetup.O1, to: swCut.O1 } as Annotation,
        { type: 'cut', fromId: 'O4', toId: null, from: swSetup.O4, to: swCut.O4 } as Annotation,
        { type: 'screen', fromId: 'O4', toId: null, from: swCut.O4, to: { x: swCut.O4.x, y: swCut.O4.y + 18 } } as Annotation,
      ],
    },
    {
      label: 'O3 sort sur le flare vers l’axe, O4 slip',
      off: swFlare,
      ballCarrier: 'O2',
      annotations: [
        { type: 'cut', fromId: 'O1', toId: null, from: swCut.O1, to: swFlare.O1 } as Annotation,
        { type: 'cut', fromId: 'O3', toId: null, from: swCut.O3, to: swFlare.O3 } as Annotation,
        { type: 'cut', fromId: 'O4', toId: null, from: swCut.O4, to: swFlare.O4 } as Annotation,
      ],
    },
    {
      label: 'Skip pass O2 → O3 ouvert à 3 points',
      off: swSkip,
      ballCarrier: 'O3',
      annotations: [
        { type: 'pass', fromId: 'O2', toId: 'O3', from: swFlare.O2, to: swSkip.O3 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 6. HORNS OUT (DOUBLE ÉCRAN D'ÉVASION VERS LES AILES)
// ============================================================
const hoSetup: AttackerPositions = {
  O1: { x: 300, y: 395 },
  O2: { x: 80, y: 120 },  // coin gauche
  O3: { x: 520, y: 120 }, // coin droit
  O4: { x: 225, y: 240 }, // coude gauche
  O5: { x: 375, y: 240 }, // coude droit
};

const hoEntry: AttackerPositions = {
  ...hoSetup,
  O1: { x: 355, y: 365 }, // O1 passe au coude gauche O4
  O5: { x: 455, y: 215 }, // O5 glisse poser un pindown côté droit pour O3
};

const hoScreens: AttackerPositions = {
  ...hoEntry,
  O3: { x: 495, y: 295 }, // O3 jaillit à l'aile droite sur l'écran d'O5
  O1: { x: 280, y: 265 }, // O1 feinte une coupe autour d'O4
  O2: { x: 115, y: 270 }, // O2 lève à l'aile gauche
};

const hoPass: AttackerPositions = {
  ...hoScreens,
  O3: { x: 495, y: 300 }, // skip pass O4 → O3 pour tir 3pts ouvert
  O5: { x: 365, y: 130 }, // O5 roule vers le panier
};

const NBA_HORNS_OUT: Template = {
  id: 'nba-horns-out',
  name: 'Horns Out (sortie double aile)',
  tags: ['nba', 'horns', 'pindown', 'shooter', 'set'],
  description:
    "Variante « Horns Out » : entrée au coude sur O4 pendant qu'O5 descend poser un pindown sur le " +
    "côté opposé pour faire sortir le tireur O3 à 3 points à l'aile droite.",
  defenseInitial: defaultDef(hoSetup),
  steps: [
    { label: 'Setup Horns Out', off: hoSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'Entrée O1 → O4, O5 glisse poser le pindown pour O3',
      off: hoEntry,
      ballCarrier: 'O4',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O4', from: hoSetup.O1, to: hoSetup.O4 } as Annotation,
        { type: 'cut', fromId: 'O1', toId: null, from: hoSetup.O1, to: hoEntry.O1 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: hoSetup.O5, to: hoEntry.O5 } as Annotation,
        { type: 'screen', fromId: 'O5', toId: null, from: hoEntry.O5, to: { x: hoEntry.O5.x, y: hoEntry.O5.y + 18 } } as Annotation,
      ],
    },
    {
      label: 'O3 sort à 3pts à droite, O2 lève côté gauche',
      off: hoScreens,
      ballCarrier: 'O4',
      annotations: [
        { type: 'cut', fromId: 'O3', toId: null, from: hoEntry.O3, to: hoScreens.O3 } as Annotation,
        { type: 'cut', fromId: 'O1', toId: null, from: hoEntry.O1, to: hoScreens.O1 } as Annotation,
        { type: 'cut', fromId: 'O2', toId: null, from: hoEntry.O2, to: hoScreens.O2 } as Annotation,
      ],
    },
    {
      label: 'Skip pass O4 → O3 ouvert, O5 roule au panier',
      off: hoPass,
      ballCarrier: 'O3',
      annotations: [
        { type: 'pass', fromId: 'O4', toId: 'O3', from: hoScreens.O4, to: hoPass.O3 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: hoScreens.O5, to: hoPass.O5 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 7. GET ACTION (PASSE AU PIVOT + SPRINT PITCH-BACK DHO)
// ============================================================
const gtSetup: AttackerPositions = {
  O1: { x: 255, y: 390 }, // meneur slot gauche
  O2: { x: 525, y: 120 }, // coin droit
  O3: { x: 75, y: 120 },  // coin gauche
  O4: { x: 115, y: 285 }, // aile gauche
  O5: { x: 465, y: 300 }, // pivot à l'aile droite (hub Get)
};

const gtPass: AttackerPositions = {
  ...gtSetup,
  O1: { x: 385, y: 335 }, // O1 passe à O5 et sprinte directement récupérer le ballon
};

const gtGet: AttackerPositions = {
  ...gtPass,
  O1: { x: 430, y: 255 }, // O1 contourne O5 en pleine vitesse ("Get" hand-off)
  O5: { x: 475, y: 295 }, // O5 pivote en écran vivant
};

const gtAttack: AttackerPositions = {
  ...gtGet,
  O1: { x: 335, y: 200 }, // O1 attaque la peinture sur la lancée
  O5: { x: 375, y: 135 }, // O5 plonge au cercle derrière son écran
};

const NBA_GET_ACTION: Template = {
  id: 'nba-get-action',
  name: 'Get Action (passe + DHO)',
  tags: ['nba', 'dho', 'get', 'pnr', 'porteur'],
  description:
    "L'action « Get » ultra-simple et redoutable en NBA : O1 passe au pivot O5 à l'aile puis sprinte " +
    "immédiatement reprendre la balle en main-à-main pleine course pour attaquer le milieu de raquette.",
  defenseInitial: defaultDef(gtSetup),
  steps: [
    { label: 'Setup Get Action', off: gtSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'Passe O1 → O5 puis sprint vers le ballon',
      off: gtPass,
      ballCarrier: 'O5',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O5', from: gtSetup.O1, to: gtSetup.O5 } as Annotation,
        { type: 'cut', fromId: 'O1', toId: null, from: gtSetup.O1, to: gtPass.O1 } as Annotation,
      ],
    },
    {
      label: 'Main-à-main lancé O5 → O1 (Get)',
      off: gtGet,
      ballCarrier: 'O1',
      forcedScreener: 'O5',
      annotations: [
        { type: 'pass', fromId: 'O5', toId: 'O1', from: gtPass.O5, to: gtGet.O1 } as Annotation,
        { type: 'cut', fromId: 'O1', toId: null, from: gtPass.O1, to: gtGet.O1 } as Annotation,
      ],
    },
    {
      label: 'O1 attaque la peinture, O5 plonge au cercle',
      off: gtAttack,
      ballCarrier: 'O1',
      annotations: [
        { type: 'dribble', fromId: 'O1', toId: null, from: gtGet.O1, to: gtAttack.O1 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: gtGet.O5, to: gtAttack.O5 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 8. WIDE PIN-DOWN (SORTIE SHOOTER HAUTE — CURL / FADE)
// ============================================================
const wpSetup: AttackerPositions = {
  O1: { x: 245, y: 390 }, // meneur slot gauche
  O2: { x: 525, y: 120 }, // tireur au coin droit
  O3: { x: 75, y: 120 },  // coin gauche
  O4: { x: 130, y: 280 }, // aile gauche
  O5: { x: 425, y: 235 }, // pivot montant poser un wide pindown près de l'arc
};

const wpSet: AttackerPositions = {
  ...wpSetup,
  O5: { x: 465, y: 245 }, // écran large près de la ligne à 3pts (wide pindown)
  O2: { x: 505, y: 190 }, // O2 feinte bas puis sprinte vers l'écran
};

const wpCurl: AttackerPositions = {
  ...wpSet,
  O2: { x: 405, y: 285 }, // O2 enroule (curl) dans la fenêtre mi-distance / 3pts
  O5: { x: 515, y: 165 }, // O5 s'ouvre vers la baseline après son écran
};

const wpCatch: AttackerPositions = {
  ...wpCurl,
  O2: { x: 365, y: 265 }, // passe O1 → O2 en sortie de wide pindown
};

const NBA_WIDE_PINDOWN: Template = {
  id: 'nba-wide-pindown',
  name: 'Wide Pin-down (shooter curl)',
  tags: ['nba', 'pindown', 'shooter', 'off-ball', 'cut'],
  description:
    "Pin-down large posé près de l'arc à 3 points (action phare de Klay Thompson / Redick) : donne " +
    "au tireur O2 trois lectures simultanées (curl vers l'axe, pop 3 points ou rejet baseline).",
  defenseInitial: defaultDef(wpSetup),
  steps: [
    { label: 'Setup Wide Pin-down', off: wpSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'O5 pose le wide pindown, O2 attaque l’écran',
      off: wpSet,
      ballCarrier: 'O1',
      annotations: [
        { type: 'cut', fromId: 'O5', toId: null, from: wpSetup.O5, to: wpSet.O5 } as Annotation,
        { type: 'screen', fromId: 'O5', toId: null, from: wpSet.O5, to: { x: wpSet.O5.x, y: wpSet.O5.y + 18 } } as Annotation,
        { type: 'cut', fromId: 'O2', toId: null, from: wpSetup.O2, to: wpSet.O2 } as Annotation,
      ],
    },
    {
      label: 'O2 curl vers l’axe, O5 ouvre vers le coin',
      off: wpCurl,
      ballCarrier: 'O1',
      annotations: [
        { type: 'cut', fromId: 'O2', toId: null, from: wpSet.O2, to: wpCurl.O2 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: wpSet.O5, to: wpCurl.O5 } as Annotation,
      ],
    },
    {
      label: 'Passe O1 → O2 en rythme pour tir / drive',
      off: wpCatch,
      ballCarrier: 'O2',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O2', from: wpCurl.O1, to: wpCatch.O2 } as Annotation,
        { type: 'cut', fromId: 'O2', toId: null, from: wpCurl.O2, to: wpCatch.O2 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 9. CHIN PNR (ENTRÉE CHIN → BALL SCREEN + DRIFT COIN)
// ============================================================
const cpSetup: AttackerPositions = {
  O1: { x: 225, y: 390 }, // meneur slot gauche
  O2: { x: 380, y: 390 }, // arrière slot droit
  O3: { x: 495, y: 270 }, // aile droite
  O4: { x: 85, y: 125 },  // coin gauche
  O5: { x: 300, y: 245 }, // pivot au nail
};

const cpChin: AttackerPositions = {
  ...cpSetup,
  O1: { x: 255, y: 275 }, // O1 passe à O3 et coupe sur le chin screen d'O5
};

const cpBallScreen: AttackerPositions = {
  ...cpChin,
  O1: { x: 185, y: 125 }, // O1 dégage vers le bas gauche
  O5: { x: 425, y: 280 }, // O5 file poser le ball screen sur O3 à l'aile droite !
  O2: { x: 235, y: 385 }, // O2 glisse en équilibre en tête gauche
};

const cpDrive: AttackerPositions = {
  ...cpBallScreen,
  O3: { x: 345, y: 295 }, // O3 attaque l'axe sur l'écran d'O5
};

const cpRoll: AttackerPositions = {
  ...cpDrive,
  O3: { x: 280, y: 220 }, // O3 attaque la raquette
  O5: { x: 345, y: 140 }, // O5 plonge au cercle
};

const NBA_CHIN_PNR: Template = {
  id: 'nba-chin-pnr',
  name: 'Chin PNR (transition NBA)',
  tags: ['nba', 'princeton', 'pnr', 'porteur', 'set'],
  description:
    "Hybride Princeton-NBA : après la passe aile et la coupe Chin d'O1 qui occupe les aides, " +
    "le pivot O5 enchaîne aussitôt sur un pick-and-roll latéral vers l'axe pour O3.",
  defenseInitial: defaultDef(cpSetup),
  steps: [
    { label: 'Setup Chin PNR', off: cpSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'O1 → O3 puis coupe sur le chin screen d’O5',
      off: cpChin,
      ballCarrier: 'O3',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O3', from: cpSetup.O1, to: cpSetup.O3 } as Annotation,
        { type: 'cut', fromId: 'O1', toId: null, from: cpSetup.O1, to: cpChin.O1 } as Annotation,
        { type: 'screen', fromId: 'O5', toId: null, from: cpChin.O5, to: { x: cpChin.O5.x - 16, y: cpChin.O5.y } } as Annotation,
      ],
    },
    {
      label: 'O5 enchaîne en ball screen sur O3',
      off: cpBallScreen,
      ballCarrier: 'O3',
      forcedScreener: 'O5',
      annotations: [
        { type: 'cut', fromId: 'O1', toId: null, from: cpChin.O1, to: cpBallScreen.O1 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: cpChin.O5, to: cpBallScreen.O5 } as Annotation,
        { type: 'screen', fromId: 'O5', toId: null, from: cpBallScreen.O5, to: { x: cpBallScreen.O5.x, y: cpBallScreen.O5.y + 18 } } as Annotation,
        { type: 'cut', fromId: 'O2', toId: null, from: cpChin.O2, to: cpBallScreen.O2 } as Annotation,
      ],
    },
    {
      label: 'O3 attaque l’axe sur l’écran d’O5',
      off: cpDrive,
      ballCarrier: 'O3',
      annotations: [
        { type: 'dribble', fromId: 'O3', toId: null, from: cpBallScreen.O3, to: cpDrive.O3 } as Annotation,
      ],
    },
    {
      label: 'O3 pénètre, O5 plonge au panier',
      off: cpRoll,
      ballCarrier: 'O3',
      annotations: [
        { type: 'dribble', fromId: 'O3', toId: null, from: cpDrive.O3, to: cpRoll.O3 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: cpDrive.O5, to: cpRoll.O5 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 10. 77 / SPREAD PNR (COIN FORT VIDE — EMPTY SIDE)
// ============================================================
const spSetup: AttackerPositions = {
  O1: { x: 425, y: 375 }, // porteur côté droit (tout le coin droit est VIDE !)
  O2: { x: 225, y: 380 }, // tireur slot gauche
  O3: { x: 105, y: 265 }, // tireur aile gauche
  O4: { x: 65, y: 115 },  // tireur coin gauche (3 extérieurs côté faible)
  O5: { x: 375, y: 235 }, // pivot montant poser le spread PnR côté vide
};

const spScreen: AttackerPositions = {
  ...spSetup,
  O5: { x: 445, y: 310 }, // O5 pose côté droit (côté vide — aucun défenseur d'aide bas !)
};

const spDrive: AttackerPositions = {
  ...spScreen,
  O1: { x: 470, y: 245 }, // O1 tourne le coin côté vide avec un boulevard vers le cercle
};

const spRoll: AttackerPositions = {
  ...spDrive,
  O1: { x: 395, y: 165 }, // O1 attaque le panier (2c2 pur ou aide longue depuis la gauche)
  O5: { x: 350, y: 150 }, // O5 plonge au lob
};

const NBA_SPREAD_PNR: Template = {
  id: 'nba-spread-pnr',
  name: '77 Spread PNR (côté vide)',
  tags: ['nba', 'pnr', 'empty-side', 'spacing', 'porteur'],
  description:
    "Pick-and-roll côté vide (signature des Mavericks / Suns) : les 3 tireurs sont écartés à gauche " +
    "pour vider totalement le coin fort, créant un 2 contre 2 pur sans aucune aide basse proche.",
  defenseInitial: defaultDef(spSetup),
  steps: [
    { label: 'Setup 77 Spread (coin droit vide)', off: spSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'O5 pose le ball screen côté vide',
      off: spScreen,
      ballCarrier: 'O1',
      forcedScreener: 'O5',
      annotations: [
        { type: 'cut', fromId: 'O5', toId: null, from: spSetup.O5, to: spScreen.O5 } as Annotation,
        { type: 'screen', fromId: 'O5', toId: null, from: spScreen.O5, to: { x: spScreen.O5.x, y: spScreen.O5.y + 18 } } as Annotation,
      ],
    },
    {
      label: 'O1 contourne l’écran côté vide',
      off: spDrive,
      ballCarrier: 'O1',
      annotations: [
        { type: 'dribble', fromId: 'O1', toId: null, from: spScreen.O1, to: spDrive.O1 } as Annotation,
      ],
    },
    {
      label: '2c2 pur vers le cercle : drive O1 + lob O5',
      off: spRoll,
      ballCarrier: 'O1',
      annotations: [
        { type: 'dribble', fromId: 'O1', toId: null, from: spDrive.O1, to: spRoll.O1 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: spDrive.O5, to: spRoll.O5 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// EXPORT
// ============================================================

export const NBA_SET_TEMPLATES: Template[] = [
  NBA_PISTOL_RIP,
  NBA_NUGGETS_DHO,
  NBA_DOUBLE_DHO,
  NBA_INVERTED_PNR,
  NBA_SPURS_WEAK,
  NBA_HORNS_OUT,
  NBA_GET_ACTION,
  NBA_WIDE_PINDOWN,
  NBA_CHIN_PNR,
  NBA_SPREAD_PNR,
];
