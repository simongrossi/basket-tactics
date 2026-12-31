// Systèmes officiels Euroleague & FIBA (Obradović, Messina, Laso, Itoudis,
// Jasikevičius, Ataman) : variantes Horns, Zipper PnR, STS, Wedge, Spain Flare,
// America Stagger, Flat PnR, Exit screen.
//
// Convention d'écriture : « l'étape N décrit ce qui mène à N » (étape 0 = Setup),
// convertie au chargement par `loadTemplate` / `toDepartureLabels`.

import type { AttackerPositions, Annotation } from '../types';
import type { Template } from './templates';
import { defaultDef } from './templateHelpers';

// ============================================================
// 1. HORNS RIP (BACK SCREEN + SCREEN-THE-SCREENER)
// ============================================================
const hrSetup: AttackerPositions = {
  O1: { x: 300, y: 400 },
  O2: { x: 75, y: 120 },  // coin gauche
  O3: { x: 525, y: 120 }, // coin droit
  O4: { x: 220, y: 245 }, // coude gauche
  O5: { x: 380, y: 245 }, // coude droit
};

const hrEntry: AttackerPositions = {
  ...hrSetup,
  O1: { x: 315, y: 335 }, // O1 amorce sa coupe vers le rip screen
  O4: { x: 230, y: 265 }, // appel au coude gauche
  O5: { x: 335, y: 255 }, // O5 s'approche pour le rip back screen sur O1
};

const hrRip: AttackerPositions = {
  ...hrEntry,
  O1: { x: 350, y: 205 }, // O1 plonge sur le rip back screen d'O5
  O3: { x: 465, y: 255 }, // O3 monte préparer le down screen (STS)
};

const hrSts: AttackerPositions = {
  ...hrRip,
  O1: { x: 315, y: 115 }, // O1 finit sa coupe au cercle (option 1)
  O5: { x: 445, y: 340 }, // O5 ressort à 3pts sur le screen-the-screener d'O3
};

const hrPass: AttackerPositions = {
  ...hrSts,
  O5: { x: 455, y: 350 }, // O4 renverse à O5 ouvert à 3pts (option 2)
};

const EURO_HORNS_RIP: Template = {
  id: 'euro-horns-rip',
  name: 'Horns Rip (STS Euroleague)',
  tags: ['euroleague', 'horns', 'sts', 'back-screen', 'set'],
  description:
    "Grand classique Euroleague depuis Horns : entrée au coude sur O4, rip back screen d'O5 pour " +
    "envoyer O1 au cercle, immédiatement suivi d'un écran d'O3 pour O5 (screen-the-screener) vers les 3 points.",
  defenseInitial: defaultDef(hrSetup),
  steps: [
    { label: 'Setup Horns', off: hrSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'Entrée O1 → O4, O5 place le rip screen',
      off: hrEntry,
      ballCarrier: 'O4',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O4', from: hrSetup.O1, to: hrEntry.O4 } as Annotation,
        { type: 'cut', fromId: 'O4', toId: null, from: hrSetup.O4, to: hrEntry.O4 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: hrSetup.O5, to: hrEntry.O5 } as Annotation,
        { type: 'screen', fromId: 'O5', toId: null, from: hrEntry.O5, to: { x: hrEntry.O5.x, y: hrEntry.O5.y + 18 } } as Annotation,
      ],
    },
    {
      label: 'O1 coupe sur le rip, O3 prépare le STS',
      off: hrRip,
      ballCarrier: 'O4',
      annotations: [
        { type: 'cut', fromId: 'O1', toId: null, from: hrEntry.O1, to: hrRip.O1 } as Annotation,
        { type: 'cut', fromId: 'O3', toId: null, from: hrEntry.O3, to: hrRip.O3 } as Annotation,
        { type: 'screen', fromId: 'O3', toId: null, from: hrRip.O3, to: { x: hrRip.O3.x + 16, y: hrRip.O3.y } } as Annotation,
      ],
    },
    {
      label: 'O1 attaque le cercle, O5 pop à 3pts sur le STS',
      off: hrSts,
      ballCarrier: 'O4',
      annotations: [
        { type: 'cut', fromId: 'O1', toId: null, from: hrRip.O1, to: hrSts.O1 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: hrRip.O5, to: hrSts.O5 } as Annotation,
      ],
    },
    {
      label: 'Passe O4 → O5 ouvert derrière l’arc',
      off: hrPass,
      ballCarrier: 'O5',
      annotations: [
        { type: 'pass', fromId: 'O4', toId: 'O5', from: hrSts.O4, to: hrPass.O5 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 2. HORNS SPAIN (ENTRÉE HORNS → STACK PNR)
// ============================================================
const hsSetup: AttackerPositions = {
  O1: { x: 300, y: 405 },
  O2: { x: 80, y: 120 },  // coin gauche (va poser le back screen Spain)
  O3: { x: 525, y: 120 }, // coin droit
  O4: { x: 225, y: 245 }, // coude gauche (va écarter aile gauche)
  O5: { x: 375, y: 245 }, // coude droit (poseur du PnR)
};

const hsScreen: AttackerPositions = {
  ...hsSetup,
  O5: { x: 345, y: 315 }, // O5 monte poser le PnR
  O4: { x: 115, y: 270 }, // O4 dégage l'aile gauche (spacing)
  O2: { x: 225, y: 195 }, // O2 monte préparer le back screen Spain
};

const hsStack: AttackerPositions = {
  ...hsScreen,
  O1: { x: 390, y: 315 }, // O1 utilise le ball screen d'O5
  O2: { x: 295, y: 235 }, // O2 glisse poser le back screen sur le défenseur du roller
};

const hsRoll: AttackerPositions = {
  ...hsStack,
  O1: { x: 375, y: 230 }, // O1 fixe l'aide en pénétration
  O5: { x: 295, y: 125 }, // O5 plonge libre grâce au back screen d'O2
  O2: { x: 230, y: 345 }, // O2 pop à 3 points plein axe
};

const EURO_HORNS_SPAIN: Template = {
  id: 'euro-horns-spain',
  name: 'Horns Spain (Stack PNR)',
  tags: ['euroleague', 'horns', 'spain', 'pnr', 'porteur'],
  description:
    "Combinaison favorite en Euroleague : depuis Horns, O4 libère l'aile gauche, O5 pose un pick-and-roll " +
    "central pendant qu'O2 remonte du coin poser le back screen (Spain) sur le défenseur du roller avant de pop.",
  defenseInitial: defaultDef(hsSetup),
  steps: [
    { label: 'Setup Horns Spain', off: hsSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'O5 pose le PnR, O4 espace, O2 monte côté faible',
      off: hsScreen,
      ballCarrier: 'O1',
      forcedScreener: 'O5',
      annotations: [
        { type: 'cut', fromId: 'O5', toId: null, from: hsSetup.O5, to: hsScreen.O5 } as Annotation,
        { type: 'screen', fromId: 'O5', toId: null, from: hsScreen.O5, to: { x: hsScreen.O5.x, y: hsScreen.O5.y + 18 } } as Annotation,
        { type: 'cut', fromId: 'O4', toId: null, from: hsSetup.O4, to: hsScreen.O4 } as Annotation,
        { type: 'cut', fromId: 'O2', toId: null, from: hsSetup.O2, to: hsScreen.O2 } as Annotation,
      ],
    },
    {
      label: 'O1 attaque l’écran, O2 pose le back screen Spain',
      off: hsStack,
      ballCarrier: 'O1',
      annotations: [
        { type: 'dribble', fromId: 'O1', toId: null, from: hsScreen.O1, to: hsStack.O1 } as Annotation,
        { type: 'cut', fromId: 'O2', toId: null, from: hsScreen.O2, to: hsStack.O2 } as Annotation,
        { type: 'screen', fromId: 'O2', toId: null, from: hsStack.O2, to: { x: hsStack.O2.x, y: hsStack.O2.y - 18 } } as Annotation,
      ],
    },
    {
      label: 'O5 roll au panier, O2 pop à 3pts',
      off: hsRoll,
      ballCarrier: 'O1',
      annotations: [
        { type: 'dribble', fromId: 'O1', toId: null, from: hsStack.O1, to: hsRoll.O1 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: hsStack.O5, to: hsRoll.O5 } as Annotation,
        { type: 'cut', fromId: 'O2', toId: null, from: hsStack.O2, to: hsRoll.O2 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 3. HORNS ELBOW SPLIT (COUDE + ÉCRAN CROISÉ ARRIÈRES)
// ============================================================
const heSetup: AttackerPositions = {
  O1: { x: 300, y: 395 },
  O2: { x: 80, y: 130 },  // coin gauche (remonte pour split)
  O3: { x: 520, y: 130 }, // coin droit
  O4: { x: 225, y: 245 }, // coude gauche (passeur pivot)
  O5: { x: 375, y: 245 }, // coude droit
};

const heEntry: AttackerPositions = {
  ...heSetup,
  O2: { x: 120, y: 295 }, // O2 lève à l'aile gauche pour préparer l'action split
  O5: { x: 385, y: 150 }, // O5 plonge sceller au poste bas opposé
};

const heSplit: AttackerPositions = {
  ...heEntry,
  O1: { x: 215, y: 335 }, // O1 pose un écran split pour O2 au-dessus du coude
  O2: { x: 280, y: 375 }, // O2 ressort vers le sommet de l'arc
};

const hePop: AttackerPositions = {
  ...heSplit,
  O2: { x: 345, y: 360 }, // O2 reçoit de O4 pour le tir 3pts
  O1: { x: 135, y: 205 }, // O1 glisse vers le côté faible après son écran
};

const EURO_HORNS_SPLIT: Template = {
  id: 'euro-horns-split',
  name: 'Horns Elbow Split',
  tags: ['euroleague', 'horns', 'split', 'high-post', 'shooter'],
  description:
    "Entrée au coude gauche sur O4 depuis Horns : O5 plonge fixer la raquette côté opposé tandis " +
    "qu'O1 et O2 exécutent un split screen au-dessus du coude pour libérer un tir à 3 points en rythme.",
  defenseInitial: defaultDef(heSetup),
  steps: [
    { label: 'Setup Horns', off: heSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'O1 → O4 au coude, O2 lève à l’aile, O5 plonge',
      off: heEntry,
      ballCarrier: 'O4',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O4', from: heSetup.O1, to: heSetup.O4 } as Annotation,
        { type: 'cut', fromId: 'O2', toId: null, from: heSetup.O2, to: heEntry.O2 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: heSetup.O5, to: heEntry.O5 } as Annotation,
      ],
    },
    {
      label: 'Split screen d’O1 pour libérer O2 au sommet',
      off: heSplit,
      ballCarrier: 'O4',
      annotations: [
        { type: 'cut', fromId: 'O1', toId: null, from: heEntry.O1, to: heSplit.O1 } as Annotation,
        { type: 'screen', fromId: 'O1', toId: null, from: heSplit.O1, to: { x: heSplit.O1.x, y: heSplit.O1.y + 18 } } as Annotation,
        { type: 'cut', fromId: 'O2', toId: null, from: heEntry.O2, to: heSplit.O2 } as Annotation,
      ],
    },
    {
      label: 'Passe O4 → O2 pour tir 3pts en sortie de split',
      off: hePop,
      ballCarrier: 'O2',
      annotations: [
        { type: 'pass', fromId: 'O4', toId: 'O2', from: heSplit.O4, to: hePop.O2 } as Annotation,
        { type: 'cut', fromId: 'O2', toId: null, from: heSplit.O2, to: hePop.O2 } as Annotation,
        { type: 'cut', fromId: 'O1', toId: null, from: heSplit.O1, to: hePop.O1 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 4. ZIPPER PNR (ENTRÉE ZIPPER PUIS BALL SCREEN)
// ============================================================
const zpSetup: AttackerPositions = {
  O1: { x: 425, y: 380 }, // meneur slot droit
  O2: { x: 225, y: 120 }, // arrière au bloc bas gauche (futur coupeur zipper)
  O3: { x: 530, y: 125 }, // coin droit
  O4: { x: 235, y: 230 }, // coude gauche (poseur du zipper screen)
  O5: { x: 365, y: 235 }, // coude droit (futur poseur du ball screen)
};

const zpCut: AttackerPositions = {
  ...zpSetup,
  O2: { x: 215, y: 295 }, // O2 remonte la ligne médiane sur l'écran zipper d'O4
};

const zpCatch: AttackerPositions = {
  ...zpCut,
  O2: { x: 255, y: 365 }, // O2 reçoit la passe d'O1 en tête gauche
  O4: { x: 95, y: 265 },  // O4 s'écarte à l'aile gauche (spacing)
  O5: { x: 315, y: 325 }, // O5 monte poser le PnR dans la foulée
};

const zpDrive: AttackerPositions = {
  ...zpCatch,
  O2: { x: 360, y: 280 }, // O2 attaque à droite sur l'écran d'O5
  O1: { x: 495, y: 290 }, // O1 espace à l'aile droite
};

const zpRoll: AttackerPositions = {
  ...zpDrive,
  O2: { x: 325, y: 215 }, // O2 pénètre vers la raquette
  O5: { x: 270, y: 145 }, // O5 plonge au cercle
};

const EURO_ZIPPER_PNR: Template = {
  id: 'euro-zipper-pnr',
  name: 'Zipper PNR (Euroleague)',
  tags: ['euroleague', 'zipper', 'pnr', 'porteur', 'set'],
  description:
    "Entrée FIBA incontournable : O2 remonte le long de la raquette sur le zipper screen d'O4 pour " +
    "recevoir en rythme, puis enchaîne aussitôt sur un pick-and-roll axial posé par O5.",
  defenseInitial: defaultDef(zpSetup),
  steps: [
    { label: 'Setup Zipper', off: zpSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'O2 remonte sur le zipper screen d’O4',
      off: zpCut,
      ballCarrier: 'O1',
      annotations: [
        { type: 'screen', fromId: 'O4', toId: null, from: zpSetup.O4, to: { x: zpSetup.O4.x, y: zpSetup.O4.y + 18 } } as Annotation,
        { type: 'cut', fromId: 'O2', toId: null, from: zpSetup.O2, to: zpCut.O2 } as Annotation,
      ],
    },
    {
      label: 'Passe O1 → O2, O5 monte poser le PnR',
      off: zpCatch,
      ballCarrier: 'O2',
      forcedScreener: 'O5',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O2', from: zpCut.O1, to: zpCatch.O2 } as Annotation,
        { type: 'cut', fromId: 'O2', toId: null, from: zpCut.O2, to: zpCatch.O2 } as Annotation,
        { type: 'cut', fromId: 'O4', toId: null, from: zpCut.O4, to: zpCatch.O4 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: zpCut.O5, to: zpCatch.O5 } as Annotation,
        { type: 'screen', fromId: 'O5', toId: null, from: zpCatch.O5, to: { x: zpCatch.O5.x, y: zpCatch.O5.y + 18 } } as Annotation,
      ],
    },
    {
      label: 'O2 utilise l’écran d’O5 vers l’axe',
      off: zpDrive,
      ballCarrier: 'O2',
      annotations: [
        { type: 'dribble', fromId: 'O2', toId: null, from: zpCatch.O2, to: zpDrive.O2 } as Annotation,
        { type: 'cut', fromId: 'O1', toId: null, from: zpCatch.O1, to: zpDrive.O1 } as Annotation,
      ],
    },
    {
      label: 'O2 pénètre, O5 plonge vers le cercle',
      off: zpRoll,
      ballCarrier: 'O2',
      annotations: [
        { type: 'dribble', fromId: 'O2', toId: null, from: zpDrive.O2, to: zpRoll.O2 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: zpDrive.O5, to: zpRoll.O5 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 5. SCREEN THE SCREENER (STS CLASSIQUE FIBA — POST + 3PTS)
// ============================================================
const stsSetup: AttackerPositions = {
  O1: { x: 300, y: 395 },
  O2: { x: 485, y: 285 }, // aile droite (futur passeur poste bas / sortie STS)
  O3: { x: 115, y: 285 }, // aile gauche (futur poseur du down screen)
  O4: { x: 225, y: 150 }, // bloc bas gauche (poseur du cross screen puis tireur)
  O5: { x: 375, y: 145 }, // bloc bas droit (coupeur vers le poste bas)
};

const stsCross: AttackerPositions = {
  ...stsSetup,
  O4: { x: 315, y: 145 }, // O4 pose le cross screen pour O5
  O3: { x: 195, y: 255 }, // O3 glisse préparer le down screen pour O4
};

const stsCut: AttackerPositions = {
  ...stsCross,
  O5: { x: 220, y: 120 }, // O5 traverse au bloc bas gauche (option poste bas)
  O4: { x: 240, y: 215 }, // O4 amorce sa remontée vers le down screen d'O3
};

const stsPop: AttackerPositions = {
  ...stsCut,
  O4: { x: 210, y: 345 }, // O4 ressort grand ouvert à 3pts grâce au down screen d'O3
  O3: { x: 105, y: 145 }, // O3 plonge vers le coin gauche
};

const stsCatch: AttackerPositions = {
  ...stsPop,
  O4: { x: 215, y: 350 }, // O2 renverse sur O4 à 3pts
};

const EURO_STS_CLASSIC: Template = {
  id: 'euro-sts-classic',
  name: 'Screen the Screener (STS)',
  tags: ['euroleague', 'sts', 'post', 'off-ball', 'shooter'],
  description:
    "Enchaînement FIBA fondamental (Screen-the-Screener) : O4 pose un cross screen dans la raquette " +
    "pour O5, puis utilise immédiatement un down screen d'O3 pour ressortir grand ouvert à 3 points.",
  defenseInitial: defaultDef(stsSetup),
  steps: [
    { label: 'Setup STS (2 blocs bas)', off: stsSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'O1 → O2, O4 pose le cross screen pour O5',
      off: stsCross,
      ballCarrier: 'O2',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O2', from: stsSetup.O1, to: stsSetup.O2 } as Annotation,
        { type: 'cut', fromId: 'O4', toId: null, from: stsSetup.O4, to: stsCross.O4 } as Annotation,
        { type: 'screen', fromId: 'O4', toId: null, from: stsCross.O4, to: { x: stsCross.O4.x + 18, y: stsCross.O4.y } } as Annotation,
        { type: 'cut', fromId: 'O3', toId: null, from: stsSetup.O3, to: stsCross.O3 } as Annotation,
      ],
    },
    {
      label: 'O5 traverse au bloc bas, O3 pose le down screen',
      off: stsCut,
      ballCarrier: 'O2',
      annotations: [
        { type: 'cut', fromId: 'O5', toId: null, from: stsCross.O5, to: stsCut.O5 } as Annotation,
        { type: 'cut', fromId: 'O4', toId: null, from: stsCross.O4, to: stsCut.O4 } as Annotation,
        { type: 'screen', fromId: 'O3', toId: null, from: stsCut.O3, to: { x: stsCut.O3.x, y: stsCut.O3.y + 18 } } as Annotation,
      ],
    },
    {
      label: 'O4 ressort à 3pts sur le STS, O3 file au coin',
      off: stsPop,
      ballCarrier: 'O2',
      annotations: [
        { type: 'cut', fromId: 'O4', toId: null, from: stsCut.O4, to: stsPop.O4 } as Annotation,
        { type: 'cut', fromId: 'O3', toId: null, from: stsCut.O3, to: stsPop.O3 } as Annotation,
      ],
    },
    {
      label: 'Renversement O2 → O4 ouvert derrière l’arc',
      off: stsCatch,
      ballCarrier: 'O4',
      annotations: [
        { type: 'pass', fromId: 'O2', toId: 'O4', from: stsPop.O2, to: stsCatch.O4 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 6. THUMB DOWN / PIN-IN (ISOLATION POSTE BAS)
// ============================================================
const tdSetup: AttackerPositions = {
  O1: { x: 300, y: 395 },
  O2: { x: 485, y: 280 }, // aile droite (passeur poste bas)
  O3: { x: 115, y: 280 }, // aile gauche (descend poser le pin-in)
  O4: { x: 385, y: 215 }, // coude droit (va dégager côté faible)
  O5: { x: 225, y: 155 }, // poste bas gauche (va traverser côté fort)
};

const tdPin: AttackerPositions = {
  ...tdSetup,
  O3: { x: 285, y: 170 }, // O3 coupe poser le pin-in (cross screen) sur D5
  O4: { x: 255, y: 270 }, // O4 commence à dégager le côté droit
};

const tdSeal: AttackerPositions = {
  ...tdPin,
  O5: { x: 390, y: 140 }, // O5 s'installe profond au bloc bas droit
  O3: { x: 145, y: 130 }, // O3 glisse vers le coin faible après son écran
  O4: { x: 120, y: 295 }, // O4 termine son replacement à l'aile gauche
};

const tdFeed: AttackerPositions = {
  ...tdSeal,
  O5: { x: 380, y: 135 }, // entrée poste bas O2 → O5 isolé côté droit
};

const EURO_THUMB_DOWN: Template = {
  id: 'euro-thumb-down',
  name: 'Thumb Down (Pin-in poste bas)',
  tags: ['euroleague', 'post', 'off-ball', 'mismatch', 'set'],
  description:
    "Système d'isolation intérieure très utilisé en Euroleague : O3 descend bloquer le défenseur d'O5 " +
    "(pin-in) tandis qu'O4 vide le côté droit, permettant à O5 de sceller profond au bloc bas fort.",
  defenseInitial: defaultDef(tdSetup),
  steps: [
    { label: 'Setup Thumb Down', off: tdSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'O1 → O2, O3 descend en pin-in, O4 vide le côté',
      off: tdPin,
      ballCarrier: 'O2',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O2', from: tdSetup.O1, to: tdSetup.O2 } as Annotation,
        { type: 'cut', fromId: 'O3', toId: null, from: tdSetup.O3, to: tdPin.O3 } as Annotation,
        { type: 'screen', fromId: 'O3', toId: null, from: tdPin.O3, to: { x: tdPin.O3.x - 18, y: tdPin.O3.y } } as Annotation,
        { type: 'cut', fromId: 'O4', toId: null, from: tdSetup.O4, to: tdPin.O4 } as Annotation,
      ],
    },
    {
      label: 'O5 traverse et scelle au poste bas droit',
      off: tdSeal,
      ballCarrier: 'O2',
      annotations: [
        { type: 'cut', fromId: 'O5', toId: null, from: tdPin.O5, to: tdSeal.O5 } as Annotation,
        { type: 'cut', fromId: 'O3', toId: null, from: tdPin.O3, to: tdSeal.O3 } as Annotation,
      ],
    },
    {
      label: 'Entrée au poste O2 → O5 isolé côté fort',
      off: tdFeed,
      ballCarrier: 'O5',
      annotations: [
        { type: 'pass', fromId: 'O2', toId: 'O5', from: tdSeal.O2, to: tdFeed.O5 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 7. WEDGE ROLL (ÉCRAN DOS DU MENEUR → BALL SCREEN)
// ============================================================
const wgSetup: AttackerPositions = {
  O1: { x: 265, y: 390 }, // meneur
  O2: { x: 475, y: 295 }, // arrière aile droite
  O3: { x: 100, y: 265 }, // aile gauche
  O4: { x: 80, y: 120 },  // coin gauche
  O5: { x: 345, y: 185 }, // pivot au mi-poste droit
};

const wgWedge: AttackerPositions = {
  ...wgSetup,
  O1: { x: 325, y: 245 }, // O1 passe à O2 puis descend poser le wedge screen sur D5
};

const wgUp: AttackerPositions = {
  ...wgWedge,
  O5: { x: 410, y: 280 }, // O5 remonte libre sur le wedge screen poser un ball screen
  O1: { x: 465, y: 155 }, // O1 glisse vers le coin droit après son wedge screen
};

const wgDrive: AttackerPositions = {
  ...wgUp,
  O2: { x: 340, y: 295 }, // O2 attaque l'axe sur l'écran d'O5
  O1: { x: 530, y: 120 }, // O1 s'installe dans le coin droit (spacing)
};

const wgRoll: AttackerPositions = {
  ...wgDrive,
  O2: { x: 270, y: 215 }, // O2 pénètre
  O5: { x: 330, y: 135 }, // O5 plonge vers le cercle
};

const EURO_WEDGE_ROLL: Template = {
  id: 'euro-wedge-roll',
  name: 'Wedge Roll',
  tags: ['euroleague', 'wedge', 'pnr', 'back-screen', 'porteur'],
  description:
    "Action Wedge classique (NBA / Euroleague) : après sa passe à l'aile, le meneur O1 descend poser " +
    "un wedge screen sur le défenseur du pivot, libérant O5 pour un pick-and-roll immédiat avec O2.",
  defenseInitial: defaultDef(wgSetup),
  steps: [
    { label: 'Setup Wedge Roll', off: wgSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'O1 → O2 puis descend poser le wedge screen',
      off: wgWedge,
      ballCarrier: 'O2',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O2', from: wgSetup.O1, to: wgSetup.O2 } as Annotation,
        { type: 'cut', fromId: 'O1', toId: null, from: wgSetup.O1, to: wgWedge.O1 } as Annotation,
        { type: 'screen', fromId: 'O1', toId: null, from: wgWedge.O1, to: { x: wgWedge.O1.x, y: wgWedge.O1.y - 18 } } as Annotation,
      ],
    },
    {
      label: 'O5 sort du wedge poser le ball screen pour O2',
      off: wgUp,
      ballCarrier: 'O2',
      forcedScreener: 'O5',
      annotations: [
        { type: 'cut', fromId: 'O5', toId: null, from: wgWedge.O5, to: wgUp.O5 } as Annotation,
        { type: 'cut', fromId: 'O1', toId: null, from: wgWedge.O1, to: wgUp.O1 } as Annotation,
        { type: 'screen', fromId: 'O5', toId: null, from: wgUp.O5, to: { x: wgUp.O5.x, y: wgUp.O5.y + 18 } } as Annotation,
      ],
    },
    {
      label: 'O2 attaque l’axe sur l’écran d’O5',
      off: wgDrive,
      ballCarrier: 'O2',
      annotations: [
        { type: 'dribble', fromId: 'O2', toId: null, from: wgUp.O2, to: wgDrive.O2 } as Annotation,
      ],
    },
    {
      label: 'O2 fixe l’aide, O5 plonge au panier',
      off: wgRoll,
      ballCarrier: 'O2',
      annotations: [
        { type: 'dribble', fromId: 'O2', toId: null, from: wgDrive.O2, to: wgRoll.O2 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: wgDrive.O5, to: wgRoll.O5 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 8. SIDE PNR + SHAKE (LIFT CÔTÉ FAIBLE)
// ============================================================
const skSetup: AttackerPositions = {
  O1: { x: 475, y: 315 }, // porteur aile droite
  O2: { x: 540, y: 120 }, // coin fort droit
  O3: { x: 185, y: 355 }, // slot gauche
  O4: { x: 70, y: 125 },  // coin faible gauche (va faire le "shake" lift !)
  O5: { x: 385, y: 205 }, // pivot montant au side PnR
};

const skScreen: AttackerPositions = {
  ...skSetup,
  O5: { x: 420, y: 270 }, // O5 pose le side ball screen vers l'axe
};

const skDrive: AttackerPositions = {
  ...skScreen,
  O1: { x: 335, y: 270 }, // O1 attaque vers le milieu
  O3: { x: 110, y: 295 }, // O3 glisse vers l'aile gauche
  O4: { x: 105, y: 225 }, // O4 amorce son lift (shake) hors du coin
};

const skShake: AttackerPositions = {
  ...skDrive,
  O1: { x: 295, y: 215 }, // O1 fixe le tag défensif dans la raquette
  O5: { x: 330, y: 125 }, // O5 plonge au cercle (attire le tag de D4)
  O4: { x: 165, y: 345 }, // O4 remonte en "shake" plein axe dans la ligne de passe !
};

const skKick: AttackerPositions = {
  ...skShake,
  O4: { x: 175, y: 355 }, // passe O1 → O4 ouvert à 3 points
};

const EURO_SIDE_PNR_SHAKE: Template = {
  id: 'euro-side-pnr-shake',
  name: 'Side PNR + Shake (lift faible)',
  tags: ['euroleague', 'pnr', 'wing', 'spacing', 'shooter'],
  description:
    "Principe d'espacement Euroleague / NBA sur PnR latéral : quand O5 plonge et attire l'aide du coin " +
    "faible (tag), O4 remonte en « shake » vers le haut de l'arc pour offrir une passe directe à 3 points.",
  defenseInitial: defaultDef(skSetup),
  steps: [
    { label: 'Setup Side PNR + Shake', off: skSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'O5 monte poser l’écran porteur latéral',
      off: skScreen,
      ballCarrier: 'O1',
      forcedScreener: 'O5',
      annotations: [
        { type: 'cut', fromId: 'O5', toId: null, from: skSetup.O5, to: skScreen.O5 } as Annotation,
        { type: 'screen', fromId: 'O5', toId: null, from: skScreen.O5, to: { x: skScreen.O5.x, y: skScreen.O5.y + 18 } } as Annotation,
      ],
    },
    {
      label: 'O1 attaque l’axe, côté faible amorce la rotation',
      off: skDrive,
      ballCarrier: 'O1',
      annotations: [
        { type: 'dribble', fromId: 'O1', toId: null, from: skScreen.O1, to: skDrive.O1 } as Annotation,
        { type: 'cut', fromId: 'O3', toId: null, from: skScreen.O3, to: skDrive.O3 } as Annotation,
        { type: 'cut', fromId: 'O4', toId: null, from: skScreen.O4, to: skDrive.O4 } as Annotation,
      ],
    },
    {
      label: 'O5 roll (attire le tag), O4 lève en shake à 3pts',
      off: skShake,
      ballCarrier: 'O1',
      annotations: [
        { type: 'dribble', fromId: 'O1', toId: null, from: skDrive.O1, to: skShake.O1 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: skDrive.O5, to: skShake.O5 } as Annotation,
        { type: 'cut', fromId: 'O4', toId: null, from: skDrive.O4, to: skShake.O4 } as Annotation,
      ],
    },
    {
      label: 'Kick-out O1 → O4 en shake pour tir ouvert',
      off: skKick,
      ballCarrier: 'O4',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O4', from: skShake.O1, to: skKick.O4 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 9. AMERICA (DOUBLE STAGGER FIBA POUR SHOOTER)
// ============================================================
const amSetup: AttackerPositions = {
  O1: { x: 245, y: 390 }, // meneur slot gauche
  O2: { x: 105, y: 270 }, // tireur aile gauche (va traverser le double stagger)
  O3: { x: 525, y: 120 }, // coin droit
  O4: { x: 245, y: 215 }, // 1er écran du stagger (coude gauche)
  O5: { x: 365, y: 215 }, // 2e écran du stagger (coude droit)
};

const amStep1: AttackerPositions = {
  ...amSetup,
  O2: { x: 225, y: 155 }, // O2 plonge sous le 1er écran d'O4
  O1: { x: 325, y: 385 }, // O1 dribble vers la droite pour l'angle de passe
};

const amStep2: AttackerPositions = {
  ...amStep1,
  O2: { x: 380, y: 155 }, // O2 passe sous le 2e écran d'O5 (stagger bas)
  O4: { x: 125, y: 275 }, // O4 ressort à l'aile gauche (flare counter)
};

const amExit: AttackerPositions = {
  ...amStep2,
  O2: { x: 475, y: 275 }, // O2 jaillit à l'aile droite à 3 points
  O5: { x: 345, y: 140 }, // O5 roule vers le cercle après son écran
};

const amCatch: AttackerPositions = {
  ...amExit,
  O2: { x: 485, y: 280 }, // O1 sert O2 en rythme à 3pts
};

const EURO_AMERICA_STAGGER: Template = {
  id: 'euro-america-stagger',
  name: 'America (Double stagger FIBA)',
  tags: ['euroleague', 'america', 'stagger', 'shooter', 'off-ball'],
  description:
    "Système FIBA « America » pour tireur d'élite : O2 contourne le double écran en échelon d'O4 " +
    "et O5 sous les coudes pour ressortir plein rythme à 3 points sur l'aile droite.",
  defenseInitial: defaultDef(amSetup),
  steps: [
    { label: 'Setup America (double stagger)', off: amSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'O1 décale à droite, O2 attaque le 1er écran d’O4',
      off: amStep1,
      ballCarrier: 'O1',
      annotations: [
        { type: 'dribble', fromId: 'O1', toId: null, from: amSetup.O1, to: amStep1.O1 } as Annotation,
        { type: 'cut', fromId: 'O2', toId: null, from: amSetup.O2, to: amStep1.O2 } as Annotation,
        { type: 'screen', fromId: 'O4', toId: null, from: amStep1.O4, to: { x: amStep1.O4.x, y: amStep1.O4.y + 18 } } as Annotation,
      ],
    },
    {
      label: 'O2 enchaîne sur le 2e écran d’O5',
      off: amStep2,
      ballCarrier: 'O1',
      annotations: [
        { type: 'cut', fromId: 'O2', toId: null, from: amStep1.O2, to: amStep2.O2 } as Annotation,
        { type: 'cut', fromId: 'O4', toId: null, from: amStep1.O4, to: amStep2.O4 } as Annotation,
        { type: 'screen', fromId: 'O5', toId: null, from: amStep2.O5, to: { x: amStep2.O5.x, y: amStep2.O5.y + 18 } } as Annotation,
      ],
    },
    {
      label: 'O2 jaillit à 3pts à droite, O5 plonge au cercle',
      off: amExit,
      ballCarrier: 'O1',
      annotations: [
        { type: 'cut', fromId: 'O2', toId: null, from: amStep2.O2, to: amExit.O2 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: amStep2.O5, to: amExit.O5 } as Annotation,
      ],
    },
    {
      label: 'Passe O1 → O2 pour tir 3 points en sortie',
      off: amCatch,
      ballCarrier: 'O2',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O2', from: amExit.O1, to: amCatch.O2 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 10. FLAT PNR (1-4 LOW — ISOLATION HAUTE SUR BALL SCREEN)
// ============================================================
const flSetup: AttackerPositions = {
  O1: { x: 300, y: 410 }, // porteur tout seul en haut (1-4 Low / Flat)
  O2: { x: 65, y: 120 },  // coin gauche
  O3: { x: 535, y: 120 }, // coin droit
  O4: { x: 215, y: 135 }, // bloc bas gauche
  O5: { x: 385, y: 135 }, // bloc bas droit (sprinte poser le Flat ball screen)
};

const flUp: AttackerPositions = {
  ...flSetup,
  O5: { x: 355, y: 295 }, // O5 remonte à pleine vitesse vers le haut
};

const flScreen: AttackerPositions = {
  ...flUp,
  O5: { x: 345, y: 345 }, // O5 pose un écran plat (flat) plein axe
  O4: { x: 145, y: 265 }, // O4 remonte équilibrer côté faible
};

const flDrive: AttackerPositions = {
  ...flScreen,
  O1: { x: 405, y: 315 }, // O1 attaque tout le demi-terrain ouvert à droite
};

const flRoll: AttackerPositions = {
  ...flDrive,
  O1: { x: 365, y: 215 }, // O1 attaque le panier sans aucune aide haute
  O5: { x: 295, y: 165 }, // O5 plonge au cercle
};

const EURO_FLAT_PNR: Template = {
  id: 'euro-flat-pnr',
  name: 'Flat PNR (1-4 Low)',
  tags: ['euroleague', 'pnr', 'flat', 'porteur', 'fin-de-match'],
  description:
    "Alignement 1-4 Low (« Flat ») très joué en fin de quart-temps : les 4 coéquipiers dégagent " +
    "complètement la partie haute, puis O5 sprinte poser un ball screen axial avec un espace maximal.",
  defenseInitial: defaultDef(flSetup),
  steps: [
    { label: 'Setup 1-4 Low (Flat)', off: flSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'O5 sprinte remonter du bloc bas',
      off: flUp,
      ballCarrier: 'O1',
      annotations: [
        { type: 'cut', fromId: 'O5', toId: null, from: flSetup.O5, to: flUp.O5 } as Annotation,
      ],
    },
    {
      label: 'O5 pose le flat screen plein axe, O4 équilibre',
      off: flScreen,
      ballCarrier: 'O1',
      forcedScreener: 'O5',
      annotations: [
        { type: 'cut', fromId: 'O5', toId: null, from: flUp.O5, to: flScreen.O5 } as Annotation,
        { type: 'screen', fromId: 'O5', toId: null, from: flScreen.O5, to: { x: flScreen.O5.x, y: flScreen.O5.y + 18 } } as Annotation,
        { type: 'cut', fromId: 'O4', toId: null, from: flUp.O4, to: flScreen.O4 } as Annotation,
      ],
    },
    {
      label: 'O1 attaque l’espace ouvert sur la droite',
      off: flDrive,
      ballCarrier: 'O1',
      annotations: [
        { type: 'dribble', fromId: 'O1', toId: null, from: flScreen.O1, to: flDrive.O1 } as Annotation,
      ],
    },
    {
      label: 'O1 pénètre au cœur, O5 plonge au cercle',
      off: flRoll,
      ballCarrier: 'O1',
      annotations: [
        { type: 'dribble', fromId: 'O1', toId: null, from: flDrive.O1, to: flRoll.O1 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: flDrive.O5, to: flRoll.O5 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 11. SPAIN FLARE (CONTRE DU SPAIN PNR SUR SWITCH)
// ============================================================
const sfSetup: AttackerPositions = {
  O1: { x: 300, y: 395 },
  O2: { x: 255, y: 215 }, // tireur prêt au back screen Spain
  O3: { x: 525, y: 120 }, // coin droit
  O4: { x: 105, y: 280 }, // aile gauche (va poser le contre-écran flare !)
  O5: { x: 345, y: 315 }, // pivot au ball screen
};

const sfDrive: AttackerPositions = {
  ...sfSetup,
  O1: { x: 385, y: 310 }, // O1 utilise le PnR d'O5
  O2: { x: 285, y: 235 }, // O2 pose le back screen Spain sur le défenseur d'O5
};

const sfFlareSet: AttackerPositions = {
  ...sfDrive,
  O5: { x: 305, y: 145 }, // O5 plonge (la défense switch le Spain !)
  O4: { x: 205, y: 315 }, // O4 rentre poser un flare screen pour O2 !
  O2: { x: 255, y: 325 }, // O2 amorce sa sortie vers l'écran flare d'O4
};

const sfPop: AttackerPositions = {
  ...sfFlareSet,
  O2: { x: 125, y: 335 }, // O2 sort du flare screen grand ouvert à 3pts gauche
};

const sfPass: AttackerPositions = {
  ...sfPop,
  O2: { x: 115, y: 325 }, // skip pass O1 → O2 pour 3pts ouvert
};

const EURO_SPAIN_FLARE: Template = {
  id: 'euro-spain-flare',
  name: 'Spain Flare (contre switch)',
  tags: ['euroleague', 'spain', 'flare', 'pnr', 'shooter'],
  description:
    "Contre tactique du Spain PnR face à une défense qui switch : après avoir posé le back screen " +
    "pour le roller O5, le tireur O2 profite d'un flare screen d'O4 pour jaillir ouvert à 3 points.",
  defenseInitial: defaultDef(sfSetup),
  steps: [
    { label: 'Setup Spain Flare', off: sfSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'O1 attaque le PnR d’O5, O2 pose le Spain screen',
      off: sfDrive,
      ballCarrier: 'O1',
      forcedScreener: 'O5',
      annotations: [
        { type: 'dribble', fromId: 'O1', toId: null, from: sfSetup.O1, to: sfDrive.O1 } as Annotation,
        { type: 'cut', fromId: 'O2', toId: null, from: sfSetup.O2, to: sfDrive.O2 } as Annotation,
        { type: 'screen', fromId: 'O2', toId: null, from: sfDrive.O2, to: { x: sfDrive.O2.x, y: sfDrive.O2.y - 18 } } as Annotation,
      ],
    },
    {
      label: 'O5 plonge, O4 rentre poser le flare pour O2',
      off: sfFlareSet,
      ballCarrier: 'O1',
      annotations: [
        { type: 'cut', fromId: 'O5', toId: null, from: sfDrive.O5, to: sfFlareSet.O5 } as Annotation,
        { type: 'cut', fromId: 'O4', toId: null, from: sfDrive.O4, to: sfFlareSet.O4 } as Annotation,
        { type: 'screen', fromId: 'O4', toId: null, from: sfFlareSet.O4, to: { x: sfFlareSet.O4.x, y: sfFlareSet.O4.y + 18 } } as Annotation,
        { type: 'cut', fromId: 'O2', toId: null, from: sfDrive.O2, to: sfFlareSet.O2 } as Annotation,
      ],
    },
    {
      label: 'O2 contourne le flare vers l’aile gauche',
      off: sfPop,
      ballCarrier: 'O1',
      annotations: [
        { type: 'cut', fromId: 'O2', toId: null, from: sfFlareSet.O2, to: sfPop.O2 } as Annotation,
      ],
    },
    {
      label: 'Skip pass O1 → O2 ouvert à 3 points',
      off: sfPass,
      ballCarrier: 'O2',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O2', from: sfPop.O1, to: sfPass.O2 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 12. EXIT SCREEN (DRIVE + ÉCRAN DE SORTIE BASELINE COIN)
// ============================================================
const exSetup: AttackerPositions = {
  O1: { x: 475, y: 295 }, // porteur à l'aile droite
  O2: { x: 265, y: 385 }, // arrière soupape
  O3: { x: 245, y: 125 }, // tireur sous le panier / bloc bas gauche
  O4: { x: 165, y: 125 }, // poseur de l'exit screen baseline
  O5: { x: 380, y: 205 }, // pivot au mi-poste droit (dégage vers le haut)
};

const exDrive: AttackerPositions = {
  ...exSetup,
  O1: { x: 410, y: 185 }, // O1 attaque la ligne de fond (attire l'aide)
  O5: { x: 385, y: 315 }, // O5 s'écarte pour vider la raquette
  O4: { x: 155, y: 115 }, // O4 pose l'exit screen sur le défenseur de O3
};

const exExit: AttackerPositions = {
  ...exDrive,
  O1: { x: 365, y: 135 }, // O1 fixe l'aide près du cercle
  O3: { x: 75, y: 115 },  // O3 sort dans le coin gauche via l'exit screen d'O4
};

const exKick: AttackerPositions = {
  ...exExit,
  O3: { x: 60, y: 110 },  // passe croisée O1 → O3 pour 3pts coin ouvert
};

const EURO_EXIT_SCREEN: Template = {
  id: 'euro-exit-screen',
  name: 'Exit screen (sortie coin)',
  tags: ['euroleague', 'exit', 'drive', 'shooter', 'off-ball'],
  description:
    "Action « Exit screen » très efficace sur drive : O1 pénètre ligne de fond pour attirer les aides " +
    "pendant qu'O4 pose un écran bas pour faire jaillir le tireur O3 dans le coin faible opposé.",
  defenseInitial: defaultDef(exSetup),
  steps: [
    { label: 'Setup Exit screen', off: exSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'Drive d’O1 côté droit, O4 pose l’exit screen',
      off: exDrive,
      ballCarrier: 'O1',
      annotations: [
        { type: 'dribble', fromId: 'O1', toId: null, from: exSetup.O1, to: exDrive.O1 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: exSetup.O5, to: exDrive.O5 } as Annotation,
        { type: 'screen', fromId: 'O4', toId: null, from: exDrive.O4, to: { x: exDrive.O4.x, y: exDrive.O4.y + 18 } } as Annotation,
      ],
    },
    {
      label: 'O1 fixe l’aide, O3 sort dans le coin gauche',
      off: exExit,
      ballCarrier: 'O1',
      annotations: [
        { type: 'dribble', fromId: 'O1', toId: null, from: exDrive.O1, to: exExit.O1 } as Annotation,
        { type: 'cut', fromId: 'O3', toId: null, from: exDrive.O3, to: exExit.O3 } as Annotation,
      ],
    },
    {
      label: 'Skip pass O1 → O3 ouvert au coin à 3pts',
      off: exKick,
      ballCarrier: 'O3',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O3', from: exExit.O1, to: exKick.O3 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 13. DIAMOND RIP (OBRADOVIĆ — BACK SCREEN + CURL)
// ============================================================
const drSetup: AttackerPositions = {
  O1: { x: 300, y: 405 }, // meneur en tête
  O2: { x: 300, y: 265 }, // sommet du losange
  O4: { x: 220, y: 195 }, // coude gauche du losange
  O5: { x: 380, y: 195 }, // coude droit du losange
  O3: { x: 300, y: 120 }, // base du losange
};

const drWing: AttackerPositions = {
  ...drSetup,
  O2: { x: 470, y: 280 }, // O2 sort à droite recevoir de O1
  O4: { x: 255, y: 245 }, // O4 remonte poser le rip screen pour O1
  O3: { x: 145, y: 215 }, // O3 s'ouvre à gauche (équilibre)
};

const drRip: AttackerPositions = {
  ...drWing,
  O1: { x: 295, y: 235 }, // O1 plonge sur le rip back screen d'O4 vers le cercle
  O5: { x: 365, y: 155 }, // O5 s'ouvre au bloc bas droit
};

const drFeed: AttackerPositions = {
  ...drRip,
  O1: { x: 290, y: 115 }, // passe intérieure O2 → O1 au cercle
};

const EURO_DIAMOND_RIP: Template = {
  id: 'euro-diamond-rip',
  name: 'Diamond Rip (Obradović)',
  tags: ['euroleague', 'diamond', 'back-screen', 'cut', 'set'],
  description:
    "Variante Euroleague depuis le losange (Diamond) : O2 sort recevoir à l'aile droite puis O4 " +
    "pose un rip back screen axial libérant O1 sur une plongée directe vers le panier.",
  defenseInitial: defaultDef(drSetup),
  steps: [
    { label: 'Setup Diamond', off: drSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'O2 sort à droite (passe O1 → O2), O4 place le rip',
      off: drWing,
      ballCarrier: 'O2',
      annotations: [
        { type: 'cut', fromId: 'O2', toId: null, from: drSetup.O2, to: drWing.O2 } as Annotation,
        { type: 'pass', fromId: 'O1', toId: 'O2', from: drSetup.O1, to: drWing.O2 } as Annotation,
        { type: 'cut', fromId: 'O4', toId: null, from: drSetup.O4, to: drWing.O4 } as Annotation,
        { type: 'screen', fromId: 'O4', toId: null, from: drWing.O4, to: { x: drWing.O4.x, y: drWing.O4.y - 18 } } as Annotation,
        { type: 'cut', fromId: 'O3', toId: null, from: drSetup.O3, to: drWing.O3 } as Annotation,
      ],
    },
    {
      label: 'O1 coupe fort sur le rip screen d’O4',
      off: drRip,
      ballCarrier: 'O2',
      annotations: [
        { type: 'cut', fromId: 'O1', toId: null, from: drWing.O1, to: drRip.O1 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: drWing.O5, to: drRip.O5 } as Annotation,
      ],
    },
    {
      label: 'Passe intérieure O2 → O1 pour layup',
      off: drFeed,
      ballCarrier: 'O1',
      annotations: [
        { type: 'cut', fromId: 'O1', toId: null, from: drRip.O1, to: drFeed.O1 } as Annotation,
        { type: 'pass', fromId: 'O2', toId: 'O1', from: drRip.O2, to: drFeed.O1 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 14. IVERSON PNR (COUPE IVERSON → BALL SCREEN ENCHAÎNÉ)
// ============================================================
const ivSetup: AttackerPositions = {
  O1: { x: 255, y: 395 }, // meneur
  O2: { x: 110, y: 280 }, // arrière aile gauche (va faire l'Iverson cut)
  O3: { x: 525, y: 120 }, // coin droit
  O4: { x: 230, y: 235 }, // coude gauche (1er écran Iverson)
  O5: { x: 375, y: 235 }, // coude droit (2e écran Iverson puis ball screen !)
};

const ivMid: AttackerPositions = {
  ...ivSetup,
  O2: { x: 295, y: 290 }, // O2 traverse au-dessus des deux coudes
};

const ivCatch: AttackerPositions = {
  ...ivMid,
  O2: { x: 460, y: 295 }, // O2 reçoit de O1 à l'aile droite
  O5: { x: 405, y: 265 }, // O5 pivote immédiatement en ball screen !
  O1: { x: 135, y: 315 }, // O1 espace côté gauche
};

const ivDrive: AttackerPositions = {
  ...ivCatch,
  O2: { x: 320, y: 270 }, // O2 attaque l'axe sur l'écran d'O5
  O5: { x: 345, y: 135 }, // O5 plonge au cercle
};

const EURO_IVERSON_PNR: Template = {
  id: 'euro-iverson-pnr',
  name: 'Iverson PNR (série complète)',
  tags: ['euroleague', 'iverson', 'pnr', 'porteur', 'set'],
  description:
    "Série Iverson complète (Euroleague / NBA) : O2 traverse au-dessus des deux coudes (O4, O5) pour " +
    "recevoir en rythme à l'aile droite, puis O5 pivote aussitôt en pick-and-roll vers l'axe.",
  defenseInitial: defaultDef(ivSetup),
  steps: [
    { label: 'Setup Iverson PNR', off: ivSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'O2 traverse les deux coudes (Iverson cut)',
      off: ivMid,
      ballCarrier: 'O1',
      annotations: [
        { type: 'cut', fromId: 'O2', toId: null, from: ivSetup.O2, to: ivMid.O2 } as Annotation,
        { type: 'screen', fromId: 'O4', toId: null, from: ivSetup.O4, to: { x: ivSetup.O4.x, y: ivSetup.O4.y + 18 } } as Annotation,
      ],
    },
    {
      label: 'Passe O1 → O2 à droite, O5 enchaîne en PnR',
      off: ivCatch,
      ballCarrier: 'O2',
      forcedScreener: 'O5',
      annotations: [
        { type: 'cut', fromId: 'O2', toId: null, from: ivMid.O2, to: ivCatch.O2 } as Annotation,
        { type: 'pass', fromId: 'O1', toId: 'O2', from: ivMid.O1, to: ivCatch.O2 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: ivMid.O5, to: ivCatch.O5 } as Annotation,
        { type: 'screen', fromId: 'O5', toId: null, from: ivCatch.O5, to: { x: ivCatch.O5.x, y: ivCatch.O5.y + 18 } } as Annotation,
        { type: 'cut', fromId: 'O1', toId: null, from: ivMid.O1, to: ivCatch.O1 } as Annotation,
      ],
    },
    {
      label: 'O2 attaque l’axe, O5 plonge au cercle',
      off: ivDrive,
      ballCarrier: 'O2',
      annotations: [
        { type: 'dribble', fromId: 'O2', toId: null, from: ivCatch.O2, to: ivDrive.O2 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: ivCatch.O5, to: ivDrive.O5 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 15. HORNS EXIT (COUDE + DRIVE + EXIT SCREEN COIN)
// ============================================================
const hxSetup: AttackerPositions = {
  O1: { x: 300, y: 395 },
  O2: { x: 80, y: 120 },  // coin gauche
  O3: { x: 525, y: 120 }, // coin droit
  O4: { x: 225, y: 245 }, // coude gauche (va poser l'exit screen bas)
  O5: { x: 375, y: 245 }, // coude droit
};

const hxEntry: AttackerPositions = {
  ...hxSetup,
  O5: { x: 400, y: 265 }, // O1 passe au coude droit O5
  O4: { x: 175, y: 135 }, // O4 plonge poser un exit screen bas côté faible
  O1: { x: 265, y: 220 }, // O1 coupe vers la raquette puis ressortira vers le coin gauche
};

const hxExit: AttackerPositions = {
  ...hxEntry,
  O5: { x: 385, y: 175 }, // O5 attaque en 1c1 face au panier (attire l'aide)
  O1: { x: 105, y: 130 }, // O1 sort vers le coin gauche grâce à l'exit screen d'O4 !
  O2: { x: 115, y: 280 }, // O2 lève à l'aile gauche pour libérer le coin
};

const hxSkip: AttackerPositions = {
  ...hxExit,
  O1: { x: 65, y: 115 },  // skip pass O5 → O1 ouvert au coin à 3pts
};

const EURO_HORNS_EXIT: Template = {
  id: 'euro-horns-exit',
  name: 'Horns Exit (sortie coin)',
  tags: ['euroleague', 'horns', 'exit', 'shooter', 'high-post'],
  description:
    "Combinaison Horns + Exit Screen : entrée au coude sur O5 qui attaque son duel tandis qu'O4 " +
    "descend poser un exit screen baseline pour faire jaillir O1 grand ouvert dans le coin faible.",
  defenseInitial: defaultDef(hxSetup),
  steps: [
    { label: 'Setup Horns Exit', off: hxSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'Entrée O1 → O5, O4 descend poser l’exit screen',
      off: hxEntry,
      ballCarrier: 'O5',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O5', from: hxSetup.O1, to: hxEntry.O5 } as Annotation,
        { type: 'cut', fromId: 'O4', toId: null, from: hxSetup.O4, to: hxEntry.O4 } as Annotation,
        { type: 'screen', fromId: 'O4', toId: null, from: hxEntry.O4, to: { x: hxEntry.O4.x, y: hxEntry.O4.y + 18 } } as Annotation,
        { type: 'cut', fromId: 'O1', toId: null, from: hxSetup.O1, to: hxEntry.O1 } as Annotation,
      ],
    },
    {
      label: 'O5 attaque, O2 lève et O1 sort au coin gauche',
      off: hxExit,
      ballCarrier: 'O5',
      annotations: [
        { type: 'dribble', fromId: 'O5', toId: null, from: hxEntry.O5, to: hxExit.O5 } as Annotation,
        { type: 'cut', fromId: 'O2', toId: null, from: hxEntry.O2, to: hxExit.O2 } as Annotation,
        { type: 'cut', fromId: 'O1', toId: null, from: hxEntry.O1, to: hxExit.O1 } as Annotation,
      ],
    },
    {
      label: 'Skip pass O5 → O1 ouvert au coin à 3pts',
      off: hxSkip,
      ballCarrier: 'O1',
      annotations: [
        { type: 'pass', fromId: 'O5', toId: 'O1', from: hxExit.O5, to: hxSkip.O1 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 16. FIST SIDE RE-SCREEN (DOUBLE ANGLE AILE)
// ============================================================
const frSetup: AttackerPositions = {
  O1: { x: 475, y: 315 }, // porteur aile droite
  O2: { x: 540, y: 120 }, // coin droit
  O3: { x: 115, y: 280 }, // aile gauche
  O4: { x: 75, y: 120 },  // coin gauche
  O5: { x: 385, y: 215 }, // pivot montant au ball screen latéral
};

const frFirst: AttackerPositions = {
  ...frSetup,
  O5: { x: 420, y: 270 }, // 1er écran vers l'axe (la défense ICE / ferme l'axe)
  O1: { x: 465, y: 295 }, // O1 sonde l'écran
};

const frFlip: AttackerPositions = {
  ...frFirst,
  O5: { x: 460, y: 245 }, // O5 retourne instantanément son angle (re-screen vers le milieu)
  O1: { x: 385, y: 310 }, // O1 recule d'un dribble pour ré-attaquer l'angle inversé
};

const frAttack: AttackerPositions = {
  ...frFlip,
  O1: { x: 295, y: 225 }, // O1 transperce le milieu après le re-screen !
  O5: { x: 365, y: 135 }, // O5 plonge au cercle
};

const EURO_FIST_RESCREEN: Template = {
  id: 'euro-fist-rescreen',
  name: 'Fist Re-Screen (double angle)',
  tags: ['euroleague', 'pnr', 'wing', 'porteur', 'set'],
  description:
    "Contre universel à l'ICE et au hard hedge sur PnR latéral : O5 retourne instantanément " +
    "son angle d'écran (re-screen), ouvrant le couloir axial pour O1 avec plongeon direct d'O5.",
  defenseInitial: defaultDef(frSetup),
  steps: [
    { label: 'Setup Fist Side PNR', off: frSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: '1er écran porteur d’O5 (la défense ferme)',
      off: frFirst,
      ballCarrier: 'O1',
      forcedScreener: 'O5',
      annotations: [
        { type: 'cut', fromId: 'O5', toId: null, from: frSetup.O5, to: frFirst.O5 } as Annotation,
        { type: 'screen', fromId: 'O5', toId: null, from: frFirst.O5, to: { x: frFirst.O5.x, y: frFirst.O5.y + 18 } } as Annotation,
      ],
    },
    {
      label: 'Re-screen : O5 inverse son angle, O1 recule d’un appui',
      off: frFlip,
      ballCarrier: 'O1',
      forcedScreener: 'O5',
      annotations: [
        { type: 'cut', fromId: 'O5', toId: null, from: frFirst.O5, to: frFlip.O5 } as Annotation,
        { type: 'screen', fromId: 'O5', toId: null, from: frFlip.O5, to: { x: frFlip.O5.x, y: frFlip.O5.y - 18 } } as Annotation,
        { type: 'dribble', fromId: 'O1', toId: null, from: frFirst.O1, to: frFlip.O1 } as Annotation,
      ],
    },
    {
      label: 'O1 attaque l’axe libéré, O5 plonge au cercle',
      off: frAttack,
      ballCarrier: 'O1',
      annotations: [
        { type: 'dribble', fromId: 'O1', toId: null, from: frFlip.O1, to: frAttack.O1 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: frFlip.O5, to: frAttack.O5 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// EXPORT
// ============================================================

export const EUROLEAGUE_SET_TEMPLATES: Template[] = [
  EURO_HORNS_RIP,
  EURO_HORNS_SPAIN,
  EURO_HORNS_SPLIT,
  EURO_ZIPPER_PNR,
  EURO_STS_CLASSIC,
  EURO_THUMB_DOWN,
  EURO_WEDGE_ROLL,
  EURO_SIDE_PNR_SHAKE,
  EURO_AMERICA_STAGGER,
  EURO_FLAT_PNR,
  EURO_SPAIN_FLARE,
  EURO_EXIT_SCREEN,
  EURO_DIAMOND_RIP,
  EURO_IVERSON_PNR,
  EURO_HORNS_EXIT,
  EURO_FIST_RESCREEN,
];
