import type { AppState, DefenderRules } from '../types';

export interface DefensePreset {
  id: string;
  name: string;
  description: string;
  /** Patch appliqué sur l'AppState. Les `rules` sont mergées par défenseur. */
  patch: Partial<AppState> & { rules?: Partial<DefenderRules> };
}

const DROP_COVERAGE: DefensePreset = {
  id: 'drop-coverage',
  name: 'Drop coverage',
  description: 'Pivot recule en couverture, extérieurs over sur les écrans, aide raquette.',
  patch: {
    defenseSystem: 'man',
    screenRule: 'drop',
    dropDepth: 'medium',
    offBallScreenRule: 'over',
    defenseDistance: 40,
    defenseMaxSpeed: 110,
    triggers: { drive: true, post: true, paint: true },
    rules: {
      D1: { helpPct: 25, priority: 'man', vsCarrier: 'coller', screenNav: 'over' },
      D2: { helpPct: 50, priority: 'paint', vsCarrier: 'coller', screenNav: 'over' },
      D3: { helpPct: 50, priority: 'paint', vsCarrier: 'coller', screenNav: 'over' },
      D4: { helpPct: 75, priority: 'paint', vsCarrier: 'bumper', screenNav: 'drop' },
      D5: { helpPct: 85, priority: 'paint', vsCarrier: 'reculer', screenNav: 'drop' },
    },
  },
};

const SWITCH_ALL: DefensePreset = {
  id: 'switch-all',
  name: 'Switch tout',
  description: 'Tous les défenseurs switchent sur écran (porteur ET non-porteur). Aide réduite.',
  patch: {
    defenseSystem: 'man',
    screenRule: 'switch',
    offBallScreenRule: 'switch',
    defenseDistance: 40,
    defenseMaxSpeed: 130,
    triggers: { drive: false, post: false, paint: true },
    rules: {
      D1: { helpPct: 20, priority: 'man', vsCarrier: 'coller', screenNav: 'switch' },
      D2: { helpPct: 25, priority: 'man', vsCarrier: 'coller', screenNav: 'switch' },
      D3: { helpPct: 25, priority: 'man', vsCarrier: 'coller', screenNav: 'switch' },
      D4: { helpPct: 30, priority: 'man', vsCarrier: 'coller', screenNav: 'switch' },
      D5: { helpPct: 35, priority: 'paint', vsCarrier: 'contester', screenNav: 'switch' },
    },
  },
};

const PAINT_PROTECTION: DefensePreset = {
  id: 'paint-protection',
  name: 'Fond de raquette',
  description: 'Priorité absolue à la protection raquette : under sur écrans, gros sag weak-side.',
  patch: {
    defenseSystem: 'man',
    screenRule: 'under',
    offBallScreenRule: 'under',
    defenseDistance: 50,
    defenseMaxSpeed: 110,
    triggers: { drive: true, post: true, paint: true },
    rules: {
      D1: { helpPct: 60, priority: 'paint', vsCarrier: 'reculer', screenNav: 'under' },
      D2: { helpPct: 70, priority: 'paint', vsCarrier: 'reculer', screenNav: 'under' },
      D3: { helpPct: 70, priority: 'paint', vsCarrier: 'reculer', screenNav: 'under' },
      D4: { helpPct: 80, priority: 'paint', vsCarrier: 'bumper', screenNav: 'drop' },
      D5: { helpPct: 90, priority: 'paint', vsCarrier: 'reculer', screenNav: 'drop' },
    },
  },
};

const ALL_COURT_PRESSURE: DefensePreset = {
  id: 'all-court-pressure',
  name: 'Pression all-court',
  description: 'Pression haute, peu d\'aide, blitz sur écran porteur.',
  patch: {
    defenseSystem: 'man',
    screenRule: 'blitz',
    offBallScreenRule: 'over',
    defenseDistance: 28,
    defenseMaxSpeed: 160,
    triggers: { drive: true, post: false, paint: false },
    rules: {
      D1: { helpPct: 15, priority: 'man', vsCarrier: 'coller', screenNav: 'blitz' },
      D2: { helpPct: 20, priority: 'man', vsCarrier: 'coller', screenNav: 'over', offBallStance: 'deny-3q' },
      D3: { helpPct: 20, priority: 'man', vsCarrier: 'coller', screenNav: 'over', offBallStance: 'deny-3q' },
      D4: { helpPct: 30, priority: 'man', vsCarrier: 'contester', screenNav: 'over' },
      D5: { helpPct: 40, priority: 'paint', vsCarrier: 'contester', screenNav: 'hedge' },
    },
  },
};

const HEDGE_RECOVER: DefensePreset = {
  id: 'hedge-recover',
  name: 'Hedge & recover',
  description: 'Show classique : le défenseur du screener montre puis recover sur son homme.',
  patch: {
    defenseSystem: 'man',
    screenRule: 'hedge',
    offBallScreenRule: 'over',
    defenseDistance: 40,
    defenseMaxSpeed: 130,
    triggers: { drive: true, post: false, paint: true },
    rules: {
      D1: { helpPct: 30, priority: 'man', vsCarrier: 'coller', screenNav: 'over' },
      D2: { helpPct: 50, priority: 'paint', vsCarrier: 'coller', screenNav: 'over' },
      D3: { helpPct: 50, priority: 'paint', vsCarrier: 'coller', screenNav: 'over' },
      D4: { helpPct: 60, priority: 'paint', vsCarrier: 'contester', screenNav: 'hedge' },
      D5: { helpPct: 65, priority: 'paint', vsCarrier: 'contester', screenNav: 'hedge' },
    },
  },
};

const ICE_DROP: DefensePreset = {
  id: 'ice-drop',
  name: 'Ice (force baseline) + drop',
  description: 'Force le porteur côté ligne de fond, pivot en drop shallow pour la lecture.',
  patch: {
    defenseSystem: 'man',
    screenRule: 'drop',
    dropDepth: 'shallow',
    offBallScreenRule: 'under',
    defenseDistance: 40,
    defenseMaxSpeed: 120,
    triggers: { drive: true, post: false, paint: true },
    rules: {
      D1: { helpPct: 30, priority: 'man', vsCarrier: 'baseline', screenNav: 'over' },
      D2: { helpPct: 50, priority: 'paint', vsCarrier: 'baseline', screenNav: 'over' },
      D3: { helpPct: 50, priority: 'paint', vsCarrier: 'baseline', screenNav: 'over' },
      D4: { helpPct: 70, priority: 'paint', vsCarrier: 'bumper', screenNav: 'drop' },
      D5: { helpPct: 80, priority: 'paint', vsCarrier: 'reculer', screenNav: 'drop' },
    },
  },
};

const SWITCH_1_4_DROP: DefensePreset = {
  id: 'switch-1-4-drop',
  name: 'Switch 1-4 + Drop pivot',
  description: 'Extérieurs et poste 4 switchent entre eux, pivot D5 reste protégé en drop près du cercle.',
  patch: {
    defenseSystem: 'man',
    screenRule: 'drop',
    dropDepth: 'medium',
    offBallScreenRule: 'switch',
    switchPolicy: '1-4',
    defenseDistance: 38,
    defenseMaxSpeed: 125,
    triggers: { drive: true, post: true, paint: true },
    rules: {
      D1: { helpPct: 25, priority: 'man', vsCarrier: 'coller', screenNav: 'switch' },
      D2: { helpPct: 30, priority: 'man', vsCarrier: 'coller', screenNav: 'switch' },
      D3: { helpPct: 30, priority: 'man', vsCarrier: 'coller', screenNav: 'switch' },
      D4: { helpPct: 45, priority: 'paint', vsCarrier: 'coller', screenNav: 'switch' },
      D5: { helpPct: 85, priority: 'paint', vsCarrier: 'reculer', screenNav: 'drop' },
    },
  },
};

const PACK_LINE: DefensePreset = {
  id: 'pack-line',
  name: 'Pack Line (Tony Bennett)',
  description: 'Pression forte sur le porteur, les 4 autres défenseurs rentrés dans la ligne des 5 m pour verrouiller le drive.',
  patch: {
    defenseSystem: 'man',
    screenRule: 'hedge',
    offBallScreenRule: 'under',
    defenseDistance: 46,
    defenseMaxSpeed: 120,
    triggers: { drive: true, post: true, paint: true },
    rules: {
      D1: { helpPct: 55, priority: 'paint', vsCarrier: 'coller', screenNav: 'over' },
      D2: { helpPct: 65, priority: 'paint', vsCarrier: 'coller', screenNav: 'under' },
      D3: { helpPct: 65, priority: 'paint', vsCarrier: 'coller', screenNav: 'under' },
      D4: { helpPct: 75, priority: 'paint', vsCarrier: 'bumper', screenNav: 'hedge' },
      D5: { helpPct: 85, priority: 'paint', vsCarrier: 'reculer', screenNav: 'drop' },
    },
  },
};

const ZONE_23_TRAP: DefensePreset = {
  id: 'zone-23-trap',
  name: 'Zone 2-3 + Trappe coin',
  description: 'Zone 2-3 compacte avec trappe automatique lorsque la balle arrive dans les coins.',
  patch: {
    defenseSystem: 'zone',
    zoneConfig: {
      type: 'zone-2-3',
      ballPressure: 65,
      rotationSpeed: 70,
      trapCorners: true,
      extendTo3pt: false,
      verticalOffset: 0,
    },
    triggers: { drive: true, post: true, paint: true, trap: true },
  },
};

const ZONE_131_TRAP: DefensePreset = {
  id: 'zone-131-trap',
  name: 'Zone 1-3-1 + Trappes ailes',
  description: 'Zone 1-3-1 agressive pour perturber les attaques placées et piéger les porteurs sur les ailes.',
  patch: {
    defenseSystem: 'zone',
    zoneConfig: {
      type: 'zone-1-3-1',
      ballPressure: 80,
      rotationSpeed: 80,
      trapCorners: true,
      extendTo3pt: true,
      verticalOffset: 0,
    },
    triggers: { drive: true, post: false, paint: true, trap: true },
  },
};

const ZONE_32_PERIMETER: DefensePreset = {
  id: 'zone-32-perimeter',
  name: 'Zone 3-2 (anti-3pts)',
  description: 'Zone 3-2 haute pour couper les lignes de passe extérieures et limiter les tirs à 3 points.',
  patch: {
    defenseSystem: 'zone',
    zoneConfig: {
      type: 'zone-3-2',
      ballPressure: 70,
      rotationSpeed: 65,
      trapCorners: false,
      extendTo3pt: true,
      cornerRotation: 'baseline',
      verticalOffset: 0,
    },
    triggers: { drive: true, post: true, paint: true, trap: false },
  },
};

const ZONE_MATCHUP_PRESET: DefensePreset = {
  id: 'zone-matchup',
  name: 'Zone Matchup (hybride)',
  description: 'Zone hybride à passages de relais : suit les coupeurs individuellement tout en protégeant sa zone.',
  patch: {
    defenseSystem: 'zone',
    zoneConfig: {
      type: 'zone-matchup',
      ballPressure: 65,
      rotationSpeed: 75,
      trapCorners: false,
      extendTo3pt: true,
      verticalOffset: 0,
    },
    triggers: { drive: true, post: true, paint: true, trap: false },
  },
};

export const DEFENSE_PRESETS: DefensePreset[] = [
  DROP_COVERAGE,
  SWITCH_ALL,
  SWITCH_1_4_DROP,
  HEDGE_RECOVER,
  ICE_DROP,
  PACK_LINE,
  PAINT_PROTECTION,
  ALL_COURT_PRESSURE,
  ZONE_23_TRAP,
  ZONE_131_TRAP,
  ZONE_32_PERIMETER,
  ZONE_MATCHUP_PRESET,
];

export function findDefensePreset(id: string): DefensePreset | undefined {
  return DEFENSE_PRESETS.find((p) => p.id === id);
}

/**
 * « Placement défensif avancé » — 4 couches de positionnement livrées en
 * juillet 2026 (plan comportements physiques P1/P2), cumulables avec
 * n'importe quel style : split line côté faible (P1.1), resserrement sur un
 * drive naissant (P1.4), pas dans la ligne de passe (P2.1), deny du
 * renversement au nail (P2.2). Un seul interrupteur côté coach.
 */
export const ADVANCED_PLACEMENT_FLAGS = [
  'helpSideStanceEnabled',
  'weakSideShrinkEnabled',
  'jumpPassingLanesEnabled',
  'denyReversalEnabled',
] as const;

export function isAdvancedPlacementOn(state: AppState): boolean {
  return ADVANCED_PLACEMENT_FLAGS.every((flag) => !!state[flag]);
}

export function advancedPlacementPatch(on: boolean): Partial<AppState> {
  const patch: Partial<AppState> = {};
  ADVANCED_PLACEMENT_FLAGS.forEach((flag) => { patch[flag] = on; });
  return patch;
}
