// Systèmes de mouvement et de continuité (Motion & Continuity Offense) :
// Princeton Chin, Princeton Point, Flex, 5-Out Pass & Cut, Triangle, Delay.
//
// Convention d'écriture : « l'étape N décrit ce qui mène à N » (étape 0 = Setup),
// convertie au chargement par `loadTemplate` / `toDepartureLabels`.

import type { AttackerPositions, Annotation } from '../types';
import type { Template } from './templates';
import { defaultDef } from './templateHelpers';

// ============================================================
// 1. PRINCETON CHIN (BACK SCREEN + FLARE / BALL SCREEN)
// ============================================================
const chinSetup: AttackerPositions = {
  O1: { x: 225, y: 390 }, // meneur slot gauche (formation 2-guard front)
  O2: { x: 375, y: 390 }, // arrière slot droit
  O3: { x: 495, y: 270 }, // ailier droit
  O4: { x: 85, y: 145 },  // poste 4 coin gauche
  O5: { x: 300, y: 245 }, // pivot au nail / ligne des LF
};

const chinEntry: AttackerPositions = {
  ...chinSetup,
  O1: { x: 245, y: 345 }, // O1 s'engage vers l'écran dans le dos d'O5
  O5: { x: 275, y: 255 }, // O5 oriente son back screen (chin screen)
};

const chinCut: AttackerPositions = {
  ...chinEntry,
  O1: { x: 285, y: 185 }, // O1 plonge sur le back screen vers le cercle
  O2: { x: 345, y: 360 }, // O2 reste en soutien / option flare
};

const chinFlare: AttackerPositions = {
  ...chinCut,
  O1: { x: 165, y: 120 }, // O1 ressort vers le côté faible si couvert
  O5: { x: 325, y: 310 }, // O5 enchaîne aussitôt en écran flare pour O2
  O2: { x: 255, y: 370 }, // O2 utilise l'écran flare vers la gauche
};

const chinPass: AttackerPositions = {
  ...chinFlare,
  O2: { x: 195, y: 350 }, // O3 renverse à O2 ouvert à 3pts (ou O5 pop)
};

const PRINCETON_CHIN: Template = {
  id: 'princeton-chin',
  name: 'Princeton Chin',
  tags: ['motion', 'continuity', 'princeton', 'off-ball', 'back-screen'],
  description:
    "Série phare de la Princeton Offense (front à 2 arrières) : passe sur O3 à l'aile, écran dans le " +
    "dos (chin screen) d'O5 pour O1 au cercle, suivi d'un écran flare d'O5 pour O2 au périmètre.",
  defenseInitial: defaultDef(chinSetup),
  steps: [
    { label: 'Setup Princeton (2-guard front)', off: chinSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'O1 → O3 à l’aile, O5 place le chin screen',
      off: chinEntry,
      ballCarrier: 'O3',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O3', from: chinSetup.O1, to: chinSetup.O3 } as Annotation,
        { type: 'cut', fromId: 'O1', toId: null, from: chinSetup.O1, to: chinEntry.O1 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: chinSetup.O5, to: chinEntry.O5 } as Annotation,
        { type: 'screen', fromId: 'O5', toId: null, from: chinEntry.O5, to: { x: chinEntry.O5.x - 14, y: chinEntry.O5.y + 12 } } as Annotation,
      ],
    },
    {
      label: 'Coupe backdoor d’O1 sur le back screen',
      off: chinCut,
      ballCarrier: 'O3',
      annotations: [
        { type: 'cut', fromId: 'O1', toId: null, from: chinEntry.O1, to: chinCut.O1 } as Annotation,
      ],
    },
    {
      label: 'O5 enchaîne en flare screen pour O2',
      off: chinFlare,
      ballCarrier: 'O3',
      annotations: [
        { type: 'cut', fromId: 'O1', toId: null, from: chinCut.O1, to: chinFlare.O1 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: chinCut.O5, to: chinFlare.O5 } as Annotation,
        { type: 'screen', fromId: 'O5', toId: null, from: chinFlare.O5, to: { x: chinFlare.O5.x - 16, y: chinFlare.O5.y } } as Annotation,
        { type: 'cut', fromId: 'O2', toId: null, from: chinCut.O2, to: chinFlare.O2 } as Annotation,
      ],
    },
    {
      label: 'Renversement O3 → O2 ouvert à 3pts',
      off: chinPass,
      ballCarrier: 'O2',
      annotations: [
        { type: 'pass', fromId: 'O3', toId: 'O2', from: chinFlare.O3, to: chinPass.O2 } as Annotation,
        { type: 'cut', fromId: 'O2', toId: null, from: chinFlare.O2, to: chinPass.O2 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 2. PRINCETON POINT (ENTRÉE POSTE HAUT + BACKDOOR)
// ============================================================
const ppSetup: AttackerPositions = {
  O1: { x: 225, y: 390 }, // meneur slot gauche
  O2: { x: 375, y: 390 }, // arrière slot droit
  O3: { x: 500, y: 270 }, // ailier droit
  O4: { x: 100, y: 270 }, // ailier gauche
  O5: { x: 365, y: 235 }, // pivot au coude droit (point)
};

const ppEntry: AttackerPositions = {
  ...ppSetup,
  O1: { x: 280, y: 355 }, // O1 passe à O5 au coude et amorce vers O3
};

const ppCut: AttackerPositions = {
  ...ppEntry,
  O3: { x: 365, y: 120 }, // O3 lit le sur-marquage et coupe backdoor au cercle !
  O1: { x: 420, y: 300 }, // O1 prend le relais côté droit
  O2: { x: 255, y: 385 }, // O2 glisse en équilibre côté faible
};

const ppPass: AttackerPositions = {
  ...ppCut,
  O3: { x: 325, y: 105 }, // O5 glisse la passe lobée / rebond à O3 au cercle
};

const PRINCETON_POINT: Template = {
  id: 'princeton-point',
  name: 'Princeton Point (backdoor)',
  tags: ['motion', 'princeton', 'high-post', 'backdoor', 'cut'],
  description:
    "Série Point de la Princeton Offense : entrée au coude sur O5 (pivot passeur). Si la défense " +
    "conteste l'aile, O3 coupe immédiatement backdoor dans le dos pour une passe à rebond vers le cercle.",
  defenseInitial: defaultDef(ppSetup),
  steps: [
    { label: 'Setup Princeton Point', off: ppSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'Entrée au coude O1 → O5',
      off: ppEntry,
      ballCarrier: 'O5',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O5', from: ppSetup.O1, to: ppSetup.O5 } as Annotation,
        { type: 'cut', fromId: 'O1', toId: null, from: ppSetup.O1, to: ppEntry.O1 } as Annotation,
      ],
    },
    {
      label: 'O3 coupe backdoor, O1 remplace à l’aile',
      off: ppCut,
      ballCarrier: 'O5',
      annotations: [
        { type: 'cut', fromId: 'O3', toId: null, from: ppEntry.O3, to: ppCut.O3 } as Annotation,
        { type: 'cut', fromId: 'O1', toId: null, from: ppEntry.O1, to: ppCut.O1 } as Annotation,
        { type: 'cut', fromId: 'O2', toId: null, from: ppEntry.O2, to: ppCut.O2 } as Annotation,
      ],
    },
    {
      label: 'Passe intérieure O5 → O3 pour layup',
      off: ppPass,
      ballCarrier: 'O3',
      annotations: [
        { type: 'pass', fromId: 'O5', toId: 'O3', from: ppCut.O5, to: ppPass.O3 } as Annotation,
        { type: 'cut', fromId: 'O3', toId: null, from: ppCut.O3, to: ppPass.O3 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 3. FLEX OFFENSE (CONTINUITÉ FLEX SCREEN + SCREEN-THE-SCREENER)
// ============================================================
const flxSetup: AttackerPositions = {
  O1: { x: 225, y: 385 }, // slot gauche
  O2: { x: 380, y: 385 }, // slot droit
  O3: { x: 95, y: 120 },  // coin gauche (futur coupeur flex)
  O4: { x: 505, y: 120 }, // coin droit (poseur du flex screen)
  O5: { x: 225, y: 215 }, // coude gauche (poseur du down screen)
};

const flxEntry: AttackerPositions = {
  ...flxSetup,
  O4: { x: 365, y: 135 }, // O4 rentre poser le flex screen (cross screen) baseline
};

const flxCut1: AttackerPositions = {
  ...flxEntry,
  O3: { x: 255, y: 115 }, // O3 amorce sa coupe flex le long de la ligne de fond
  O5: { x: 350, y: 195 }, // O5 s'approche pour le screen-the-screener
};

const flxSts: AttackerPositions = {
  ...flxCut1,
  O3: { x: 405, y: 110 }, // O3 arrive au bloc droit (option layup / poste bas)
  O4: { x: 420, y: 290 }, // O4 remonte en utilisant le down screen d'O5 (StS)
  O5: { x: 365, y: 215 }, // O5 tient le down screen puis plonge
};

const flxPass: AttackerPositions = {
  ...flxSts,
  O4: { x: 430, y: 315 }, // O2 renverse à O4 qui sort du StS (relance de continuité)
  O5: { x: 310, y: 140 }, // O5 scelle dans la raquette
};

const FLEX_OFFENSE: Template = {
  id: 'flex-offense',
  name: 'Flex offense (continuité)',
  tags: ['motion', 'continuity', 'flex', 'sts', 'off-ball'],
  description:
    "Continuité Flex classique : passe O1 → O2, cross screen (flex screen) d'O4 pour la coupe " +
    "baseline d'O3 vers le panier, immédiatement suivi d'un down screen d'O5 pour O4 (screen-the-screener).",
  defenseInitial: defaultDef(flxSetup),
  steps: [
    { label: 'Setup Flex (2 slots, 2 coins, 1 coude)', off: flxSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'O1 → O2, O4 pose le flex screen baseline',
      off: flxEntry,
      ballCarrier: 'O2',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O2', from: flxSetup.O1, to: flxSetup.O2 } as Annotation,
        { type: 'cut', fromId: 'O4', toId: null, from: flxSetup.O4, to: flxEntry.O4 } as Annotation,
        { type: 'screen', fromId: 'O4', toId: null, from: flxEntry.O4, to: { x: flxEntry.O4.x - 18, y: flxEntry.O4.y } } as Annotation,
      ],
    },
    {
      label: 'O3 coupe sur le flex screen, O5 prépare le StS',
      off: flxCut1,
      ballCarrier: 'O2',
      annotations: [
        { type: 'cut', fromId: 'O3', toId: null, from: flxEntry.O3, to: flxCut1.O3 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: flxEntry.O5, to: flxCut1.O5 } as Annotation,
        { type: 'screen', fromId: 'O5', toId: null, from: flxCut1.O5, to: { x: flxCut1.O5.x, y: flxCut1.O5.y + 18 } } as Annotation,
      ],
    },
    {
      label: 'O3 termine sa coupe, O4 remonte (screen-the-screener)',
      off: flxSts,
      ballCarrier: 'O2',
      annotations: [
        { type: 'cut', fromId: 'O3', toId: null, from: flxCut1.O3, to: flxSts.O3 } as Annotation,
        { type: 'cut', fromId: 'O4', toId: null, from: flxCut1.O4, to: flxSts.O4 } as Annotation,
      ],
    },
    {
      label: 'Passe O2 → O4 en sortie d’écran (continuité)',
      off: flxPass,
      ballCarrier: 'O4',
      annotations: [
        { type: 'pass', fromId: 'O2', toId: 'O4', from: flxSts.O2, to: flxPass.O4 } as Annotation,
        { type: 'cut', fromId: 'O4', toId: null, from: flxSts.O4, to: flxPass.O4 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: flxSts.O5, to: flxPass.O5 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 4. 5-OUT PASS & CUT (MOTION MODERNE + FILL FROM BEHIND)
// ============================================================
const foSetup: AttackerPositions = {
  O1: { x: 300, y: 390 }, // axe
  O2: { x: 485, y: 290 }, // aile droite
  O3: { x: 115, y: 290 }, // aile gauche
  O4: { x: 535, y: 115 }, // coin droit
  O5: { x: 65, y: 115 },  // coin gauche
};

const foPass: AttackerPositions = {
  ...foSetup,
  O1: { x: 345, y: 265 }, // O1 passe à l'aile droite et coupe fort au cercle
};

const foFill: AttackerPositions = {
  ...foPass,
  O1: { x: 275, y: 135 }, // O1 arrive au panier (lecture passe directe)
  O3: { x: 270, y: 385 }, // O3 remonte combler le poste axial (fill)
  O5: { x: 115, y: 265 }, // O5 lève à l'aile gauche
};

const foOut: AttackerPositions = {
  ...foFill,
  O1: { x: 80, y: 120 },  // O1 ressort occuper le coin faible vidé
  O2: { x: 445, y: 275 }, // O2 renverse vers O3 en tête de raquette
};

const FIVE_OUT_MOTION: Template = {
  id: 'five-out-motion',
  name: '5-Out Pass & Cut (motion)',
  tags: ['motion', 'continuity', '5-out', 'cut'],
  description:
    "Principes fondamentaux du 5-Out moderne : passe à l'aile, coupe directe au cercle dans le dos du " +
    "défenseur, et rotation en cascade (fill-from-behind) côté faible pour préserver l'espacement.",
  defenseInitial: defaultDef(foSetup),
  autoReplacementEnabled: true,
  autoReplacementDepth: 2,
  steps: [
    { label: 'Setup 5-Out (5 spots extérieurs)', off: foSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'O1 → O2 puis coupe panier (give-and-go)',
      off: foPass,
      ballCarrier: 'O2',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O2', from: foSetup.O1, to: foSetup.O2 } as Annotation,
        { type: 'cut', fromId: 'O1', toId: null, from: foSetup.O1, to: foPass.O1 } as Annotation,
      ],
    },
    {
      label: 'O1 coupe au cercle, O3 et O5 comblent (fill)',
      off: foFill,
      ballCarrier: 'O2',
      annotations: [
        { type: 'cut', fromId: 'O1', toId: null, from: foPass.O1, to: foFill.O1 } as Annotation,
        { type: 'cut', fromId: 'O3', toId: null, from: foPass.O3, to: foFill.O3 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: foPass.O5, to: foFill.O5 } as Annotation,
      ],
    },
    {
      label: 'O1 ressort au coin faible, renversement O2 → O3',
      off: foOut,
      ballCarrier: 'O3',
      annotations: [
        { type: 'cut', fromId: 'O1', toId: null, from: foFill.O1, to: foOut.O1 } as Annotation,
        { type: 'pass', fromId: 'O2', toId: 'O3', from: foFill.O2, to: foOut.O3 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 5. TRIANGLE OFFENSE (TRIPLE POST — ENTRÉE AILE + PINCH POST)
// ============================================================
const triSetup: AttackerPositions = {
  O1: { x: 335, y: 375 }, // meneur en tête
  O2: { x: 485, y: 280 }, // aile droite (sommet du triangle)
  O3: { x: 115, y: 290 }, // aile gauche (côté faible)
  O4: { x: 225, y: 225 }, // coude gauche (pinch post)
  O5: { x: 395, y: 155 }, // poste bas droit (ancre du triangle)
};

const triForm: AttackerPositions = {
  ...triSetup,
  O1: { x: 445, y: 235 }, // O1 passe à l'aile puis coupe côté fort vers le coin
};

const triCorner: AttackerPositions = {
  ...triForm,
  O1: { x: 535, y: 115 }, // O1 s'installe dans le coin fort (O2-O1-O5 = triangle)
  O5: { x: 380, y: 145 }, // O5 scelle son défenseur au poste bas
};

const triPinch: AttackerPositions = {
  ...triCorner,
  O4: { x: 245, y: 235 }, // O2 renverse au pinch post O4 si le poste bas est fermé
  O2: { x: 345, y: 290 }, // O2 coupe autour d'O4 (split pinch post)
};

const triFinish: AttackerPositions = {
  ...triPinch,
  O2: { x: 255, y: 145 }, // O2 plonge vers le cercle sur la passe d'O4
  O3: { x: 115, y: 205 }, // O3 descend vers le coin faible (spacing)
};

const TRIANGLE_OFFENSE: Template = {
  id: 'triangle-offense',
  name: 'Triangle (Triple Post)',
  tags: ['motion', 'triangle', 'post', 'high-post', 'set'],
  description:
    "Attaque en Triangle de Tex Winter / Phil Jackson : passe à l'aile droite et coupe d'O1 au coin " +
    "fort pour former le triangle (O2-O1-O5), puis renversement au pinch post O4 avec coupe d'O2 au cercle.",
  defenseInitial: defaultDef(triSetup),
  steps: [
    { label: 'Setup entrée Triangle', off: triSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'O1 → O2 et coupe côté fort vers le coin',
      off: triForm,
      ballCarrier: 'O2',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O2', from: triSetup.O1, to: triSetup.O2 } as Annotation,
        { type: 'cut', fromId: 'O1', toId: null, from: triSetup.O1, to: triForm.O1 } as Annotation,
      ],
    },
    {
      label: 'Triangle formé côté fort (O2-O1-O5)',
      off: triCorner,
      ballCarrier: 'O2',
      annotations: [
        { type: 'cut', fromId: 'O1', toId: null, from: triForm.O1, to: triCorner.O1 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: triForm.O5, to: triCorner.O5 } as Annotation,
      ],
    },
    {
      label: 'Option Pinch Post : O2 → O4 puis coupe',
      off: triPinch,
      ballCarrier: 'O4',
      annotations: [
        { type: 'pass', fromId: 'O2', toId: 'O4', from: triCorner.O2, to: triPinch.O4 } as Annotation,
        { type: 'cut', fromId: 'O2', toId: null, from: triCorner.O2, to: triPinch.O2 } as Annotation,
      ],
    },
    {
      label: 'O2 plonge au cercle, passe O4 → O2',
      off: triFinish,
      ballCarrier: 'O2',
      annotations: [
        { type: 'cut', fromId: 'O2', toId: null, from: triPinch.O2, to: triFinish.O2 } as Annotation,
        { type: 'pass', fromId: 'O4', toId: 'O2', from: triPinch.O4, to: triFinish.O2 } as Annotation,
        { type: 'cut', fromId: 'O3', toId: null, from: triPinch.O3, to: triFinish.O3 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 6. DELAY / 5-OUT HIGH POST SPLIT (NBA MODERN)
// ============================================================
const delSetup: AttackerPositions = {
  O1: { x: 225, y: 390 }, // meneur slot gauche
  O2: { x: 485, y: 270 }, // arrière aile droite
  O3: { x: 85, y: 120 },  // coin gauche
  O4: { x: 525, y: 120 }, // coin droit
  O5: { x: 320, y: 345 }, // pivot au sommet de l'arc (Delay hub)
};

const delEntry: AttackerPositions = {
  ...delSetup,
  O1: { x: 135, y: 290 }, // O1 passe au pivot et s'écarte à l'aile gauche
};

const delAction: AttackerPositions = {
  ...delEntry,
  O2: { x: 385, y: 355 }, // O2 sprinte vers O5 pour un main-à-main Delay
  O5: { x: 335, y: 335 }, // O5 pivote vers O2
};

const delDho: AttackerPositions = {
  ...delAction,
  O2: { x: 255, y: 340 }, // O2 prend le DHO pleine vitesse vers l'axe
  O5: { x: 345, y: 265 }, // O5 protège puis amorce son roll
  O4: { x: 495, y: 255 }, // O4 lève du coin vers l'aile droite (shake)
};

const delDrive: AttackerPositions = {
  ...delDho,
  O2: { x: 225, y: 225 }, // O2 attaque la raquette
  O5: { x: 325, y: 145 }, // O5 plonge au cercle
};

const DELAY_ACTION: Template = {
  id: 'delay-action',
  name: 'Delay (5-Out pivot axe)',
  tags: ['motion', '5-out', 'delay', 'dho', 'high-post'],
  description:
    "Série Delay en 5-Out (référence NBA moderne) : le pivot O5 reçoit en tête de raquette pour ouvrir " +
    "complètement la peinture, puis enchaîne un main-à-main (DHO) lancé avec O2 et un roll axial.",
  defenseInitial: defaultDef(delSetup),
  steps: [
    { label: 'Setup Delay (5-Out pivot au sommet)', off: delSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'Entrée Delay O1 → O5, O1 espace à gauche',
      off: delEntry,
      ballCarrier: 'O5',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O5', from: delSetup.O1, to: delSetup.O5 } as Annotation,
        { type: 'cut', fromId: 'O1', toId: null, from: delSetup.O1, to: delEntry.O1 } as Annotation,
      ],
    },
    {
      label: 'O2 sprinte prendre le main-à-main d’O5',
      off: delAction,
      ballCarrier: 'O5',
      annotations: [
        { type: 'cut', fromId: 'O2', toId: null, from: delEntry.O2, to: delAction.O2 } as Annotation,
      ],
    },
    {
      label: 'Delay DHO O5 → O2, O4 lève en shake',
      off: delDho,
      ballCarrier: 'O2',
      annotations: [
        { type: 'pass', fromId: 'O5', toId: 'O2', from: delAction.O5, to: delDho.O2 } as Annotation,
        { type: 'cut', fromId: 'O2', toId: null, from: delAction.O2, to: delDho.O2 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: delAction.O5, to: delDho.O5 } as Annotation,
        { type: 'cut', fromId: 'O4', toId: null, from: delAction.O4, to: delDho.O4 } as Annotation,
      ],
    },
    {
      label: 'O2 pénètre dans la peinture vide, O5 plonge',
      off: delDrive,
      ballCarrier: 'O2',
      annotations: [
        { type: 'dribble', fromId: 'O2', toId: null, from: delDho.O2, to: delDrive.O2 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: delDho.O5, to: delDrive.O5 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 7. 4-OUT 1-IN MOTION (PASS & SCREEN AWAY)
// ============================================================
const m4Setup: AttackerPositions = {
  O1: { x: 245, y: 390 }, // meneur slot gauche
  O2: { x: 475, y: 290 }, // aile droite
  O3: { x: 115, y: 290 }, // aile gauche
  O4: { x: 415, y: 375 }, // slot droit (ou périmètre)
  O5: { x: 235, y: 145 }, // intérieur unique au poste bas gauche
};

const m4Pass: AttackerPositions = {
  ...m4Setup,
  O1: { x: 175, y: 325 }, // O1 passe à O4 puis va poser un écran côté faible (screen away)
  O5: { x: 370, y: 145 }, // O5 traverse sceller côté ballon
};

const m4ScreenAway: AttackerPositions = {
  ...m4Pass,
  O3: { x: 240, y: 385 }, // O3 ressort en tête sur l'écran côté faible d'O1
  O1: { x: 105, y: 255 }, // O1 ouvre à l'aile gauche après son écran
};

const m4Swing: AttackerPositions = {
  ...m4ScreenAway,
  O3: { x: 250, y: 390 }, // O4 renverse à O3 (ou entre sur O5 au poste bas)
};

const FOUR_OUT_MOTION: Template = {
  id: 'four-out-motion',
  name: '4-Out 1-In (Pass & Screen Away)',
  tags: ['motion', 'continuity', '4-out', 'off-ball', 'post'],
  description:
    "Fondamental du jeu collectif en 4-Out 1-In : après la passe, le passeur pose systématiquement " +
    "un écran côté opposé (screen away) pendant que l'intérieur O5 traverse sceller côté ballon.",
  defenseInitial: defaultDef(m4Setup),
  steps: [
    { label: 'Setup 4-Out 1-In', off: m4Setup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'O1 → O4, screen away côté faible, O5 traverse',
      off: m4Pass,
      ballCarrier: 'O4',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O4', from: m4Setup.O1, to: m4Setup.O4 } as Annotation,
        { type: 'cut', fromId: 'O1', toId: null, from: m4Setup.O1, to: m4Pass.O1 } as Annotation,
        { type: 'screen', fromId: 'O1', toId: null, from: m4Pass.O1, to: { x: m4Pass.O1.x, y: m4Pass.O1.y + 18 } } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: m4Setup.O5, to: m4Pass.O5 } as Annotation,
      ],
    },
    {
      label: 'O3 remonte sur le screen away, O1 ouvre à gauche',
      off: m4ScreenAway,
      ballCarrier: 'O4',
      annotations: [
        { type: 'cut', fromId: 'O3', toId: null, from: m4Pass.O3, to: m4ScreenAway.O3 } as Annotation,
        { type: 'cut', fromId: 'O1', toId: null, from: m4Pass.O1, to: m4ScreenAway.O1 } as Annotation,
      ],
    },
    {
      label: 'Renversement O4 → O3 (relance de continuité)',
      off: m4Swing,
      ballCarrier: 'O3',
      annotations: [
        { type: 'pass', fromId: 'O4', toId: 'O3', from: m4ScreenAway.O4, to: m4Swing.O3 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 8. SHUFFLE OFFENSE (COUPE DIAGONALE HISTORIQUE)
// ============================================================
const shfSetup: AttackerPositions = {
  O1: { x: 255, y: 390 }, // meneur (futur coupeur shuffle)
  O2: { x: 480, y: 295 }, // aile droite (passeur sur la coupe)
  O3: { x: 105, y: 280 }, // aile gauche (remplacement haut)
  O4: { x: 375, y: 225 }, // poste haut droit (poseur du shuffle screen)
  O5: { x: 220, y: 155 }, // poste bas gauche
};

const shfPass: AttackerPositions = {
  ...shfSetup,
  O1: { x: 335, y: 295 }, // O1 passe à l'aile puis amorce la coupe diagonale sur O4
  O4: { x: 355, y: 240 }, // O4 oriente le shuffle screen dos au cercle
};

const shfCut: AttackerPositions = {
  ...shfPass,
  O1: { x: 370, y: 135 }, // O1 coupe en diagonale au cercle sur le shuffle screen d'O4 !
  O3: { x: 255, y: 385 }, // O3 remonte combler le poste de meneur
};

const shfFeed: AttackerPositions = {
  ...shfCut,
  O1: { x: 345, y: 115 }, // passe intérieure O2 → O1 pour layup (ou ressortie O3)
  O4: { x: 235, y: 265 }, // O4 ressort côté opposé en continuité
};

const SHUFFLE_OFFENSE: Template = {
  id: 'shuffle-offense',
  name: 'Shuffle offense (coupe diagonale)',
  tags: ['motion', 'continuity', 'shuffle', 'cut', 'off-ball'],
  description:
    "Continuité historique (Shuffle Offense) : passe à l'aile droite, coupe diagonale tranchante " +
    "d'O1 vers le cercle en utilisant le back screen d'O4 au coude, avec remplacement d'O3 en tête.",
  defenseInitial: defaultDef(shfSetup),
  steps: [
    { label: 'Setup Shuffle Offense', off: shfSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'O1 → O2, O4 place le shuffle screen au coude',
      off: shfPass,
      ballCarrier: 'O2',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O2', from: shfSetup.O1, to: shfSetup.O2 } as Annotation,
        { type: 'cut', fromId: 'O1', toId: null, from: shfSetup.O1, to: shfPass.O1 } as Annotation,
        { type: 'screen', fromId: 'O4', toId: null, from: shfPass.O4, to: { x: shfPass.O4.x, y: shfPass.O4.y - 18 } } as Annotation,
      ],
    },
    {
      label: 'Coupe diagonale d’O1 vers le cercle, O3 comble',
      off: shfCut,
      ballCarrier: 'O2',
      annotations: [
        { type: 'cut', fromId: 'O1', toId: null, from: shfPass.O1, to: shfCut.O1 } as Annotation,
        { type: 'cut', fromId: 'O3', toId: null, from: shfPass.O3, to: shfCut.O3 } as Annotation,
      ],
    },
    {
      label: 'Passe intérieure O2 → O1 au cercle',
      off: shfFeed,
      ballCarrier: 'O1',
      annotations: [
        { type: 'cut', fromId: 'O1', toId: null, from: shfCut.O1, to: shfFeed.O1 } as Annotation,
        { type: 'pass', fromId: 'O2', toId: 'O1', from: shfCut.O2, to: shfFeed.O1 } as Annotation,
        { type: 'cut', fromId: 'O4', toId: null, from: shfCut.O4, to: shfFeed.O4 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// EXPORT
// ============================================================

export const MOTION_TEMPLATES: Template[] = [
  PRINCETON_CHIN,
  PRINCETON_POINT,
  FLEX_OFFENSE,
  FIVE_OUT_MOTION,
  TRIANGLE_OFFENSE,
  DELAY_ACTION,
  FOUR_OUT_MOTION,
  SHUFFLE_OFFENSE,
];
