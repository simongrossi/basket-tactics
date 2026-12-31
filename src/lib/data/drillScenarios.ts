// Scénarios animés d'exercices (drills) — visualisation sur le terrain.
//
// Un drill devient un `Template` jouable/présentable comme un système : le
// coach charge le scénario, le terrain montre les positions et les courses
// des joueurs, et le mode présentation le déroule pas-à-pas.
//
// `hideDefenseOnLoad: true` → seuls les attaquants sont affichés (un drill
// montre les courses offensives, pas un face-à-face défensif).

import type { AttackerPositions, DefenderPositions, Annotation } from '../types';
import type { Template } from './templates';

/** Défense « parking » : positionnée mais masquée au chargement (drill). */
function parkedDef(off: AttackerPositions): DefenderPositions {
  const HOOP = { x: 300, y: 75 };
  const ids: (keyof AttackerPositions)[] = ['O1', 'O2', 'O3', 'O4', 'O5'];
  const def = {} as DefenderPositions;
  ids.forEach((oId, i) => {
    const dId = `D${i + 1}` as keyof DefenderPositions;
    const a = off[oId];
    const dx = HOOP.x - a.x;
    const dy = HOOP.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    def[dId] = { x: Math.round(a.x + (dx / len) * 40), y: Math.round(a.y + (dy / len) * 40) };
  });
  return def;
}

// ============================================================
// Philadelphia — finition en transition (3 couloirs)
// ============================================================
//
// Demi-terrain : la vague de 3 part de la médiane, remplit les couloirs
// larges, passe à l'aile et finit au cercle ; rebond + outlet → la ligne
// suivante repart. O4/O5 = la ligne d'attente (relance).

const phStart: AttackerPositions = {
  O1: { x: 300, y: 500 }, // meneur, ballon, couloir central
  O2: { x: 150, y: 510 }, // ailier couloir gauche
  O3: { x: 450, y: 510 }, // ailier couloir droit
  O4: { x: 70, y: 525 },  // ligne d'attente (gauche)
  O5: { x: 530, y: 525 }, // ligne d'attente (droite)
};

const phPush: AttackerPositions = {
  ...phStart,
  O1: { x: 300, y: 370 }, // dribble rapide vers la raquette
  O2: { x: 110, y: 330 }, // sprint couloir large, devant le ballon
  O3: { x: 490, y: 330 },
};

const phPass: AttackerPositions = {
  ...phPush,
  O1: { x: 300, y: 320 }, // suiveur (trailer)
  O2: { x: 170, y: 200 }, // reçoit et attaque l'aile
  O3: { x: 470, y: 230 },
};

const phFinish: AttackerPositions = {
  ...phPass,
  O1: { x: 300, y: 250 },
  O2: { x: 235, y: 110 }, // layup
  O3: { x: 430, y: 180 }, // rebond faible / spacing
};

const phOutlet: AttackerPositions = {
  ...phFinish,
  O2: { x: 235, y: 120 }, // a rebondi, fait l'outlet
  O4: { x: 95, y: 380 },  // la ligne d'attente lève pour recevoir → repart
};

const PHILADELPHIA_DRILL: Template = {
  id: 'drill-philadelphia',
  name: 'Drill — Philadelphia (transition)',
  tags: ['drill', 'transition', 'tir'],
  description:
    "Exercice de transition + tir en continu. La vague de 3 remplit les couloirs " +
    "larges, passe à l'aile et finit au cercle ; rebond + outlet, la ligne suivante " +
    "repart immédiatement. Demi-terrain (phase de finition) ; défense masquée.",
  hideDefenseOnLoad: true,
  defenseInitial: parkedDef(phStart),
  steps: [
    {
      label: 'Mise en place — 3 couloirs + ligne d\'attente',
      off: phStart,
      ballCarrier: 'O1',
      annotations: [],
    },
    {
      label: 'Lancement — remplir les couloirs larges',
      off: phPush,
      ballCarrier: 'O1',
      annotations: [
        { type: 'dribble', fromId: 'O1', toId: null, from: phStart.O1, to: phPush.O1 } as Annotation,
        { type: 'cut', fromId: 'O2', toId: null, from: phStart.O2, to: phPush.O2 } as Annotation,
        { type: 'cut', fromId: 'O3', toId: null, from: phStart.O3, to: phPush.O3 } as Annotation,
      ],
    },
    {
      label: 'Passe dans le couloir → aile',
      off: phPass,
      ballCarrier: 'O2',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O2', from: phPush.O1, to: phPass.O2 } as Annotation,
        { type: 'cut', fromId: 'O2', toId: null, from: phPush.O2, to: phPass.O2 } as Annotation,
        { type: 'cut', fromId: 'O3', toId: null, from: phPush.O3, to: phPass.O3 } as Annotation,
        { type: 'cut', fromId: 'O1', toId: null, from: phPush.O1, to: phPass.O1 } as Annotation,
      ],
    },
    {
      label: 'Finition layup',
      off: phFinish,
      ballCarrier: 'O2',
      annotations: [
        { type: 'cut', fromId: 'O2', toId: null, from: phPass.O2, to: phFinish.O2 } as Annotation,
        { type: 'cut', fromId: 'O1', toId: null, from: phPass.O1, to: phFinish.O1 } as Annotation,
        { type: 'cut', fromId: 'O3', toId: null, from: phPass.O3, to: phFinish.O3 } as Annotation,
      ],
    },
    {
      label: 'Rebond + outlet — la ligne repart',
      off: phOutlet,
      ballCarrier: 'O4',
      annotations: [
        { type: 'cut', fromId: 'O4', toId: null, from: phFinish.O4, to: phOutlet.O4 } as Annotation,
        { type: 'pass', fromId: 'O2', toId: 'O4', from: phOutlet.O2, to: phOutlet.O4 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// Tresse à 3 (3-Man Weave) — passe et cours derrière le receveur
// ============================================================
const wvStart: AttackerPositions = {
  O1: { x: 300, y: 500 }, // axe central avec ballon
  O2: { x: 145, y: 495 }, // couloir gauche
  O3: { x: 455, y: 495 }, // couloir droit
  O4: { x: 65, y: 525 },  // file d'attente gauche
  O5: { x: 535, y: 525 }, // file d'attente droite
};

const wvPass1: AttackerPositions = {
  ...wvStart,
  O1: { x: 425, y: 430 }, // passe à droite puis passe DERRIÈRE O3
  O3: { x: 395, y: 375 }, // reçoit en avançant vers l'axe
  O2: { x: 155, y: 375 }, // monte dans son couloir gauche
};

const wvPass2: AttackerPositions = {
  ...wvPass1,
  O3: { x: 245, y: 325 }, // passe à gauche puis croise DERRIÈRE O2
  O2: { x: 220, y: 265 }, // reçoit et rentre vers l'axe
  O1: { x: 465, y: 305 }, // reprend le couloir droit après son croisement
};

const wvPass3: AttackerPositions = {
  ...wvPass2,
  O2: { x: 365, y: 210 }, // passe à droite puis croise derrière O1
  O1: { x: 385, y: 175 }, // reçoit lancé vers le panier
  O3: { x: 160, y: 210 }, // ouvre le couloir gauche (option finition / rebond)
};

const wvFinish: AttackerPositions = {
  ...wvPass3,
  O1: { x: 335, y: 105 }, // layup main droite sans dribble
  O2: { x: 440, y: 155 }, // suit pour rebond / relance
};

const THREE_MAN_WEAVE_DRILL: Template = {
  id: 'drill-3man-weave',
  name: 'Drill — Tresse à 3 (3-Man Weave)',
  tags: ['drill', 'transition', 'passe'],
  description:
    "Échauffement collectif classique sans dribble : passe vers l'aile puis sprint derrière le receveur " +
    "pour enchaîner les croisements jusqu'au layup. O4 et O5 attendent la vague suivante.",
  hideDefenseOnLoad: true,
  defenseInitial: parkedDef(wvStart),
  steps: [
    { label: 'Mise en place — 3 couloirs + file', off: wvStart, ballCarrier: 'O1', annotations: [] },
    {
      label: 'Passe O1 → O3 puis croisement derrière O3',
      off: wvPass1,
      ballCarrier: 'O3',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O3', from: wvStart.O1, to: wvPass1.O3 } as Annotation,
        { type: 'cut', fromId: 'O1', toId: null, from: wvStart.O1, to: wvPass1.O1 } as Annotation,
        { type: 'cut', fromId: 'O3', toId: null, from: wvStart.O3, to: wvPass1.O3 } as Annotation,
        { type: 'cut', fromId: 'O2', toId: null, from: wvStart.O2, to: wvPass1.O2 } as Annotation,
      ],
    },
    {
      label: 'Passe O3 → O2 puis croisement derrière O2',
      off: wvPass2,
      ballCarrier: 'O2',
      annotations: [
        { type: 'pass', fromId: 'O3', toId: 'O2', from: wvPass1.O3, to: wvPass2.O2 } as Annotation,
        { type: 'cut', fromId: 'O3', toId: null, from: wvPass1.O3, to: wvPass2.O3 } as Annotation,
        { type: 'cut', fromId: 'O2', toId: null, from: wvPass1.O2, to: wvPass2.O2 } as Annotation,
        { type: 'cut', fromId: 'O1', toId: null, from: wvPass1.O1, to: wvPass2.O1 } as Annotation,
      ],
    },
    {
      label: 'Passe O2 → O1 lancé vers le cercle',
      off: wvPass3,
      ballCarrier: 'O1',
      annotations: [
        { type: 'pass', fromId: 'O2', toId: 'O1', from: wvPass2.O2, to: wvPass3.O1 } as Annotation,
        { type: 'cut', fromId: 'O2', toId: null, from: wvPass2.O2, to: wvPass3.O2 } as Annotation,
        { type: 'cut', fromId: 'O1', toId: null, from: wvPass2.O1, to: wvPass3.O1 } as Annotation,
        { type: 'cut', fromId: 'O3', toId: null, from: wvPass2.O3, to: wvPass3.O3 } as Annotation,
      ],
    },
    {
      label: 'Finition layup main droite',
      off: wvFinish,
      ballCarrier: 'O1',
      annotations: [
        { type: 'cut', fromId: 'O1', toId: null, from: wvPass3.O1, to: wvFinish.O1 } as Annotation,
        { type: 'cut', fromId: 'O2', toId: null, from: wvPass3.O2, to: wvFinish.O2 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// Shell Drill — principes d'aide défensive & rotation sur drive
// ============================================================
const shSetup: AttackerPositions = {
  O1: { x: 220, y: 385 }, // slot gauche
  O2: { x: 380, y: 385 }, // slot droit
  O3: { x: 95, y: 245 },  // aile/coin gauche
  O4: { x: 505, y: 245 }, // aile/coin droit
  O5: { x: 300, y: 120 }, // dunker spot (option 5c5 ou appui)
};

const shSwing: AttackerPositions = {
  ...shSetup,
  O2: { x: 390, y: 370 }, // reçoit en haut à droite → décalage côté aide
};

const shWing: AttackerPositions = {
  ...shSwing,
  O4: { x: 505, y: 235 }, // balle à l'aile droite → côté faible plonge ligne panier
};

const shDrive: AttackerPositions = {
  ...shWing,
  O4: { x: 405, y: 130 }, // O4 attaque la ligne de fond → aide + rotation
};

const shKick: AttackerPositions = {
  ...shDrive,
  O3: { x: 80, y: 175 },  // kick-out côté faible → closeout
};

const SHELL_DRILL_4V4: Template = {
  id: 'drill-shell-4v4',
  name: 'Drill — Shell Drill (aide & rotation)',
  tags: ['drill', 'defense', 'aide', 'rotation'],
  description:
    "Exercice fondamental de défense collective homme-à-homme : circulation de balle extérieure pour " +
    "travailler le côté aide (ligne de panier), puis drive ligne de fond déclenchant l'aide et le closeout.",
  hideDefenseOnLoad: false,
  defenseSystem: 'man',
  defenseInitial: parkedDef(shSetup),
  steps: [
    { label: 'Setup Shell — 4 extérieurs + ancre', off: shSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'Passe O1 → O2 : toute la défense saute vers la balle',
      off: shSwing,
      ballCarrier: 'O2',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O2', from: shSetup.O1, to: shSwing.O2 } as Annotation,
      ],
    },
    {
      label: 'Passe O2 → O4 à l’aile : côté faible en ligne de panier',
      off: shWing,
      ballCarrier: 'O4',
      annotations: [
        { type: 'pass', fromId: 'O2', toId: 'O4', from: shSwing.O2, to: shWing.O4 } as Annotation,
      ],
    },
    {
      label: 'Drive baseline d’O4 : aide intérieure et rotation',
      off: shDrive,
      ballCarrier: 'O4',
      annotations: [
        { type: 'dribble', fromId: 'O4', toId: null, from: shWing.O4, to: shDrive.O4 } as Annotation,
      ],
    },
    {
      label: 'Kick-out côté faible O4 → O3 : closeout contrôlé',
      off: shKick,
      ballCarrier: 'O3',
      annotations: [
        { type: 'pass', fromId: 'O4', toId: 'O3', from: shDrive.O4, to: shKick.O3 } as Annotation,
        { type: 'cut', fromId: 'O3', toId: null, from: shDrive.O3, to: shKick.O3 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// Give & Go + Fill — passe et va avec remplacement
// ============================================================
const ggStart: AttackerPositions = {
  O1: { x: 300, y: 390 }, // meneur en tête
  O2: { x: 485, y: 280 }, // aile droite
  O3: { x: 115, y: 280 }, // aile gauche (futur fill)
  O4: { x: 75, y: 120 },  // coin gauche
  O5: { x: 525, y: 120 }, // coin droit
};

const ggPass: AttackerPositions = {
  ...ggStart,
  O1: { x: 365, y: 265 }, // O1 passe à O2 et attaque son défenseur en coupe panier
};

const ggCut: AttackerPositions = {
  ...ggPass,
  O1: { x: 325, y: 125 }, // O1 reçoit la passe à rebond près du cercle
  O3: { x: 285, y: 385 }, // O3 remonte combler le poste axial (fill)
  O4: { x: 115, y: 265 }, // O4 lève à l'aile gauche
};

const GIVE_AND_GO_DRILL: Template = {
  id: 'drill-give-and-go',
  name: 'Drill — Give & Go + Fill',
  tags: ['drill', 'cut', 'tir', 'motion'],
  description:
    "Fondamental du jeu sans ballon : passe à l'aile, feinte d'appel puis coupe tranchante vers le " +
    "panier pour recevoir la passe à rebond, pendant que les joueurs côté faible remplacent (fill).",
  hideDefenseOnLoad: true,
  defenseInitial: parkedDef(ggStart),
  steps: [
    { label: 'Setup 5 spots (Give & Go)', off: ggStart, ballCarrier: 'O1', annotations: [] },
    {
      label: 'Passe O1 → O2 puis amorce de coupe',
      off: ggPass,
      ballCarrier: 'O2',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O2', from: ggStart.O1, to: ggStart.O2 } as Annotation,
        { type: 'cut', fromId: 'O1', toId: null, from: ggStart.O1, to: ggPass.O1 } as Annotation,
      ],
    },
    {
      label: 'Coupe panier O1 + passe à rebond O2 → O1 + fill',
      off: ggCut,
      ballCarrier: 'O1',
      annotations: [
        { type: 'cut', fromId: 'O1', toId: null, from: ggPass.O1, to: ggCut.O1 } as Annotation,
        { type: 'pass', fromId: 'O2', toId: 'O1', from: ggPass.O2, to: ggCut.O1 } as Annotation,
        { type: 'cut', fromId: 'O3', toId: null, from: ggPass.O3, to: ggCut.O3 } as Annotation,
        { type: 'cut', fromId: 'O4', toId: null, from: ggPass.O4, to: ggCut.O4 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// Closeout & Drive — lecture défenseur + aide côté faible
// ============================================================
const cdStart: AttackerPositions = {
  O1: { x: 300, y: 390 }, // passeur en tête
  O2: { x: 485, y: 275 }, // attaquant aile droite (reçoit le closeout)
  O3: { x: 115, y: 275 }, // attaquant aile gauche (kick-out)
  O4: { x: 75, y: 120 },  // coin gauche
  O5: { x: 245, y: 125 }, // dunker spot opposé
};

const cdCloseout: AttackerPositions = {
  ...cdStart,
  O2: { x: 485, y: 270 }, // reçoit la passe → le défenseur ferme en closeout !
};

const cdDrive: AttackerPositions = {
  ...cdCloseout,
  O2: { x: 380, y: 175 }, // O2 attaque le closeout (drive ligne de fond / milieu)
};

const cdKick: AttackerPositions = {
  ...cdDrive,
  O3: { x: 115, y: 270 }, // kick-out sur aide côté faible → 2e closeout !
};

const CLOSEOUT_DRIVE_DRILL: Template = {
  id: 'drill-closeout-drive',
  name: 'Drill — Closeout & Drive (aide)',
  tags: ['drill', 'defense', 'closeout', 'drive'],
  description:
    "Travail du closeout contrôlé et de la lecture attaque/défense : passe à l'aile, fermeture rapide " +
    "en freinant les derniers pas, attaque du closeout puis kick-out vers un second closeout.",
  hideDefenseOnLoad: false,
  defenseSystem: 'man',
  defenseInitial: parkedDef(cdStart),
  steps: [
    { label: 'Setup Closeout & Drive', off: cdStart, ballCarrier: 'O1', annotations: [] },
    {
      label: 'Passe O1 → O2 : premier closeout contrôlé',
      off: cdCloseout,
      ballCarrier: 'O2',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O2', from: cdStart.O1, to: cdCloseout.O2 } as Annotation,
      ],
    },
    {
      label: 'O2 attaque le closeout, l’aide ferme la raquette',
      off: cdDrive,
      ballCarrier: 'O2',
      annotations: [
        { type: 'dribble', fromId: 'O2', toId: null, from: cdCloseout.O2, to: cdDrive.O2 } as Annotation,
      ],
    },
    {
      label: 'Kick-out O2 → O3 : second closeout côté opposé',
      off: cdKick,
      ballCarrier: 'O3',
      annotations: [
        { type: 'pass', fromId: 'O2', toId: 'O3', from: cdDrive.O2, to: cdKick.O3 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 5-Spot Shooting — rotation tir extérieur sur les 5 spots
// ============================================================
const fsStart: AttackerPositions = {
  O1: { x: 300, y: 120 }, // passeur / rebondeur sous le cercle
  O2: { x: 540, y: 115 }, // tireur spot 1 (coin droit)
  O3: { x: 485, y: 275 }, // file d'attente spot 2 (aile droite)
  O4: { x: 300, y: 385 }, // spot 3 (tête de raquette)
  O5: { x: 115, y: 275 }, // spot 4 (aile gauche)
};

const fsSpot1: AttackerPositions = {
  ...fsStart,
  O2: { x: 540, y: 110 }, // catch-and-shoot coin droit
};

const fsSpot2: AttackerPositions = {
  ...fsSpot1,
  O2: { x: 485, y: 275 }, // O2 tourne vers le spot 2 (aile droite)
  O3: { x: 385, y: 355 }, // rotation des joueurs d'un spot
  O4: { x: 205, y: 355 },
  O5: { x: 75, y: 145 },
};

const fsSpot3: AttackerPositions = {
  ...fsSpot2,
  O2: { x: 480, y: 270 }, // passe O1 → O2 au spot 2 pour le 2e tir enchaîné
};

const FIVE_SPOT_SHOOTING_DRILL: Template = {
  id: 'drill-5spot-shooting',
  name: 'Drill — 5-Spot Shooting (3pts)',
  tags: ['drill', 'tir', 'shooter'],
  description:
    "Atelier de tir extérieur sur les 5 spots (2 coins, 2 ailes, axe) : passeur sous le panier, " +
    "enchaînement catch-and-shoot puis rotation immédiate d'un spot autour de la ligne à 3 points.",
  hideDefenseOnLoad: true,
  defenseInitial: parkedDef(fsStart),
  steps: [
    { label: 'Setup 5-Spot Shooting (passeur au cercle)', off: fsStart, ballCarrier: 'O1', annotations: [] },
    {
      label: 'Passe O1 → O2 : catch-and-shoot spot 1 (coin)',
      off: fsSpot1,
      ballCarrier: 'O2',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O2', from: fsStart.O1, to: fsSpot1.O2 } as Annotation,
      ],
    },
    {
      label: 'Rotation d’un cran autour de l’arc à 3 points',
      off: fsSpot2,
      ballCarrier: 'O1',
      annotations: [
        { type: 'pass', fromId: 'O2', toId: 'O1', from: fsSpot1.O2, to: fsSpot2.O1 } as Annotation,
        { type: 'cut', fromId: 'O2', toId: null, from: fsSpot1.O2, to: fsSpot2.O2 } as Annotation,
        { type: 'cut', fromId: 'O3', toId: null, from: fsSpot1.O3, to: fsSpot2.O3 } as Annotation,
        { type: 'cut', fromId: 'O4', toId: null, from: fsSpot1.O4, to: fsSpot2.O4 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: fsSpot1.O5, to: fsSpot2.O5 } as Annotation,
      ],
    },
    {
      label: 'Passe O1 → O2 : catch-and-shoot spot 2 (aile)',
      off: fsSpot3,
      ballCarrier: 'O2',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O2', from: fsSpot2.O1, to: fsSpot3.O2 } as Annotation,
      ],
    },
  ],
};

export const DRILL_SCENARIOS: Template[] = [
  PHILADELPHIA_DRILL,
  THREE_MAN_WEAVE_DRILL,
  SHELL_DRILL_4V4,
  GIVE_AND_GO_DRILL,
  CLOSEOUT_DRIVE_DRILL,
  FIVE_SPOT_SHOOTING_DRILL,
];
