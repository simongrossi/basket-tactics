// Systèmes officiels NCAA & Historiques (Dean Smith / Roy Williams, Bob Knight,
// Jay Wright, Tony Bennett, John Calipari, John Wooden, Coach K, Bill Self,
// Mark Few, John Beilein, Bo Ryan).
//
// Convention d'écriture : « l'étape N décrit ce qui mène à N » (étape 0 = Setup),
// convertie au chargement par `loadTemplate` / `toDepartureLabels`.

import type { AttackerPositions, Annotation } from '../types';
import type { Template } from './templates';
import { defaultDef } from './templateHelpers';

// ============================================================
// 1. CAROLINA SECONDARY BREAK (NORTH CAROLINA — HIGH-LOW)
// ============================================================
const carSetup: AttackerPositions = {
  O1: { x: 300, y: 455 }, // meneur montant la balle pleine vitesse
  O2: { x: 105, y: 315 }, // ailier couloir gauche
  O3: { x: 495, y: 295 }, // ailier couloir droit
  O4: { x: 250, y: 365 }, // 2e trailer (poste 4 au poste haut)
  O5: { x: 325, y: 155 }, // 1er trailer (rim runner qui scelle bas)
};

const carSwing: AttackerPositions = {
  ...carSetup,
  O1: { x: 300, y: 390 }, // O1 passe à l'aile droite O3 (lance le secondary)
  O4: { x: 355, y: 255 }, // O4 arrive en trailer au coude droit
  O5: { x: 245, y: 120 }, // O5 s'installe bloc bas gauche
};

const carHigh: AttackerPositions = {
  ...carSwing,
  O4: { x: 350, y: 240 }, // O3 passe au trailer O4 au coude droit
  O5: { x: 295, y: 110 }, // O5 scelle profond devant le cercle (dilemme high-low)
  O2: { x: 80, y: 165 },  // O2 glisse au coin faible (spacing)
};

const carHiLo: AttackerPositions = {
  ...carHigh,
  O5: { x: 300, y: 105 }, // passe high-low O4 → O5 pour finition près du cercle
};

const NCAA_CAROLINA_SECONDARY: Template = {
  id: 'ncaa-carolina-secondary',
  name: 'Carolina Secondary Break',
  tags: ['ncaa', 'transition', 'secondary-break', 'high-low', 'post'],
  description:
    "Transition secondaire légendaire de North Carolina (Dean Smith / Roy Williams) : O5 court " +
    "fixer le cercle, O1 renverse à l'aile puis sur le 2e trailer O4 au coude pour la passe high-low.",
  defenseInitial: defaultDef(carSetup),
  steps: [
    { label: 'Setup Carolina Secondary (arrivée transition)', off: carSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'O1 → O3 à l’aile, O4 arrive au coude en trailer',
      off: carSwing,
      ballCarrier: 'O3',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O3', from: carSetup.O1, to: carSetup.O3 } as Annotation,
        { type: 'cut', fromId: 'O1', toId: null, from: carSetup.O1, to: carSwing.O1 } as Annotation,
        { type: 'cut', fromId: 'O4', toId: null, from: carSetup.O4, to: carSwing.O4 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: carSetup.O5, to: carSwing.O5 } as Annotation,
      ],
    },
    {
      label: 'Entrée O3 → O4 au poste haut, O5 scelle bas',
      off: carHigh,
      ballCarrier: 'O4',
      annotations: [
        { type: 'pass', fromId: 'O3', toId: 'O4', from: carSwing.O3, to: carHigh.O4 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: carSwing.O5, to: carHigh.O5 } as Annotation,
        { type: 'cut', fromId: 'O2', toId: null, from: carSwing.O2, to: carHigh.O2 } as Annotation,
      ],
    },
    {
      label: 'Passe High-Low O4 → O5 sous le panier',
      off: carHiLo,
      ballCarrier: 'O5',
      annotations: [
        { type: 'pass', fromId: 'O4', toId: 'O5', from: carHigh.O4, to: carHiLo.O5 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 2. BOB KNIGHT MOTION (INDIANA — DOWN SCREEN + POST SEAL)
// ============================================================
const bkSetup: AttackerPositions = {
  O1: { x: 300, y: 395 }, // meneur en tête
  O2: { x: 485, y: 280 }, // aile droite
  O3: { x: 115, y: 280 }, // aile gauche (futur tireur)
  O4: { x: 225, y: 155 }, // poste bas gauche (pose le down screen côté faible)
  O5: { x: 375, y: 155 }, // poste bas droit (scelle côté ballon)
};

const bkPass: AttackerPositions = {
  ...bkSetup,
  O1: { x: 225, y: 345 }, // O1 passe à O2 puis va fixer côté faible
  O4: { x: 185, y: 225 }, // O4 monte poser un pindown côté faible pour O3
};

const bkScreen: AttackerPositions = {
  ...bkPass,
  O3: { x: 235, y: 365 }, // O3 ressort haut sur l'écran d'O4 (ou curl vers le cercle)
  O1: { x: 105, y: 245 }, // O1 échange sa place à l'aile gauche
  O5: { x: 390, y: 135 }, // O5 scelle profond côté ballon
};

const bkReverse: AttackerPositions = {
  ...bkScreen,
  O3: { x: 255, y: 375 }, // renversement O2 → O3 en sortie d'écran
  O4: { x: 220, y: 140 }, // O4 ouvre vers le cercle après son écran
};

const NCAA_BOB_KNIGHT_MOTION: Template = {
  id: 'ncaa-bob-knight-motion',
  name: 'Bob Knight Motion (Indiana)',
  tags: ['ncaa', 'motion', 'pindown', 'off-ball', 'continuity'],
  description:
    "Motion 3-Out 2-In classique de Bob Knight à Indiana : passe à l'aile, écran sans ballon " +
    "côté faible (pindown d'O4 pour O3) pendant qu'O5 scelle côté ballon, puis renversement rythmé.",
  defenseInitial: defaultDef(bkSetup),
  steps: [
    { label: 'Setup 3-Out 2-In (Indiana Motion)', off: bkSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'O1 → O2, O4 monte poser le down screen côté faible',
      off: bkPass,
      ballCarrier: 'O2',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O2', from: bkSetup.O1, to: bkSetup.O2 } as Annotation,
        { type: 'cut', fromId: 'O1', toId: null, from: bkSetup.O1, to: bkPass.O1 } as Annotation,
        { type: 'cut', fromId: 'O4', toId: null, from: bkSetup.O4, to: bkPass.O4 } as Annotation,
        { type: 'screen', fromId: 'O4', toId: null, from: bkPass.O4, to: { x: bkPass.O4.x, y: bkPass.O4.y + 18 } } as Annotation,
      ],
    },
    {
      label: 'O3 sort haut sur l’écran, O1 remplace à l’aile',
      off: bkScreen,
      ballCarrier: 'O2',
      annotations: [
        { type: 'cut', fromId: 'O3', toId: null, from: bkPass.O3, to: bkScreen.O3 } as Annotation,
        { type: 'cut', fromId: 'O1', toId: null, from: bkPass.O1, to: bkScreen.O1 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: bkPass.O5, to: bkScreen.O5 } as Annotation,
      ],
    },
    {
      label: 'Renversement O2 → O3 en tête, O4 ouvre vers le panier',
      off: bkReverse,
      ballCarrier: 'O3',
      annotations: [
        { type: 'pass', fromId: 'O2', toId: 'O3', from: bkScreen.O2, to: bkReverse.O3 } as Annotation,
        { type: 'cut', fromId: 'O4', toId: null, from: bkScreen.O4, to: bkReverse.O4 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 3. VILLANOVA 4-OUT 1-IN (DRIVE, DRIFT & EXTRA PASS)
// ============================================================
const vilSetup: AttackerPositions = {
  O1: { x: 230, y: 390 }, // slot gauche
  O2: { x: 375, y: 390 }, // slot droit
  O3: { x: 520, y: 215 }, // aile basse / coin droit
  O4: { x: 80, y: 215 },  // aile basse / coin gauche
  O5: { x: 245, y: 125 }, // dunker spot gauche (côté opposé au drive)
};

const vilSwing: AttackerPositions = {
  ...vilSetup,
  O2: { x: 405, y: 350 }, // O2 reçoit et attaque immédiatement le gap droit (drive)
};

const vilDrive: AttackerPositions = {
  ...vilSwing,
  O2: { x: 365, y: 210 }, // O2 pénètre deux pieds dans la peinture (« jump stop » Villanova)
  O3: { x: 540, y: 115 }, // O3 drift dans le coin fort pour ouvrir l'angle de passe !
  O1: { x: 300, y: 385 }, // O1 glisse en sécurité derrière le ballon
};

const vilKick: AttackerPositions = {
  ...vilDrive,
  O3: { x: 545, y: 110 }, // kick-out vers O3 grand ouvert à 3pts (règle « good to great »)
};

const NCAA_VILLANOVA_4OUT: Template = {
  id: 'ncaa-villanova-4out',
  name: 'Villanova 4-Out (Drive & Drift)',
  tags: ['ncaa', 'motion', '4-out', 'drive', 'shooter'],
  description:
    "Attaque 4-Out 1-In de Jay Wright (double champion NCAA) : pénétration jusqu'au jump-stop deux " +
    "pieds dans la raquette, glissement (drift) simultané d'O3 au coin fort et kick-out à 3 points.",
  defenseInitial: defaultDef(vilSetup),
  steps: [
    { label: 'Setup Villanova 4-Out 1-In', off: vilSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'Renversement O1 → O2 qui attaque son duel',
      off: vilSwing,
      ballCarrier: 'O2',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O2', from: vilSetup.O1, to: vilSwing.O2 } as Annotation,
        { type: 'cut', fromId: 'O2', toId: null, from: vilSetup.O2, to: vilSwing.O2 } as Annotation,
      ],
    },
    {
      label: 'Drive deux pieds dans la raquette, O3 drift au coin',
      off: vilDrive,
      ballCarrier: 'O2',
      annotations: [
        { type: 'dribble', fromId: 'O2', toId: null, from: vilSwing.O2, to: vilDrive.O2 } as Annotation,
        { type: 'cut', fromId: 'O3', toId: null, from: vilSwing.O3, to: vilDrive.O3 } as Annotation,
        { type: 'cut', fromId: 'O1', toId: null, from: vilSwing.O1, to: vilDrive.O1 } as Annotation,
      ],
    },
    {
      label: 'Kick-out O2 → O3 ouvert à 3 points',
      off: vilKick,
      ballCarrier: 'O3',
      annotations: [
        { type: 'pass', fromId: 'O2', toId: 'O3', from: vilDrive.O2, to: vilKick.O3 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 4. VIRGINIA BLOCKER-MOVER (TONY BENNETT — CONTINUITÉ)
// ============================================================
const bmSetup: AttackerPositions = {
  O1: { x: 300, y: 395 }, // mover 1 (porteur)
  O2: { x: 105, y: 270 }, // mover 2 (aile gauche)
  O3: { x: 515, y: 125 }, // mover 3 (coin droit)
  O4: { x: 225, y: 215 }, // blocker 1 (coude gauche — écran permanent)
  O5: { x: 425, y: 215 }, // blocker 2 (aile basse droite — écran permanent)
};

const bmPass: AttackerPositions = {
  ...bmSetup,
  O5: { x: 455, y: 225 }, // O5 (blocker) oriente le pindown pour le mover O3
  O4: { x: 235, y: 245 }, // O4 (blocker) prépare un flare screen pour O1
};

const bmMove: AttackerPositions = {
  ...bmPass,
  O3: { x: 485, y: 295 }, // O3 (mover) sort à 3pts à l'aile droite sur l'écran d'O5
  O1: { x: 190, y: 350 }, // O1 coupe autour d'O4 pour garder le jeu vivant
};

const bmSwing: AttackerPositions = {
  ...bmMove,
  O3: { x: 490, y: 295 }, // O2 renverse via O1 (ou skip) vers O3 ouvert
  O4: { x: 230, y: 145 }, // O4 descend sceller au bloc bas (alternance blockers)
};

const NCAA_BLOCKER_MOVER: Template = {
  id: 'ncaa-blocker-mover',
  name: 'Virginia Blocker-Mover',
  tags: ['ncaa', 'motion', 'continuity', 'pindown', 'shooter'],
  description:
    "Système champion NCAA de Tony Bennett (Virginia) : 2 « blockers » dédiés (O4, O5) enchaînent " +
    "les écrans sans ballon pour 3 « movers » extérieurs (O1, O2, O3) jusqu'au tir ouvert.",
  defenseInitial: defaultDef(bmSetup),
  steps: [
    { label: 'Setup Blocker-Mover (2 blockers + 3 movers)', off: bmSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'O1 → O2, les deux blockers orientent leurs écrans',
      off: bmPass,
      ballCarrier: 'O2',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O2', from: bmSetup.O1, to: bmSetup.O2 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: bmSetup.O5, to: bmPass.O5 } as Annotation,
        { type: 'screen', fromId: 'O5', toId: null, from: bmPass.O5, to: { x: bmPass.O5.x, y: bmPass.O5.y + 18 } } as Annotation,
        { type: 'screen', fromId: 'O4', toId: null, from: bmPass.O4, to: { x: bmPass.O4.x, y: bmPass.O4.y + 18 } } as Annotation,
      ],
    },
    {
      label: 'O3 sort sur le pindown d’O5, O1 pivote sur O4',
      off: bmMove,
      ballCarrier: 'O2',
      annotations: [
        { type: 'cut', fromId: 'O3', toId: null, from: bmPass.O3, to: bmMove.O3 } as Annotation,
        { type: 'cut', fromId: 'O1', toId: null, from: bmPass.O1, to: bmMove.O1 } as Annotation,
      ],
    },
    {
      label: 'Skip pass O2 → O3 ouvert à 3pts',
      off: bmSwing,
      ballCarrier: 'O3',
      annotations: [
        { type: 'pass', fromId: 'O2', toId: 'O3', from: bmMove.O2, to: bmSwing.O3 } as Annotation,
        { type: 'cut', fromId: 'O4', toId: null, from: bmMove.O4, to: bmSwing.O4 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 5. WHEEL CONTINUITY (ROUE UNIVERSITAIRE)
// ============================================================
const whSetup: AttackerPositions = {
  O1: { x: 300, y: 395 }, // meneur en tête
  O2: { x: 485, y: 280 }, // aile droite
  O3: { x: 115, y: 280 }, // aile gauche
  O4: { x: 225, y: 215 }, // poste haut gauche (poseur pindown)
  O5: { x: 380, y: 145 }, // poste bas droit
};

const whCut: AttackerPositions = {
  ...whSetup,
  O1: { x: 375, y: 235 }, // O1 passe à l'aile puis coupe côté fort vers le coin
  O3: { x: 270, y: 385 }, // O3 tourne la roue vers le sommet
};

const whWheel: AttackerPositions = {
  ...whCut,
  O1: { x: 525, y: 120 }, // O1 arrive au coin fort (option corner 3)
  O4: { x: 185, y: 255 }, // O4 s'ouvre vers l'aile gauche (remplit la roue)
  O5: { x: 355, y: 240 }, // O5 monte au poste haut droit pour le cycle suivant
};

const whReverse: AttackerPositions = {
  ...whWheel,
  O3: { x: 270, y: 385 }, // O2 renverse sur O3 en tête → prêt à relancer à gauche !
};

const NCAA_WHEEL_CONTINUITY: Template = {
  id: 'ncaa-wheel-continuity',
  name: 'Wheel Continuity (La Roue)',
  tags: ['ncaa', 'motion', 'continuity', 'wheel', 'cut'],
  description:
    "Continuité universitaire en rotation (« La Roue ») : passe à l'aile, coupe d'O1 au coin fort " +
    "pendant que le reste de l'équipe tourne d'un cran, avant le renversement pour relancer de l'autre côté.",
  defenseInitial: defaultDef(whSetup),
  steps: [
    { label: 'Setup Wheel Continuity', off: whSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'O1 → O2 et coupe, O3 remonte en tête',
      off: whCut,
      ballCarrier: 'O2',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O2', from: whSetup.O1, to: whSetup.O2 } as Annotation,
        { type: 'cut', fromId: 'O1', toId: null, from: whSetup.O1, to: whCut.O1 } as Annotation,
        { type: 'cut', fromId: 'O3', toId: null, from: whSetup.O3, to: whCut.O3 } as Annotation,
      ],
    },
    {
      label: 'Rotation de la roue : O1 au coin, O4 aile, O5 poste haut',
      off: whWheel,
      ballCarrier: 'O2',
      annotations: [
        { type: 'cut', fromId: 'O1', toId: null, from: whCut.O1, to: whWheel.O1 } as Annotation,
        { type: 'cut', fromId: 'O4', toId: null, from: whCut.O4, to: whWheel.O4 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: whCut.O5, to: whWheel.O5 } as Annotation,
      ],
    },
    {
      label: 'Renversement O2 → O3 (cycle symétrique prêt)',
      off: whReverse,
      ballCarrier: 'O3',
      annotations: [
        { type: 'pass', fromId: 'O2', toId: 'O3', from: whWheel.O2, to: whReverse.O3 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 6. DRIBBLE DRIVE MOTION (CALIPARI / WALBERG — RACK & KICK-UP)
// ============================================================
const ddmSetup: AttackerPositions = {
  O1: { x: 300, y: 400 }, // porteur en tête (attaque le gap droit)
  O2: { x: 485, y: 270 }, // aile droite (va reculer / kick-up ou dégager)
  O3: { x: 540, y: 110 }, // coin droit (espace bas)
  O4: { x: 75, y: 120 },  // coin gauche (va remonter en kick-up !)
  O5: { x: 225, y: 125 }, // pivot au dunker spot opposé
};

const ddmAttack: AttackerPositions = {
  ...ddmSetup,
  O1: { x: 365, y: 265 }, // O1 attaque la « rack zone » sur la droite en 1c1
  O2: { x: 375, y: 390 }, // O2 remonte en sécurité derrière le ballon (loop/replace)
};

const ddmRack: AttackerPositions = {
  ...ddmAttack,
  O1: { x: 330, y: 155 }, // O1 atteint la zone de finition (attire l'aide d'O4/O5)
  O4: { x: 115, y: 275 }, // O4 remonte en « kick-up » à l'aile gauche (principe DDM !)
  O5: { x: 245, y: 105 }, // O5 s'ouvre au dunker spot pour le drop-off
};

const ddmKick: AttackerPositions = {
  ...ddmRack,
  O4: { x: 110, y: 280 }, // kick-out O1 → O4 en kick-up (ou drop-off à O5)
};

const NCAA_DRIBBLE_DRIVE: Template = {
  id: 'ncaa-dribble-drive',
  name: 'Dribble Drive Motion (DDM)',
  tags: ['ncaa', 'ddm', 'motion', 'drive', 'spacing'],
  description:
    "Dribble Drive Motion (Vance Walberg / John Calipari) : attaque directe du 1c1 vers la " +
    "« rack zone », replacement derrière le porteur, dunker spot opposé et « kick-up » côté faible.",
  defenseInitial: defaultDef(ddmSetup),
  steps: [
    { label: 'Setup Dribble Drive Motion', off: ddmSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'O1 attaque le gap droit, O2 remplace en tête',
      off: ddmAttack,
      ballCarrier: 'O1',
      annotations: [
        { type: 'dribble', fromId: 'O1', toId: null, from: ddmSetup.O1, to: ddmAttack.O1 } as Annotation,
        { type: 'cut', fromId: 'O2', toId: null, from: ddmSetup.O2, to: ddmAttack.O2 } as Annotation,
      ],
    },
    {
      label: 'O1 atteint la rack zone, O4 monte en kick-up',
      off: ddmRack,
      ballCarrier: 'O1',
      annotations: [
        { type: 'dribble', fromId: 'O1', toId: null, from: ddmAttack.O1, to: ddmRack.O1 } as Annotation,
        { type: 'cut', fromId: 'O4', toId: null, from: ddmAttack.O4, to: ddmRack.O4 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: ddmAttack.O5, to: ddmRack.O5 } as Annotation,
      ],
    },
    {
      label: 'Kick-out O1 → O4 à 3pts (ou drop-off O5)',
      off: ddmKick,
      ballCarrier: 'O4',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O4', from: ddmRack.O1, to: ddmKick.O4 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 7. JOHN WOODEN UCLA HIGH POST (1-4 HIGH ORIGINAL)
// ============================================================
const wuSetup: AttackerPositions = {
  O1: { x: 300, y: 400 }, // meneur en tête
  O2: { x: 505, y: 245 }, // aile droite (ligne 1-4 High)
  O3: { x: 95, y: 245 },  // aile gauche (ligne 1-4 High)
  O4: { x: 230, y: 235 }, // coude gauche
  O5: { x: 370, y: 235 }, // coude droit (poseur du UCLA screen original)
};

const wuPass: AttackerPositions = {
  ...wuSetup,
  O1: { x: 335, y: 295 }, // O1 passe à l'aile droite et s'engage sur le back screen d'O5
};

const wuCut: AttackerPositions = {
  ...wuPass,
  O1: { x: 345, y: 125 }, // O1 plonge au panier sur le UCLA cut !
  O5: { x: 315, y: 365 }, // O5 pop en tête de raquette (option contre-passe + tir)
  O4: { x: 235, y: 140 }, // O4 plonge au bloc bas gauche (équilibre)
};

const wuPass2: AttackerPositions = {
  ...wuCut,
  O5: { x: 315, y: 370 }, // si la coupe est couverte, O2 ressort sur O5 en tête
};

const NCAA_WOODEN_UCLA: Template = {
  id: 'ncaa-wooden-ucla',
  name: 'UCLA High Post (John Wooden)',
  tags: ['ncaa', 'ucla', 'high-post', 'cut', 'set'],
  description:
    "L'attaque originelle en 1-4 High de John Wooden (10 titres NCAA à UCLA) : passe à l'aile droite, " +
    "UCLA cut d'O1 derrière le coude d'O5 puis pop d'O5 en tête avec O4 au poste bas opposé.",
  defenseInitial: defaultDef(wuSetup),
  steps: [
    { label: 'Setup 1-4 High (Wooden UCLA)', off: wuSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'O1 → O2 à l’aile et s’engage sur l’écran d’O5',
      off: wuPass,
      ballCarrier: 'O2',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O2', from: wuSetup.O1, to: wuSetup.O2 } as Annotation,
        { type: 'cut', fromId: 'O1', toId: null, from: wuSetup.O1, to: wuPass.O1 } as Annotation,
        { type: 'screen', fromId: 'O5', toId: null, from: wuPass.O5, to: { x: wuPass.O5.x, y: wuPass.O5.y - 18 } } as Annotation,
      ],
    },
    {
      label: 'UCLA cut d’O1 au panier, O5 pop en tête',
      off: wuCut,
      ballCarrier: 'O2',
      annotations: [
        { type: 'cut', fromId: 'O1', toId: null, from: wuPass.O1, to: wuCut.O1 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: wuPass.O5, to: wuCut.O5 } as Annotation,
        { type: 'cut', fromId: 'O4', toId: null, from: wuPass.O4, to: wuCut.O4 } as Annotation,
      ],
    },
    {
      label: 'Ressortie O2 → O5 en tête (ou passe O1 au cercle)',
      off: wuPass2,
      ballCarrier: 'O5',
      annotations: [
        { type: 'pass', fromId: 'O2', toId: 'O5', from: wuCut.O2, to: wuPass2.O5 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 8. DUKE CHEST (COACH K — BACK SCREEN DIAGONAL + CURL)
// ============================================================
const dkSetup: AttackerPositions = {
  O1: { x: 300, y: 395 }, // meneur
  O2: { x: 485, y: 280 }, // aile droite (passeur)
  O3: { x: 115, y: 280 }, // aile gauche (cible du back screen diagonal)
  O4: { x: 235, y: 235 }, // coude gauche (poseur du back screen)
  O5: { x: 375, y: 155 }, // poste bas droit (dégage vers le haut en écran)
};

const dkSet: AttackerPositions = {
  ...dkSetup,
  O4: { x: 185, y: 245 }, // O4 oriente le back screen diagonal pour O3
  O5: { x: 375, y: 240 }, // O5 monte au coude droit (2e écran / option high-low)
};

const dkCut: AttackerPositions = {
  ...dkSet,
  O3: { x: 260, y: 145 }, // O3 coupe dans le dos d'O4 vers le cercle !
  O1: { x: 145, y: 315 }, // O1 glisse remplacer à l'aile gauche
};

const dkFeed: AttackerPositions = {
  ...dkCut,
  O3: { x: 290, y: 110 }, // passe intérieure O2 → O3 pour layup
};

const NCAA_DUKE_CHEST: Template = {
  id: 'ncaa-duke-chest',
  name: 'Duke Chest (Coach K)',
  tags: ['ncaa', 'back-screen', 'cut', 'set', 'off-ball'],
  description:
    "Set signature de Mike Krzyzewski à Duke : passe à l'aile droite O2 pendant qu'O4 pose un " +
    "back screen diagonal côté faible pour lancer O3 droit au panier.",
  defenseInitial: defaultDef(dkSetup),
  steps: [
    { label: 'Setup Duke Chest', off: dkSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'O1 → O2, O4 pose le back screen diagonal pour O3',
      off: dkSet,
      ballCarrier: 'O2',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O2', from: dkSetup.O1, to: dkSetup.O2 } as Annotation,
        { type: 'cut', fromId: 'O4', toId: null, from: dkSetup.O4, to: dkSet.O4 } as Annotation,
        { type: 'screen', fromId: 'O4', toId: null, from: dkSet.O4, to: { x: dkSet.O4.x, y: dkSet.O4.y - 18 } } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: dkSetup.O5, to: dkSet.O5 } as Annotation,
      ],
    },
    {
      label: 'Coupe backdoor d’O3 vers le panier, O1 remplace',
      off: dkCut,
      ballCarrier: 'O2',
      annotations: [
        { type: 'cut', fromId: 'O3', toId: null, from: dkSet.O3, to: dkCut.O3 } as Annotation,
        { type: 'cut', fromId: 'O1', toId: null, from: dkSet.O1, to: dkCut.O1 } as Annotation,
      ],
    },
    {
      label: 'Passe intérieure O2 → O3 au cercle',
      off: dkFeed,
      ballCarrier: 'O3',
      annotations: [
        { type: 'cut', fromId: 'O3', toId: null, from: dkCut.O3, to: dkFeed.O3 } as Annotation,
        { type: 'pass', fromId: 'O2', toId: 'O3', from: dkCut.O2, to: dkFeed.O3 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 9. KANSAS HI-LO (BILL SELF — JEU À DEUX INTÉRIEURS)
// ============================================================
const ksSetup: AttackerPositions = {
  O1: { x: 245, y: 390 }, // meneur
  O2: { x: 485, y: 280 }, // aile droite
  O3: { x: 80, y: 125 },  // coin gauche
  O4: { x: 375, y: 235 }, // intérieur haut (coude droit)
  O5: { x: 230, y: 145 }, // intérieur bas (bloc bas gauche)
};

const ksEntry: AttackerPositions = {
  ...ksSetup,
  O1: { x: 125, y: 290 }, // O1 passe au coude O4 puis s'écarte à l'aile gauche
  O5: { x: 270, y: 135 }, // O5 s'engage vers le milieu de la peinture
};

const ksDuckIn: AttackerPositions = {
  ...ksEntry,
  O5: { x: 325, y: 115 }, // O5 scelle profond devant son défenseur (duck-in Kansas !)
  O2: { x: 530, y: 135 }, // O2 glisse au coin droit (vide l'aile pour la passe high-low)
};

const ksLob: AttackerPositions = {
  ...ksDuckIn,
  O5: { x: 315, y: 105 }, // passe High-Low lobée O4 → O5 au cercle
};

const NCAA_KANSAS_HILO: Template = {
  id: 'ncaa-kansas-hilo',
  name: 'Kansas Hi-Lo (Bill Self)',
  tags: ['ncaa', 'high-low', 'post', 'high-post', 'set'],
  description:
    "Marque de fabrique de Bill Self à Kansas : entrée au poste haut sur O4 pendant que les ailiers " +
    "vident le côté fort, permettant à O5 un duck-in profond pour la passe High-Low au-dessus de la défense.",
  defenseInitial: defaultDef(ksSetup),
  steps: [
    { label: 'Setup Kansas Hi-Lo', off: ksSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'Entrée O1 → O4 au poste haut, O1 espace à gauche',
      off: ksEntry,
      ballCarrier: 'O4',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O4', from: ksSetup.O1, to: ksSetup.O4 } as Annotation,
        { type: 'cut', fromId: 'O1', toId: null, from: ksSetup.O1, to: ksEntry.O1 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: ksSetup.O5, to: ksEntry.O5 } as Annotation,
      ],
    },
    {
      label: 'Duck-in profond d’O5 devant son défenseur',
      off: ksDuckIn,
      ballCarrier: 'O4',
      annotations: [
        { type: 'cut', fromId: 'O5', toId: null, from: ksEntry.O5, to: ksDuckIn.O5 } as Annotation,
        { type: 'cut', fromId: 'O2', toId: null, from: ksEntry.O2, to: ksDuckIn.O2 } as Annotation,
      ],
    },
    {
      label: 'Passe High-Low O4 → O5 pour finition proche',
      off: ksLob,
      ballCarrier: 'O5',
      annotations: [
        { type: 'pass', fromId: 'O4', toId: 'O5', from: ksDuckIn.O4, to: ksLob.O5 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 10. GONZAGA FLOW (TRANSITION DRAG → FLARE OPPOSÉ)
// ============================================================
const gzSetup: AttackerPositions = {
  O1: { x: 300, y: 425 }, // meneur arrivant en early offense
  O2: { x: 525, y: 120 }, // coin droit
  O3: { x: 105, y: 270 }, // aile gauche (futur tireur flare)
  O4: { x: 215, y: 225 }, // poste 4 côté faible (futur poseur du flare)
  O5: { x: 355, y: 315 }, // pivot trailer en drag screen
};

const gzDrag: AttackerPositions = {
  ...gzSetup,
  O1: { x: 385, y: 345 }, // O1 utilise le drag screen d'O5 vers la droite
  O4: { x: 175, y: 295 }, // O4 glisse poser le flare screen côté opposé pour O3
};

const gzFlare: AttackerPositions = {
  ...gzDrag,
  O1: { x: 345, y: 255 }, // O1 attaque la peinture (fixe l'aide)
  O5: { x: 315, y: 145 }, // O5 plonge au cercle
  O3: { x: 215, y: 375 }, // O3 ressort sur le flare screen plein axe gauche !
};

const gzPass: AttackerPositions = {
  ...gzFlare,
  O3: { x: 225, y: 380 }, // passe O1 → O3 pour tir 3pts ouvert
};

const NCAA_GONZAGA_FLOW: Template = {
  id: 'ncaa-gonzaga-flow',
  name: 'Gonzaga Flow (Drag + Flare)',
  tags: ['ncaa', 'pnr', 'drag', 'flare', 'transition'],
  description:
    "Attaque fluide « Flow » de Mark Few à Gonzaga : drag screen précoce d'O5 en transition combiné " +
    "simultanément à un écran flare d'O4 côté opposé pour punir toute aide sur le roller.",
  defenseInitial: defaultDef(gzSetup),
  steps: [
    { label: 'Setup Gonzaga Flow', off: gzSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'O1 attaque le drag d’O5, O4 pose le flare opposé',
      off: gzDrag,
      ballCarrier: 'O1',
      forcedScreener: 'O5',
      annotations: [
        { type: 'dribble', fromId: 'O1', toId: null, from: gzSetup.O1, to: gzDrag.O1 } as Annotation,
        { type: 'screen', fromId: 'O5', toId: null, from: gzSetup.O5, to: { x: gzSetup.O5.x, y: gzSetup.O5.y + 18 } } as Annotation,
        { type: 'cut', fromId: 'O4', toId: null, from: gzSetup.O4, to: gzDrag.O4 } as Annotation,
        { type: 'screen', fromId: 'O4', toId: null, from: gzDrag.O4, to: { x: gzDrag.O4.x, y: gzDrag.O4.y + 18 } } as Annotation,
      ],
    },
    {
      label: 'O5 roll au panier, O3 ressort sur le flare à 3pts',
      off: gzFlare,
      ballCarrier: 'O1',
      annotations: [
        { type: 'dribble', fromId: 'O1', toId: null, from: gzDrag.O1, to: gzFlare.O1 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: gzDrag.O5, to: gzFlare.O5 } as Annotation,
        { type: 'cut', fromId: 'O3', toId: null, from: gzDrag.O3, to: gzFlare.O3 } as Annotation,
      ],
    },
    {
      label: 'Passe O1 → O3 grand ouvert derrière l’arc',
      off: gzPass,
      ballCarrier: 'O3',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O3', from: gzFlare.O1, to: gzPass.O3 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 11. MICHIGAN 2-GUARD (JOHN BEILEIN — HIGH FLARE + BACKDOOR)
// ============================================================
const mbSetup: AttackerPositions = {
  O1: { x: 225, y: 390 }, // garde gauche (2-guard front)
  O2: { x: 375, y: 390 }, // garde droit
  O3: { x: 515, y: 215 }, // ailier bas droit
  O4: { x: 85, y: 215 },  // ailier bas gauche
  O5: { x: 300, y: 255 }, // pivot tireur/passeur au nail
};

const mbPass: AttackerPositions = {
  ...mbSetup,
  O5: { x: 325, y: 320 }, // O5 remonte poser un écran flare haut pour O2
  O2: { x: 435, y: 345 }, // O2 ressort en flare sur la droite
};

const mbBackdoor: AttackerPositions = {
  ...mbPass,
  O3: { x: 385, y: 125 }, // O3 coupe backdoor si son défenseur aide sur le flare !
  O5: { x: 270, y: 245 }, // O5 redescend au poste haut en relais
};

const mbFeed: AttackerPositions = {
  ...mbBackdoor,
  O3: { x: 345, y: 105 }, // passe O2 → O3 backdoor au panier (ou tir 3pts O2)
};

const NCAA_BEILEIN_2GUARD: Template = {
  id: 'ncaa-beilein-2guard',
  name: '2-Guard Offense (Beilein)',
  tags: ['ncaa', 'princeton', 'flare', 'backdoor', 'motion'],
  description:
    "Attaque 2-Guard de John Beilein (Michigan) : écran flare du pivot O5 pour le second garde O2, " +
    "couplé à une coupe backdoor immédiate d'O3 si la défense aide côté fort.",
  defenseInitial: defaultDef(mbSetup),
  steps: [
    { label: 'Setup 2-Guard Front (Beilein)', off: mbSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'O5 pose le flare screen pour O2, passe O1 → O2',
      off: mbPass,
      ballCarrier: 'O2',
      annotations: [
        { type: 'cut', fromId: 'O5', toId: null, from: mbSetup.O5, to: mbPass.O5 } as Annotation,
        { type: 'screen', fromId: 'O5', toId: null, from: mbPass.O5, to: { x: mbPass.O5.x, y: mbPass.O5.y + 18 } } as Annotation,
        { type: 'cut', fromId: 'O2', toId: null, from: mbSetup.O2, to: mbPass.O2 } as Annotation,
        { type: 'pass', fromId: 'O1', toId: 'O2', from: mbSetup.O1, to: mbPass.O2 } as Annotation,
      ],
    },
    {
      label: 'Coupe backdoor d’O3 sous le cercle',
      off: mbBackdoor,
      ballCarrier: 'O2',
      annotations: [
        { type: 'cut', fromId: 'O3', toId: null, from: mbPass.O3, to: mbBackdoor.O3 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: mbPass.O5, to: mbBackdoor.O5 } as Annotation,
      ],
    },
    {
      label: 'Passe intérieure O2 → O3 pour layup',
      off: mbFeed,
      ballCarrier: 'O3',
      annotations: [
        { type: 'cut', fromId: 'O3', toId: null, from: mbBackdoor.O3, to: mbFeed.O3 } as Annotation,
        { type: 'pass', fromId: 'O2', toId: 'O3', from: mbBackdoor.O2, to: mbFeed.O3 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 12. WISCONSIN SWING OFFENSE (BO RYAN — CONTINUITÉ POST/FLEX)
// ============================================================
const wisSetup: AttackerPositions = {
  O1: { x: 230, y: 390 }, // garde gauche
  O2: { x: 375, y: 390 }, // garde droit
  O3: { x: 495, y: 265 }, // aile droite
  O4: { x: 105, y: 265 }, // aile gauche
  O5: { x: 235, y: 145 }, // intérieur bloc bas gauche
};

const wisSwing: AttackerPositions = {
  ...wisSetup,
  O5: { x: 365, y: 145 }, // O5 traverse sceller côté ballon
  O4: { x: 225, y: 185 }, // O4 descend poser un écran bas / couper vers le bloc
};

const wisReverse: AttackerPositions = {
  ...wisSwing,
  O2: { x: 365, y: 375 }, // renversement O3 → O2 (Swing)
  O4: { x: 130, y: 120 }, // O4 plonge au coin gauche
  O1: { x: 115, y: 270 }, // O1 glisse à l'aile gauche
};

const wisEntry: AttackerPositions = {
  ...wisReverse,
  O5: { x: 380, y: 135 }, // O2 renverse sur O1 ou sert directement O5 au poste bas !
};

const NCAA_BO_RYAN_SWING: Template = {
  id: 'ncaa-bo-ryan-swing',
  name: 'Swing Offense (Wisconsin)',
  tags: ['ncaa', 'motion', 'continuity', 'post', 'off-ball'],
  description:
    "Swing Offense de Bo Ryan à Wisconsin : discipline de renversement (ball swing) combinée à " +
    "des permutations permanentes entre postes bas et extérieurs pour créer des mismatches intérieurs.",
  defenseInitial: defaultDef(wisSetup),
  steps: [
    { label: 'Setup Wisconsin Swing', off: wisSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'O1 → O3 côté droit, O5 traverse au poste bas fort',
      off: wisSwing,
      ballCarrier: 'O3',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O3', from: wisSetup.O1, to: wisSetup.O3 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: wisSetup.O5, to: wisSwing.O5 } as Annotation,
        { type: 'cut', fromId: 'O4', toId: null, from: wisSetup.O4, to: wisSwing.O4 } as Annotation,
      ],
    },
    {
      label: 'Swing O3 → O2, permutation O1/O4 côté faible',
      off: wisReverse,
      ballCarrier: 'O2',
      annotations: [
        { type: 'pass', fromId: 'O3', toId: 'O2', from: wisSwing.O3, to: wisReverse.O2 } as Annotation,
        { type: 'cut', fromId: 'O4', toId: null, from: wisSwing.O4, to: wisReverse.O4 } as Annotation,
        { type: 'cut', fromId: 'O1', toId: null, from: wisSwing.O1, to: wisReverse.O1 } as Annotation,
      ],
    },
    {
      label: 'Entrée intérieure O2 → O5 scellé au bloc droit',
      off: wisEntry,
      ballCarrier: 'O5',
      annotations: [
        { type: 'pass', fromId: 'O2', toId: 'O5', from: wisReverse.O2, to: wisEntry.O5 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// EXPORT
// ============================================================

export const NCAA_CLASSIC_TEMPLATES: Template[] = [
  NCAA_CAROLINA_SECONDARY,
  NCAA_BOB_KNIGHT_MOTION,
  NCAA_VILLANOVA_4OUT,
  NCAA_BLOCKER_MOVER,
  NCAA_WHEEL_CONTINUITY,
  NCAA_DRIBBLE_DRIVE,
  NCAA_WOODEN_UCLA,
  NCAA_DUKE_CHEST,
  NCAA_KANSAS_HILO,
  NCAA_GONZAGA_FLOW,
  NCAA_BEILEIN_2GUARD,
  NCAA_BO_RYAN_SWING,
];
