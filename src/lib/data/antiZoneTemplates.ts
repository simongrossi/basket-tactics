// Templates d'attaque de zone (anti-zone offense).
//
// 3 systèmes de référence niveau lycée/NCAA/FIBA, conçus comme briques
// pédagogiques pour enseigner les principes anti-zone :
//
//  - Surcharge vs 2-3        : overload côté fort + entrée short corner,
//                              lectures en cascade (corner → renversement)
//  - Flash high post vs 2-3  : flash au nail (cœur mou de la 2-3) + high-low
//  - Renversement vs 1-3-1   : ball reversal express + entrée short corner
//                              (le trou structurel de la 1-3-1)
//
// Chaque template active automatiquement la défense de zone correspondante
// au chargement (`defenseSystem` + `zoneType`), et porte ses lectures sous
// forme de `scenarioBranches` — y compris une lecture MULTI-NIVEAUX
// (sous-branche) sur la surcharge, pour enseigner les décisions en cascade.

import type { AttackerPositions, Annotation } from '../types';
import type { Template } from './templates';
import { getZoneInitialPositions } from './zones';

// ============================================================
// 1. SURCHARGE vs ZONE 2-3 (overload)
// ============================================================
//
// Principe : placer 4 attaquants du même côté (aile + corner + short
// corner + slot) face aux 3 défenseurs du côté fort de la 2-3. Quelqu'un
// est forcément ouvert. L'entrée se fait au short corner — la zone
// morte derrière le low defender et devant le pivot.
//
// Lecture en cascade (multi-niveaux) :
//   entrée short corner → si le low sort → corner → si fermé → renversement
// ------------------------------------------------------------

const ovSetup: AttackerPositions = {
  O1: { x: 300, y: 390 },  // top of key
  O2: { x: 480, y: 270 },  // aile droite (côté surcharge)
  O3: { x: 540, y: 90 },   // corner droit
  O4: { x: 140, y: 280 },  // aile gauche (soupape de renversement)
  O5: { x: 225, y: 110 },  // poste bas gauche → flashera côté fort
};

const ovCross: AttackerPositions = {
  ...ovSetup,
  O5: { x: 330, y: 78 },   // traverse la raquette le long de la baseline
};

const ovFlash: AttackerPositions = {
  ...ovSetup,
  O5: { x: 430, y: 60 },   // short corner droit : le trou de la 2-3
};

const ovShot: AttackerPositions = {
  ...ovFlash,
  O5: { x: 410, y: 62 },   // monte vers le panier pour le tir baseline
};

const ANTI_ZONE_OVERLOAD_23: Template = {
  id: 'az-overload-23',
  name: 'Anti-zone 2-3 — Surcharge',
  tags: ['anti-zone', 'zone', 'overload', 'lecture'],
  description:
    "Surcharge du côté fort contre la zone 2-3 : 4 attaquants à droite face à 3 défenseurs. " +
    "O5 flash au short corner (la zone morte de la 2-3), reçoit et tire. " +
    "Lectures en cascade : si le low sort → corner O3 ; si le corner est fermé → renversement O4.",
  defenseSystem: 'zone',
  zoneType: 'zone-2-3',
  defenseInitial: getZoneInitialPositions('zone-2-3'),
  scriptedActions: [
    {
      kind: 'offensive',
      id: 'az-ov-1',
      type: 'pass',
      params: { from: 'O1', to: 'O2' },
      label: 'Engager la zone côté fort',
    },
    {
      kind: 'offensive',
      id: 'az-ov-2',
      type: 'flash-cut',
      params: { cutter: 'O5', targetZone: 'short-corner-right' },
      label: 'O5 flash short corner',
    },
    {
      kind: 'offensive',
      id: 'az-ov-3',
      type: 'pass',
      params: { from: 'O2', to: 'O5' },
      label: 'Entrée short corner',
    },
    {
      kind: 'offensive',
      id: 'az-ov-4',
      type: 'shoot',
      params: { shooter: 'O5' },
      label: 'Tir baseline',
    },
  ],
  scenarioBranches: [
    {
      id: 'az-ov-b1',
      label: 'Si le low sort sur le short corner',
      divergeAfterActionId: 'az-ov-3',
      actions: [
        {
          kind: 'offensive',
          id: 'az-ov-b1-1',
          type: 'kick-out',
          params: { from: 'O5', to: 'O3' },
          label: 'Kick-out corner (laissé libre)',
        },
        {
          kind: 'offensive',
          id: 'az-ov-b1-2',
          type: 'shoot',
          params: { shooter: 'O3' },
          label: 'Tir 3pts corner',
        },
      ],
    },
    {
      id: 'az-ov-b2',
      label: 'Si la zone ferme le corner',
      divergeAfterActionId: 'az-ov-b1-1',
      parentBranchId: 'az-ov-b1',
      actions: [
        {
          kind: 'offensive',
          id: 'az-ov-b2-1',
          type: 'pass',
          params: { from: 'O3', to: 'O4' },
          label: 'Skip pass — renversement côté faible',
        },
        {
          kind: 'offensive',
          id: 'az-ov-b2-2',
          type: 'shoot',
          params: { shooter: 'O4' },
          label: 'Tir ouvert côté faible',
        },
      ],
    },
  ],
  steps: [
    {
      label: 'Setup — surcharge à droite',
      off: ovSetup,
      ballCarrier: 'O1',
      annotations: [],
    },
    {
      label: 'O1 → O2 : engager la zone côté fort',
      off: ovSetup,
      ballCarrier: 'O2',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O2', from: ovSetup.O1, to: ovSetup.O2 } as Annotation,
      ],
    },
    {
      label: 'O5 traverse la raquette (baseline)',
      off: ovCross,
      ballCarrier: 'O2',
      annotations: [
        { type: 'cut', fromId: 'O5', toId: null, from: ovSetup.O5, to: ovCross.O5 } as Annotation,
      ],
    },
    {
      label: 'O5 flash au short corner (trou de la 2-3)',
      off: ovFlash,
      ballCarrier: 'O2',
      annotations: [
        { type: 'cut', fromId: 'O5', toId: null, from: ovCross.O5, to: ovFlash.O5 } as Annotation,
      ],
    },
    {
      label: 'Entrée O2 → O5 au short corner',
      off: ovFlash,
      ballCarrier: 'O5',
      annotations: [
        { type: 'pass', fromId: 'O2', toId: 'O5', from: ovFlash.O2, to: ovFlash.O5 } as Annotation,
      ],
    },
    {
      label: 'O5 tire de la baseline',
      off: ovShot,
      ballCarrier: 'O5',
      annotations: [
        { type: 'cut', fromId: 'O5', toId: null, from: ovFlash.O5, to: ovShot.O5 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 2. FLASH HIGH POST vs ZONE 2-3
// ============================================================
//
// Principe : la ligne des lancers francs est LE point faible structurel
// de la 2-3 — entre les deux gardes et devant le pivot. O5 flash au nail,
// reçoit, et joue le high-low avec O4 qui scelle derrière la zone.
// ------------------------------------------------------------

const hpSetup: AttackerPositions = {
  O1: { x: 300, y: 390 },  // top of key
  O2: { x: 130, y: 280 },  // aile gauche
  O3: { x: 470, y: 280 },  // aile droite
  O4: { x: 230, y: 105 },  // poste bas gauche (futur plongeur high-low)
  O5: { x: 370, y: 105 },  // poste bas droit → flashera au nail
};

const hpFlash: AttackerPositions = {
  ...hpSetup,
  O5: { x: 300, y: 240 },  // nail : cœur mou de la 2-3
};

const hpDive: AttackerPositions = {
  ...hpFlash,
  O4: { x: 255, y: 90 },   // O4 plonge et scelle sous le cercle
};

const ANTI_ZONE_HIGHPOST_23: Template = {
  id: 'az-highpost-23',
  name: 'Anti-zone 2-3 — Flash high post',
  tags: ['anti-zone', 'zone', 'high-post', 'lecture'],
  description:
    "Attaque du cœur de la zone 2-3 : O5 flash à la ligne des lancers francs (entre les deux " +
    "gardes, devant le pivot), reçoit, et joue le high-low avec O4 qui plonge derrière la zone. " +
    "Lectures : si le pivot reste bas → tir mi-distance ; si les gardes pincent → kick-out 3pts.",
  defenseSystem: 'zone',
  zoneType: 'zone-2-3',
  defenseInitial: getZoneInitialPositions('zone-2-3'),
  scriptedActions: [
    {
      kind: 'offensive',
      id: 'az-hp-1',
      type: 'flash-cut',
      params: { cutter: 'O5', targetZone: 'nail' },
      label: 'O5 flash au nail',
    },
    {
      kind: 'offensive',
      id: 'az-hp-2',
      type: 'pass',
      params: { from: 'O1', to: 'O5' },
      label: 'Entrée au high post',
    },
    {
      kind: 'offensive',
      id: 'az-hp-3',
      type: 'high-low-action',
      params: { from: 'O5', to: 'O4' },
      label: 'High-low vers le plongeur',
    },
    {
      kind: 'offensive',
      id: 'az-hp-4',
      type: 'shoot',
      params: { shooter: 'O4' },
      label: 'Finition au cercle',
    },
  ],
  scenarioBranches: [
    {
      id: 'az-hp-b1',
      label: 'Si le pivot reste bas',
      divergeAfterActionId: 'az-hp-2',
      actions: [
        {
          kind: 'offensive',
          id: 'az-hp-b1-1',
          type: 'shoot',
          params: { shooter: 'O5' },
          label: 'Tir mi-distance du nail',
        },
      ],
    },
    {
      id: 'az-hp-b2',
      label: 'Si les gardes pincent sur le flash',
      divergeAfterActionId: 'az-hp-2',
      actions: [
        {
          kind: 'offensive',
          id: 'az-hp-b2-1',
          type: 'kick-out',
          params: { from: 'O5', to: 'O3' },
          label: "Kick-out vers l'aile libérée",
        },
        {
          kind: 'offensive',
          id: 'az-hp-b2-2',
          type: 'shoot',
          params: { shooter: 'O3' },
          label: 'Tir 3pts aile',
        },
      ],
    },
  ],
  steps: [
    {
      label: 'Setup — 2 ailes, 2 postes bas',
      off: hpSetup,
      ballCarrier: 'O1',
      annotations: [],
    },
    {
      label: 'O5 flash au nail (cœur de la 2-3)',
      off: hpFlash,
      ballCarrier: 'O1',
      annotations: [
        { type: 'cut', fromId: 'O5', toId: null, from: hpSetup.O5, to: hpFlash.O5 } as Annotation,
      ],
    },
    {
      label: 'Entrée O1 → O5 au high post',
      off: hpFlash,
      ballCarrier: 'O5',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O5', from: hpFlash.O1, to: hpFlash.O5 } as Annotation,
      ],
    },
    {
      label: 'O4 plonge — high-low O5 → O4',
      off: hpDive,
      ballCarrier: 'O4',
      annotations: [
        { type: 'cut', fromId: 'O4', toId: null, from: hpFlash.O4, to: hpDive.O4 } as Annotation,
        { type: 'pass', fromId: 'O5', toId: 'O4', from: hpDive.O5, to: hpDive.O4 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 3. RENVERSEMENT + SHORT CORNER vs ZONE 1-3-1
// ============================================================
//
// Principe : la 1-3-1 est forte sur l'axe et les ailes hautes, mais
// structurellement faible dans les corners et short corners (l'ancre
// seule couvre toute la baseline). Un renversement express force la
// ligne de 3 à traverser, et l'entrée au short corner met l'ancre
// dans un dilemme : sortir (panier ouvert derrière) ou rester (tir court).
// ------------------------------------------------------------

const scSetup: AttackerPositions = {
  O1: { x: 300, y: 455 },  // porteur, au-dessus du chasseur
  O2: { x: 470, y: 290 },  // aile droite
  O3: { x: 130, y: 290 },  // aile gauche (cible du renversement)
  O4: { x: 170, y: 60 },   // short corner gauche (occupe le trou)
  O5: { x: 300, y: 275 },  // high post, derrière le mid central
};

const scSwingMid: AttackerPositions = {
  ...scSetup,
};

const ANTI_ZONE_SHORTCORNER_131: Template = {
  id: 'az-shortcorner-131',
  name: 'Anti-zone 1-3-1 — Renversement short corner',
  tags: ['anti-zone', 'zone', 'short-corner', 'lecture'],
  description:
    "Attaque de la 1-3-1 par sa faiblesse structurelle : la baseline. Renversement express " +
    "O2 → O1 → O3 pour faire traverser la ligne de 3, puis entrée au short corner où l'ancre " +
    "est seule. Lectures : si l'ancre sort → O5 plonge au cercle ; si la ligne est coupée → high post.",
  defenseSystem: 'zone',
  zoneType: 'zone-1-3-1',
  defenseInitial: getZoneInitialPositions('zone-1-3-1'),
  scriptedActions: [
    {
      kind: 'offensive',
      id: 'az-sc-1',
      type: 'pass',
      params: { from: 'O1', to: 'O2' },
      label: 'Engager à droite',
    },
    {
      kind: 'offensive',
      id: 'az-sc-2',
      type: 'ball-reversal',
      params: { chain: ['O2', 'O1', 'O3'] },
      label: 'Renversement express',
    },
    {
      kind: 'offensive',
      id: 'az-sc-3',
      type: 'pass',
      params: { from: 'O3', to: 'O4' },
      label: 'Entrée short corner',
    },
    {
      kind: 'offensive',
      id: 'az-sc-4',
      type: 'shoot',
      params: { shooter: 'O4' },
      label: 'Tir court baseline',
    },
  ],
  scenarioBranches: [
    {
      id: 'az-sc-b1',
      label: "Si l'ancre sort sur le short corner",
      divergeAfterActionId: 'az-sc-3',
      actions: [
        {
          kind: 'offensive',
          id: 'az-sc-b1-1',
          type: 'basket-cut',
          params: { cutter: 'O5' },
          label: "O5 plonge dans le dos de l'ancre",
        },
        {
          kind: 'offensive',
          id: 'az-sc-b1-2',
          type: 'pass',
          params: { from: 'O4', to: 'O5' },
          label: 'Passe au plongeur',
        },
        {
          kind: 'offensive',
          id: 'az-sc-b1-3',
          type: 'shoot',
          params: { shooter: 'O5' },
          label: 'Layup',
        },
      ],
    },
    {
      id: 'az-sc-b2',
      label: 'Si la ligne short corner est coupée',
      divergeAfterActionId: 'az-sc-2',
      actions: [
        {
          kind: 'offensive',
          id: 'az-sc-b2-1',
          type: 'pass',
          params: { from: 'O3', to: 'O5' },
          label: 'Entrée au high post',
        },
        {
          kind: 'offensive',
          id: 'az-sc-b2-2',
          type: 'shoot',
          params: { shooter: 'O5' },
          label: 'Tir mi-distance',
        },
      ],
    },
  ],
  steps: [
    {
      label: 'Setup — coins occupés face à la 1-3-1',
      off: scSetup,
      ballCarrier: 'O1',
      annotations: [],
    },
    {
      label: 'O1 → O2 : engager à droite',
      off: scSetup,
      ballCarrier: 'O2',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O2', from: scSetup.O1, to: scSetup.O2 } as Annotation,
      ],
    },
    {
      label: 'Renversement : O2 → O1',
      off: scSwingMid,
      ballCarrier: 'O1',
      annotations: [
        { type: 'pass', fromId: 'O2', toId: 'O1', from: scSetup.O2, to: scSetup.O1 } as Annotation,
      ],
    },
    {
      label: 'Renversement : O1 → O3 (la zone traverse)',
      off: scSwingMid,
      ballCarrier: 'O3',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O3', from: scSetup.O1, to: scSetup.O3 } as Annotation,
      ],
    },
    {
      label: "Entrée O3 → O4 au short corner (dilemme de l'ancre)",
      off: scSwingMid,
      ballCarrier: 'O4',
      annotations: [
        { type: 'pass', fromId: 'O3', toId: 'O4', from: scSetup.O3, to: scSetup.O4 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 4. SCREEN THE ZONE vs ZONE 2-3
// ============================================================
//
// Principe : on pose un écran directement sur l'ailier bas de la 2-3
// (qui doit défendre le coin). Privé de son closeout, le tireur O3 se
// retrouve grand ouvert dans le coin fort ; si le pivot de la zone
// sort compenser, le poseur O4 roule seul sous le cercle.
// ------------------------------------------------------------

const szSetup: AttackerPositions = {
  O1: { x: 300, y: 390 }, // meneur en tête
  O2: { x: 480, y: 280 }, // aile droite
  O3: { x: 545, y: 115 }, // tireur au coin droit
  O4: { x: 395, y: 155 }, // poste 4 prêt à bloquer l'ailier bas de la zone
  O5: { x: 215, y: 135 }, // pivot côté faible (rebond / dunker spot)
};

const szPass: AttackerPositions = {
  ...szSetup,
  O4: { x: 455, y: 140 }, // O4 scelle l'ailier bas de la 2-3 vers l'intérieur
};

const szCorner: AttackerPositions = {
  ...szPass,
  O3: { x: 545, y: 100 }, // O3 s'ouvre au coin droit pour le catch-and-shoot
};

const szSeal: AttackerPositions = {
  ...szCorner,
  O4: { x: 385, y: 105 }, // O4 glisse vers le panier si le pivot sort aider
};

const ANTI_ZONE_SCREEN_23: Template = {
  id: 'az-screen-zone-23',
  name: 'Anti-zone 2-3 — Screen the zone',
  tags: ['anti-zone', 'zone', 'screen', 'shooter', 'lecture'],
  description:
    "Écran sur la zone 2-3 : O1 sert O2 à l'aile pendant qu'O4 bloque l'ailier bas de la 2-3 pour " +
    "libérer un tir à 3 points grand ouvert d'O3 dans le coin. Lectures : si le pivot sort → passe " +
    "intérieure à O4 ; si le côté fort ferme → renversement côté faible.",
  defenseSystem: 'zone',
  zoneType: 'zone-2-3',
  defenseInitial: getZoneInitialPositions('zone-2-3'),
  scriptedActions: [
    {
      kind: 'offensive',
      id: 'az-sz-1',
      type: 'pass',
      params: { from: 'O1', to: 'O2' },
      label: 'Passe à l’aile droite',
    },
    {
      kind: 'offensive',
      id: 'az-sz-2',
      type: 'pin-down',
      params: { screener: 'O4', cutter: 'O3' },
      label: 'O4 bloque l’ailier bas de la zone',
    },
    {
      kind: 'offensive',
      id: 'az-sz-3',
      type: 'pass',
      params: { from: 'O2', to: 'O3' },
      label: 'Passe coin ouvert O2 → O3',
    },
    {
      kind: 'offensive',
      id: 'az-sz-4',
      type: 'shoot',
      params: { shooter: 'O3' },
      label: 'Tir 3 points coin',
    },
  ],
  scenarioBranches: [
    {
      id: 'az-sz-b1',
      label: 'Si le pivot sort contester le coin',
      divergeAfterActionId: 'az-sz-3',
      actions: [
        {
          kind: 'offensive',
          id: 'az-sz-b1-1',
          type: 'basket-cut',
          params: { cutter: 'O4' },
          label: 'O4 scelle et plonge sous le cercle',
        },
        {
          kind: 'offensive',
          id: 'az-sz-b1-2',
          type: 'pass',
          params: { from: 'O3', to: 'O4' },
          label: 'Passe courte O3 → O4',
        },
        {
          kind: 'offensive',
          id: 'az-sz-b1-3',
          type: 'shoot',
          params: { shooter: 'O4' },
          label: 'Finition près du cercle',
        },
      ],
    },
    {
      id: 'az-sz-b2',
      label: 'Si le coin est coupé',
      divergeAfterActionId: 'az-sz-2',
      actions: [
        {
          kind: 'offensive',
          id: 'az-sz-b2-1',
          type: 'pass',
          params: { from: 'O2', to: 'O1' },
          label: 'Ressortie vers l’axe',
        },
        {
          kind: 'offensive',
          id: 'az-sz-b2-2',
          type: 'shoot',
          params: { shooter: 'O1' },
          label: 'Tir 3 points en rythme',
        },
      ],
    },
  ],
  steps: [
    {
      label: 'Setup — Screen the zone face à la 2-3',
      off: szSetup,
      ballCarrier: 'O1',
      annotations: [],
    },
    {
      label: 'O1 → O2, O4 bloque l’ailier bas de la zone',
      off: szPass,
      ballCarrier: 'O2',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O2', from: szSetup.O1, to: szSetup.O2 } as Annotation,
        { type: 'cut', fromId: 'O4', toId: null, from: szSetup.O4, to: szPass.O4 } as Annotation,
        { type: 'screen', fromId: 'O4', toId: null, from: szPass.O4, to: { x: szPass.O4.x + 18, y: szPass.O4.y } } as Annotation,
      ],
    },
    {
      label: 'Passe O2 → O3 grand ouvert dans le coin',
      off: szCorner,
      ballCarrier: 'O3',
      annotations: [
        { type: 'pass', fromId: 'O2', toId: 'O3', from: szPass.O2, to: szCorner.O3 } as Annotation,
        { type: 'cut', fromId: 'O3', toId: null, from: szPass.O3, to: szCorner.O3 } as Annotation,
      ],
    },
    {
      label: 'O4 scelle vers le cercle (option passe intérieure)',
      off: szSeal,
      ballCarrier: 'O3',
      annotations: [
        { type: 'cut', fromId: 'O4', toId: null, from: szCorner.O4, to: szSeal.O4 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 5. ATTAQUE DE ZONE 3-2 — COINS & BASELINE
// ============================================================
//
// Principe : la zone 3-2 verrouille le périmètre haut (3 extérieurs)
// mais n'a que 2 défenseurs bas pour couvrir toute la ligne de fond et
// les deux coins. On étire les 2 bas avec deux joueurs dans les coins
// + un flash baseline d'O5 entre les deux intérieurs.
// ------------------------------------------------------------

const z32Setup: AttackerPositions = {
  O1: { x: 300, y: 395 }, // meneur en tête
  O2: { x: 485, y: 290 }, // aile droite
  O3: { x: 545, y: 110 }, // coin droit (point faible de la 3-2)
  O4: { x: 55, y: 110 },  // coin gauche (étire le 2e intérieur)
  O5: { x: 255, y: 145 }, // pivot côté faible → flasher au cœur de la baseline
};

const z32Wing: AttackerPositions = {
  ...z32Setup,
  O5: { x: 365, y: 115 }, // O5 glisse au short corner droit entre les 2 bas
};

const z32Corner: AttackerPositions = {
  ...z32Wing,
  O3: { x: 545, y: 95 },  // O3 reçoit dans le coin droit (force le bas droit à sortir)
  O5: { x: 380, y: 95 },  // O5 se place en appui court
};

const z32Feed: AttackerPositions = {
  ...z32Corner,
  O5: { x: 335, y: 95 },  // O5 reçoit seul face au panier
};

const ANTI_ZONE_OVERLOAD_32: Template = {
  id: 'az-overload-32',
  name: 'Anti-zone 3-2 — Coins & baseline',
  tags: ['anti-zone', 'zone', 'zone-3-2', 'overload', 'lecture'],
  description:
    "Exploitation de la faiblesse structurelle de la zone 3-2 : seulement 2 défenseurs en bas pour " +
    "tenir les deux coins et la raquette. Entrée dans le coin fort sur O3 pour faire sortir le bas droit, " +
    "puis passe intérieure sur O5 qui glisse baseline (ou skip vers O4 au coin opposé).",
  defenseSystem: 'zone',
  zoneType: 'zone-3-2',
  defenseInitial: getZoneInitialPositions('zone-3-2'),
  scriptedActions: [
    {
      kind: 'offensive',
      id: 'az-32-1',
      type: 'pass',
      params: { from: 'O1', to: 'O2' },
      label: 'Passe à l’aile droite',
    },
    {
      kind: 'offensive',
      id: 'az-32-2',
      type: 'pass',
      params: { from: 'O2', to: 'O3' },
      label: 'Entrée coin droit (étire la ligne basse)',
    },
    {
      kind: 'offensive',
      id: 'az-32-3',
      type: 'flash-cut',
      params: { cutter: 'O5', targetZone: 'short-corner-right' },
      label: 'O5 glisse baseline derrière le bas droit',
    },
    {
      kind: 'offensive',
      id: 'az-32-4',
      type: 'pass',
      params: { from: 'O3', to: 'O5' },
      label: 'Passe intérieure O3 → O5',
    },
    {
      kind: 'offensive',
      id: 'az-32-5',
      type: 'shoot',
      params: { shooter: 'O5' },
      label: 'Finition près du cercle',
    },
  ],
  scenarioBranches: [
    {
      id: 'az-32-b1',
      label: 'Si le 2e intérieur bas aide sur O5',
      divergeAfterActionId: 'az-32-4',
      actions: [
        {
          kind: 'offensive',
          id: 'az-32-b1-1',
          type: 'kick-out',
          params: { from: 'O5', to: 'O4' },
          label: 'Kick-out coin faible O5 → O4',
        },
        {
          kind: 'offensive',
          id: 'az-32-b1-2',
          type: 'shoot',
          params: { shooter: 'O4' },
          label: 'Tir 3pts coin opposé',
        },
      ],
    },
    {
      id: 'az-32-b2',
      label: 'Si le bas droit reste collé dans la raquette',
      divergeAfterActionId: 'az-32-2',
      actions: [
        {
          kind: 'offensive',
          id: 'az-32-b2-1',
          type: 'shoot',
          params: { shooter: 'O3' },
          label: 'Tir 3pts coin ouvert',
        },
      ],
    },
  ],
  steps: [
    {
      label: 'Setup — 2 coins occupés face à la 3-2',
      off: z32Setup,
      ballCarrier: 'O1',
      annotations: [],
    },
    {
      label: 'O1 → O2, O5 traverse vers la baseline droite',
      off: z32Wing,
      ballCarrier: 'O2',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O2', from: z32Setup.O1, to: z32Setup.O2 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: z32Setup.O5, to: z32Wing.O5 } as Annotation,
      ],
    },
    {
      label: 'Passe O2 → O3 dans le coin fort',
      off: z32Corner,
      ballCarrier: 'O3',
      annotations: [
        { type: 'pass', fromId: 'O2', toId: 'O3', from: z32Wing.O2, to: z32Corner.O3 } as Annotation,
        { type: 'cut', fromId: 'O3', toId: null, from: z32Wing.O3, to: z32Corner.O3 } as Annotation,
      ],
    },
    {
      label: 'Passe intérieure O3 → O5 dans le dos du bas droit',
      off: z32Feed,
      ballCarrier: 'O5',
      annotations: [
        { type: 'pass', fromId: 'O3', toId: 'O5', from: z32Corner.O3, to: z32Feed.O5 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: z32Corner.O5, to: z32Feed.O5 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 6. ATTAQUE DE ZONE MATCHUP — COUPES & ÉCRAN CÔTÉ FAIBLE
// ============================================================
//
// Principe : une zone matchup repose sur les passages de relais entre
// défenseurs. En combinant une coupe dans l'axe et un écran côté faible
// (screen away), on force deux relais simultanés pour créer un décalage.
// ------------------------------------------------------------

const zmSetup: AttackerPositions = {
  O1: { x: 300, y: 390 }, // meneur en tête
  O2: { x: 480, y: 280 }, // aile droite
  O3: { x: 120, y: 280 }, // aile gauche (futur tireur)
  O4: { x: 220, y: 180 }, // poste gauche (poseur du screen away)
  O5: { x: 380, y: 145 }, // poste bas droit
};

const zmEntry: AttackerPositions = {
  ...zmSetup,
  O1: { x: 215, y: 325 }, // O1 passe à O2 puis va poser un écran côté faible
  O5: { x: 310, y: 245 }, // O5 flash au nail (stresse les relais)
};

const zmScreen: AttackerPositions = {
  ...zmEntry,
  O1: { x: 165, y: 295 }, // O1 pose un écran flare / screen away pour O3
  O3: { x: 205, y: 365 }, // O3 ressort au sommet gauche libre de tout relais
};

const zmSwing: AttackerPositions = {
  ...zmScreen,
  O3: { x: 220, y: 370 }, // O2 renverse sur O3 ouvert à 3pts (ou entrée nail O5)
};

const ANTI_ZONE_MATCHUP_CUT: Template = {
  id: 'az-matchup-cut',
  name: 'Anti-zone Matchup — Écran & relais',
  tags: ['anti-zone', 'zone', 'matchup', 'off-ball', 'lecture'],
  description:
    "Attaque d'une zone matchup par surcharge des relais : passe à l'aile O2, flash simultané d'O5 " +
    "au poste haut et écran côté faible d'O1 pour O3 afin de provoquer une erreur de communication.",
  defenseSystem: 'zone',
  zoneType: 'zone-matchup',
  defenseInitial: getZoneInitialPositions('zone-matchup'),
  scriptedActions: [
    {
      kind: 'offensive',
      id: 'az-mu-1',
      type: 'pass',
      params: { from: 'O1', to: 'O2' },
      label: 'Passe à l’aile droite',
    },
    {
      kind: 'offensive',
      id: 'az-mu-2',
      type: 'flash-cut',
      params: { cutter: 'O5', targetZone: 'nail' },
      label: 'O5 flash au poste haut (fixe les relais)',
    },
    {
      kind: 'offensive',
      id: 'az-mu-3',
      type: 'flare-screen',
      params: { screener: 'O1', cutter: 'O3' },
      label: 'Écran côté faible O1 pour O3',
    },
    {
      kind: 'offensive',
      id: 'az-mu-4',
      type: 'pass',
      params: { from: 'O2', to: 'O3' },
      label: 'Renversement O2 → O3',
    },
    {
      kind: 'offensive',
      id: 'az-mu-5',
      type: 'shoot',
      params: { shooter: 'O3' },
      label: 'Tir ouvert à 3 points',
    },
  ],
  scenarioBranches: [
    {
      id: 'az-mu-b1',
      label: 'Si la matchup sort sur O3 et ouvre le nail',
      divergeAfterActionId: 'az-mu-2',
      actions: [
        {
          kind: 'offensive',
          id: 'az-mu-b1-1',
          type: 'pass',
          params: { from: 'O2', to: 'O5' },
          label: 'Entrée au poste haut O2 → O5',
        },
        {
          kind: 'offensive',
          id: 'az-mu-b1-2',
          type: 'shoot',
          params: { shooter: 'O5' },
          label: 'Tir mi-distance au nail',
        },
      ],
    },
  ],
  steps: [
    {
      label: 'Setup face à la zone Matchup',
      off: zmSetup,
      ballCarrier: 'O1',
      annotations: [],
    },
    {
      label: 'O1 → O2, O5 flash au nail, O1 glisse côté faible',
      off: zmEntry,
      ballCarrier: 'O2',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O2', from: zmSetup.O1, to: zmSetup.O2 } as Annotation,
        { type: 'cut', fromId: 'O1', toId: null, from: zmSetup.O1, to: zmEntry.O1 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: zmSetup.O5, to: zmEntry.O5 } as Annotation,
      ],
    },
    {
      label: 'Écran côté faible d’O1 pour libérer O3',
      off: zmScreen,
      ballCarrier: 'O2',
      annotations: [
        { type: 'cut', fromId: 'O1', toId: null, from: zmEntry.O1, to: zmScreen.O1 } as Annotation,
        { type: 'screen', fromId: 'O1', toId: null, from: zmScreen.O1, to: { x: zmScreen.O1.x - 16, y: zmScreen.O1.y + 8 } } as Annotation,
        { type: 'cut', fromId: 'O3', toId: null, from: zmEntry.O3, to: zmScreen.O3 } as Annotation,
      ],
    },
    {
      label: 'Skip pass O2 → O3 en retard de relais',
      off: zmSwing,
      ballCarrier: 'O3',
      annotations: [
        { type: 'pass', fromId: 'O2', toId: 'O3', from: zmScreen.O2, to: zmSwing.O3 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 7. ATTAQUE DE ZONE 2-3 — RUNNER BASELINE (SURCHARGE CONTINUE)
// ============================================================
//
// Principe : un « runner » dédié (O3) court en continu d'un coin à
// l'autre le long de la ligne de fond, derrière la ligne de 3 de la
// 2-3, pour créer instantanément une surcharge 4c3 sur l'aile du
// ballon à chaque renversement.
// ------------------------------------------------------------

const rnSetup: AttackerPositions = {
  O1: { x: 300, y: 390 }, // meneur en tête
  O2: { x: 480, y: 280 }, // aile droite
  O3: { x: 95, y: 80 },   // runner ligne de fond (démarre côté gauche)
  O4: { x: 120, y: 280 }, // aile gauche
  O5: { x: 300, y: 225 }, // pivot au high post (nail)
};

const rnCross1: AttackerPositions = {
  ...rnSetup,
  O3: { x: 255, y: 55 },  // O3 glisse le long de la baseline derrière la zone
};

const rnCross2: AttackerPositions = {
  ...rnCross1,
  O3: { x: 430, y: 58 },  // O3 poursuit sa course vers le coin fort droit
};

const rnCorner: AttackerPositions = {
  ...rnCross2,
  O3: { x: 545, y: 85 },  // O3 arrive libre au coin droit (surcharge côté fort !)
};

const ANTI_ZONE_RUNNER_23: Template = {
  id: 'az-runner-23',
  name: 'Anti-zone 2-3 — Runner baseline',
  tags: ['anti-zone', 'zone', 'baseline', 'shooter', 'lecture'],
  description:
    "Attaque « Baseline Runner » contre la zone 2-3 : le tireur O3 traverse la ligne de fond derrière " +
    "le dos de la zone pour surgir au coin fort. Lectures : si le bas droit suit → passe au nail O5 ; " +
    "si le coin est libre → tir à 3 points ouvert.",
  defenseSystem: 'zone',
  zoneType: 'zone-2-3',
  defenseInitial: getZoneInitialPositions('zone-2-3'),
  scriptedActions: [
    {
      kind: 'offensive',
      id: 'az-rn-1',
      type: 'pass',
      params: { from: 'O1', to: 'O2' },
      label: 'Passe à l’aile droite',
    },
    {
      kind: 'offensive',
      id: 'az-rn-2',
      type: 'flash-cut',
      params: { cutter: 'O3', targetZone: 'corner-right' },
      label: 'Runner O3 traverse la baseline vers le coin fort',
    },
    {
      kind: 'offensive',
      id: 'az-rn-3',
      type: 'pass',
      params: { from: 'O2', to: 'O3' },
      label: 'Passe coin O2 → O3',
    },
    {
      kind: 'offensive',
      id: 'az-rn-4',
      type: 'shoot',
      params: { shooter: 'O3' },
      label: 'Tir 3pts coin',
    },
  ],
  scenarioBranches: [
    {
      id: 'az-rn-b1',
      label: 'Si le bas droit ferme le coin sur O3',
      divergeAfterActionId: 'az-rn-2',
      actions: [
        {
          kind: 'offensive',
          id: 'az-rn-b1-1',
          type: 'pass',
          params: { from: 'O2', to: 'O5' },
          label: 'Entrée au nail O2 → O5',
        },
        {
          kind: 'offensive',
          id: 'az-rn-b1-2',
          type: 'shoot',
          params: { shooter: 'O5' },
          label: 'Tir mi-distance au poste haut',
        },
      ],
    },
  ],
  steps: [
    { label: 'Setup Runner baseline face à la 2-3', off: rnSetup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'O1 → O2, O3 lance sa course baseline',
      off: rnCross1,
      ballCarrier: 'O2',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O2', from: rnSetup.O1, to: rnSetup.O2 } as Annotation,
        { type: 'cut', fromId: 'O3', toId: null, from: rnSetup.O3, to: rnCross1.O3 } as Annotation,
      ],
    },
    {
      label: 'O3 passe dans le dos du pivot vers le côté fort',
      off: rnCross2,
      ballCarrier: 'O2',
      annotations: [
        { type: 'cut', fromId: 'O3', toId: null, from: rnCross1.O3, to: rnCross2.O3 } as Annotation,
      ],
    },
    {
      label: 'O3 surgit au coin droit, passe O2 → O3 à 3pts',
      off: rnCorner,
      ballCarrier: 'O3',
      annotations: [
        { type: 'cut', fromId: 'O3', toId: null, from: rnCross2.O3, to: rnCorner.O3 } as Annotation,
        { type: 'pass', fromId: 'O2', toId: 'O3', from: rnCross2.O2, to: rnCorner.O3 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 8. ATTAQUE DE ZONE 2-1-2 — GAP DRIVE & HIGH-LOW
// ============================================================
//
// Principe : la zone 2-1-2 laisse un intervalle central entre les
// deux avants et un espace dans les coins. O1 pénètre le gap axial
// pour fixer le défenseur central, puis sert le dunker spot O5 ou
// ressort au coin libre O3.
// ------------------------------------------------------------

const g212Setup: AttackerPositions = {
  O1: { x: 300, y: 405 }, // meneur face à l'intervalle des 2 avants
  O2: { x: 115, y: 280 }, // aile gauche
  O3: { x: 540, y: 115 }, // coin droit (cible du kick-out)
  O4: { x: 480, y: 280 }, // aile droite
  O5: { x: 230, y: 115 }, // dunker spot gauche
};

const g212Split: AttackerPositions = {
  ...g212Setup,
  O1: { x: 300, y: 295 }, // O1 attaque l'intervalle (gap) entre les 2 avants de la 2-1-2
};

const g212Collapse: AttackerPositions = {
  ...g212Split,
  O1: { x: 325, y: 210 }, // O1 fixe le défenseur central de la 2-1-2
  O5: { x: 245, y: 95 },  // O5 se rend disponible au dunker spot
};

const g212Kick: AttackerPositions = {
  ...g212Collapse,
  O3: { x: 545, y: 105 }, // kick-out vers O3 grand ouvert au coin droit !
};

const ANTI_ZONE_GAP_212: Template = {
  id: 'az-gap-212',
  name: 'Anti-zone 2-1-2 — Gap Drive',
  tags: ['anti-zone', 'zone', 'zone-2-1-2', 'drive', 'lecture'],
  description:
    "Attaque des intervalles (gaps) de la zone 2-1-2 : pénétration axiale d'O1 entre les deux avants " +
    "pour attirer le cœur de la zone, puis passe au coin droit O3 ou au dunker spot O5.",
  defenseSystem: 'zone',
  zoneType: 'zone-2-1-2',
  defenseInitial: getZoneInitialPositions('zone-2-1-2'),
  scriptedActions: [
    {
      kind: 'offensive',
      id: 'az-212-1',
      type: 'drive',
      params: { ballHandler: 'O1', side: 'axe' },
      label: 'O1 attaque le gap entre les 2 avants',
    },
    {
      kind: 'offensive',
      id: 'az-212-2',
      type: 'kick-out',
      params: { from: 'O1', to: 'O3' },
      label: 'Kick-out coin droit O1 → O3',
    },
    {
      kind: 'offensive',
      id: 'az-212-3',
      type: 'shoot',
      params: { shooter: 'O3' },
      label: 'Tir 3 points coin',
    },
  ],
  scenarioBranches: [
    {
      id: 'az-212-b1',
      label: 'Si les 2 bas ferment les coins (peinture ouverte)',
      divergeAfterActionId: 'az-212-1',
      actions: [
        {
          kind: 'offensive',
          id: 'az-212-b1-1',
          type: 'pass',
          params: { from: 'O1', to: 'O5' },
          label: 'Passe dunker spot O1 → O5',
        },
        {
          kind: 'offensive',
          id: 'az-212-b1-2',
          type: 'shoot',
          params: { shooter: 'O5' },
          label: 'Finition près du cercle',
        },
      ],
    },
  ],
  steps: [
    { label: 'Setup Gap Drive face à la 2-1-2', off: g212Setup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'O1 attaque le gap axial entre les deux avants',
      off: g212Split,
      ballCarrier: 'O1',
      annotations: [
        { type: 'dribble', fromId: 'O1', toId: null, from: g212Setup.O1, to: g212Split.O1 } as Annotation,
      ],
    },
    {
      label: 'O1 fixe le cœur de la zone, O5 au dunker spot',
      off: g212Collapse,
      ballCarrier: 'O1',
      annotations: [
        { type: 'dribble', fromId: 'O1', toId: null, from: g212Split.O1, to: g212Collapse.O1 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: g212Split.O5, to: g212Collapse.O5 } as Annotation,
      ],
    },
    {
      label: 'Kick-out O1 → O3 grand ouvert dans le coin',
      off: g212Kick,
      ballCarrier: 'O3',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O3', from: g212Collapse.O1, to: g212Kick.O3 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 9. ATTAQUE DE ZONE 1-3-1 — DOUBLE COIN (CORNER OVERLOAD)
// ============================================================
//
// Principe : l'ancre basse de la 1-3-1 doit couvrir à elle seule les
// deux coins. On place un tireur dans CHAQUE coin (O3 droite, O4 gauche),
// on engage à droite puis on enchaîne skip pass ou flash au poste haut.
// ------------------------------------------------------------

const c131Setup: AttackerPositions = {
  O1: { x: 300, y: 395 }, // meneur en tête
  O2: { x: 480, y: 280 }, // aile droite
  O3: { x: 545, y: 105 }, // tireur coin droit
  O4: { x: 55, y: 105 },  // tireur coin gauche (opposé à l'ancre !)
  O5: { x: 255, y: 225 }, // pivot au coude gauche (relais high post)
};

const c131Right: AttackerPositions = {
  ...c131Setup,
  O3: { x: 545, y: 90 },  // O3 attire l'ancre basse dans le coin droit
  O5: { x: 300, y: 235 }, // O5 flash plein axe au nail
};

const c131High: AttackerPositions = {
  ...c131Right,
  O5: { x: 300, y: 225 }, // O3 ressort à O5 au poste haut (l'ancre est coincée à droite !)
};

const c131Skip: AttackerPositions = {
  ...c131High,
  O4: { x: 55, y: 90 },   // passe laser O5 → O4 grand ouvert au coin gauche !
};

const ANTI_ZONE_CORNERS_131: Template = {
  id: 'az-corners-131',
  name: 'Anti-zone 1-3-1 — Double coin',
  tags: ['anti-zone', 'zone', 'zone-1-3-1', 'shooter', 'lecture'],
  description:
    "Exploitation directe du seul défenseur bas de la zone 1-3-1 : deux tireurs postés dans les deux " +
    "coins. On fixe l'ancre au coin droit O3, relais rapide au nail O5 puis passe au coin opposé O4.",
  defenseSystem: 'zone',
  zoneType: 'zone-1-3-1',
  defenseInitial: getZoneInitialPositions('zone-1-3-1'),
  scriptedActions: [
    {
      kind: 'offensive',
      id: 'az-c131-1',
      type: 'pass',
      params: { from: 'O1', to: 'O2' },
      label: 'Passe à l’aile droite',
    },
    {
      kind: 'offensive',
      id: 'az-c131-2',
      type: 'pass',
      params: { from: 'O2', to: 'O3' },
      label: 'Fixer l’ancre au coin droit',
    },
    {
      kind: 'offensive',
      id: 'az-c131-3',
      type: 'pass',
      params: { from: 'O3', to: 'O5' },
      label: 'Relais rapide au poste haut O5',
    },
    {
      kind: 'offensive',
      id: 'az-c131-4',
      type: 'kick-out',
      params: { from: 'O5', to: 'O4' },
      label: 'Skip pass au coin opposé O4',
    },
    {
      kind: 'offensive',
      id: 'az-c131-5',
      type: 'shoot',
      params: { shooter: 'O4' },
      label: 'Tir 3 points coin opposé',
    },
  ],
  scenarioBranches: [
    {
      id: 'az-c131-b1',
      label: "Si l'ancre reste au milieu (coin droit ouvert)",
      divergeAfterActionId: 'az-c131-2',
      actions: [
        {
          kind: 'offensive',
          id: 'az-c131-b1-1',
          type: 'shoot',
          params: { shooter: 'O3' },
          label: 'Tir immédiat 3pts coin droit',
        },
      ],
    },
  ],
  steps: [
    { label: 'Setup Double coin face à la 1-3-1', off: c131Setup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'O1 → O2 puis O3 pour aspirer l’ancre basse à droite',
      off: c131Right,
      ballCarrier: 'O3',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O3', from: c131Setup.O1, to: c131Right.O3 } as Annotation,
        { type: 'cut', fromId: 'O5', toId: null, from: c131Setup.O5, to: c131Right.O5 } as Annotation,
      ],
    },
    {
      label: 'Relais O3 → O5 au nail (l’ancre est piégée à droite)',
      off: c131High,
      ballCarrier: 'O5',
      annotations: [
        { type: 'pass', fromId: 'O3', toId: 'O5', from: c131Right.O3, to: c131High.O5 } as Annotation,
      ],
    },
    {
      label: 'Passe O5 → O4 grand ouvert au coin gauche',
      off: c131Skip,
      ballCarrier: 'O4',
      annotations: [
        { type: 'pass', fromId: 'O5', toId: 'O4', from: c131High.O5, to: c131Skip.O4 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// 10. ATTAQUE DE ZONE 3-2 — POSTE HAUT & HIGH-LOW
// ============================================================
//
// Principe : percer derrière le rideau de 3 extérieurs de la 3-2
// avec un flash d'O5 à la ligne des lancers francs, puis jouer le
// high-low sur O4 qui scelle l'un des deux seuls intérieurs bas.
// ------------------------------------------------------------

const h32Setup: AttackerPositions = {
  O1: { x: 300, y: 395 }, // meneur en tête
  O2: { x: 485, y: 275 }, // aile droite
  O3: { x: 115, y: 275 }, // aile gauche
  O4: { x: 225, y: 120 }, // poste bas gauche (futur plongeur high-low)
  O5: { x: 380, y: 125 }, // poste bas droit (va flasher au nail)
};

const h32Flash: AttackerPositions = {
  ...h32Setup,
  O5: { x: 305, y: 235 }, // O5 flash derrière les 3 extérieurs de la 3-2
};

const h32Seal: AttackerPositions = {
  ...h32Flash,
  O4: { x: 275, y: 100 }, // O4 scelle au cœur de la ligne de 2 défenseurs bas
};

const h32Lob: AttackerPositions = {
  ...h32Seal,
  O4: { x: 295, y: 95 },  // passe high-low O5 → O4 sous le cercle
};

const ANTI_ZONE_HIGHPOST_32: Template = {
  id: 'az-highpost-32',
  name: 'Anti-zone 3-2 — Poste haut & High-Low',
  tags: ['anti-zone', 'zone', 'zone-3-2', 'high-low', 'lecture'],
  description:
    "Attaque axiale contre la zone 3-2 : O5 flash derrière les 3 extérieurs à la ligne des lancers " +
    "francs, reçoit d'O1 puis sert O4 en high-low dans l'intervalle des deux seuls défenseurs bas.",
  defenseSystem: 'zone',
  zoneType: 'zone-3-2',
  defenseInitial: getZoneInitialPositions('zone-3-2'),
  scriptedActions: [
    {
      kind: 'offensive',
      id: 'az-h32-1',
      type: 'flash-cut',
      params: { cutter: 'O5', targetZone: 'nail' },
      label: 'O5 flash derrière la ligne de 3',
    },
    {
      kind: 'offensive',
      id: 'az-h32-2',
      type: 'pass',
      params: { from: 'O1', to: 'O5' },
      label: 'Entrée O1 → O5 au nail',
    },
    {
      kind: 'offensive',
      id: 'az-h32-3',
      type: 'high-low-action',
      params: { from: 'O5', to: 'O4' },
      label: 'Passe High-Low O5 → O4',
    },
    {
      kind: 'offensive',
      id: 'az-h32-4',
      type: 'shoot',
      params: { shooter: 'O4' },
      label: 'Finition au cercle',
    },
  ],
  scenarioBranches: [
    {
      id: 'az-h32-b1',
      label: 'Si les deux bas ferment sur O4',
      divergeAfterActionId: 'az-h32-2',
      actions: [
        {
          kind: 'offensive',
          id: 'az-h32-b1-1',
          type: 'shoot',
          params: { shooter: 'O5' },
          label: 'Tir ouvert ligne des lancers francs',
        },
      ],
    },
  ],
  steps: [
    { label: 'Setup High-Low face à la 3-2', off: h32Setup, ballCarrier: 'O1', annotations: [] },
    {
      label: 'O5 flash au nail derrière le rideau de 3',
      off: h32Flash,
      ballCarrier: 'O1',
      annotations: [
        { type: 'cut', fromId: 'O5', toId: null, from: h32Setup.O5, to: h32Flash.O5 } as Annotation,
      ],
    },
    {
      label: 'Entrée O1 → O5, O4 scelle au cœur de la ligne basse',
      off: h32Seal,
      ballCarrier: 'O5',
      annotations: [
        { type: 'pass', fromId: 'O1', toId: 'O5', from: h32Flash.O1, to: h32Seal.O5 } as Annotation,
        { type: 'cut', fromId: 'O4', toId: null, from: h32Flash.O4, to: h32Seal.O4 } as Annotation,
      ],
    },
    {
      label: 'Passe High-Low O5 → O4 pour layup',
      off: h32Lob,
      ballCarrier: 'O4',
      annotations: [
        { type: 'pass', fromId: 'O5', toId: 'O4', from: h32Seal.O5, to: h32Lob.O4 } as Annotation,
      ],
    },
  ],
};

// ============================================================
// EXPORT
// ============================================================

export const ANTI_ZONE_TEMPLATES: Template[] = [
  ANTI_ZONE_OVERLOAD_23,
  ANTI_ZONE_HIGHPOST_23,
  ANTI_ZONE_SHORTCORNER_131,
  ANTI_ZONE_SCREEN_23,
  ANTI_ZONE_OVERLOAD_32,
  ANTI_ZONE_MATCHUP_CUT,
  ANTI_ZONE_RUNNER_23,
  ANTI_ZONE_GAP_212,
  ANTI_ZONE_CORNERS_131,
  ANTI_ZONE_HIGHPOST_32,
];
