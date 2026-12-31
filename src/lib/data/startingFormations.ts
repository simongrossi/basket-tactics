import type { AttackerPositions } from '../types';

/** Formations d'attaque de départ prédéfinies pour les coachs */
export interface StartingFormation {
  id: string;
  name: string;
  description: string;
  positions: AttackerPositions;
  /** True si créée par l'utilisateur */
  isCustom?: boolean;
}

const CUSTOM_FORMATIONS_KEY = 'basket-tactics-custom-formations-v1';

export function loadCustomStartingFormations(): StartingFormation[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CUSTOM_FORMATIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomStartingFormation(formation: StartingFormation): StartingFormation[] {
  if (typeof window === 'undefined') return [];
  const current = loadCustomStartingFormations().filter((f) => f.id !== formation.id);
  const next = [...current, { ...formation, isCustom: true }];
  try {
    window.localStorage.setItem(CUSTOM_FORMATIONS_KEY, JSON.stringify(next));
  } catch {}
  return next;
}

export function deleteCustomStartingFormation(id: string): StartingFormation[] {
  if (typeof window === 'undefined') return [];
  const next = loadCustomStartingFormations().filter((f) => f.id !== id);
  try {
    window.localStorage.setItem(CUSTOM_FORMATIONS_KEY, JSON.stringify(next));
  } catch {}
  return next;
}

export const STARTING_FORMATIONS: StartingFormation[] = [
  {
    id: '5-out',
    name: '5-Out Open',
    description: '5 joueurs au large derrière l’arc pour un spacing maximal.',
    positions: {
      O1: { x: 300, y: 400 }, // Top
      O2: { x: 100, y: 260 }, // Wing G
      O3: { x: 500, y: 260 }, // Wing D
      O4: { x: 55, y: 90 },   // Corner G
      O5: { x: 545, y: 90 },  // Corner D
    },
  },
  {
    id: '4-out-1-in',
    name: '4-Out 1-In',
    description: '4 joueurs périphériques + 1 pivot au poste bas / dunker spot.',
    positions: {
      O1: { x: 300, y: 400 }, // Top
      O2: { x: 100, y: 260 }, // Wing G
      O3: { x: 500, y: 260 }, // Wing D
      O4: { x: 55, y: 90 },   // Corner G
      O5: { x: 385, y: 120 }, // Low Post / Dunker D
    },
  },
  {
    id: 'horns',
    name: 'Horns (Cornes)',
    description: 'Meneur central, 2 intérieurs aux coudes (elbows), 2 shooteurs aux coins.',
    positions: {
      O1: { x: 300, y: 400 }, // Top
      O4: { x: 220, y: 235 }, // Elbow G
      O5: { x: 380, y: 235 }, // Elbow D
      O2: { x: 55, y: 90 },   // Corner G
      O3: { x: 545, y: 90 },  // Corner D
    },
  },
  {
    id: '1-4-high',
    name: '1-4 High',
    description: '1 meneur haut et 4 attaquants alignés sur la ligne des lancers-francs prolongée.',
    positions: {
      O1: { x: 300, y: 420 }, // Top
      O2: { x: 80, y: 235 },  // Wing G
      O4: { x: 225, y: 235 }, // Elbow G
      O5: { x: 375, y: 235 }, // Elbow D
      O3: { x: 520, y: 235 }, // Wing D
    },
  },
  {
    id: '1-4-low',
    name: '1-4 Low (Flat)',
    description: '1 meneur haut et 4 attaquants bas le long de la ligne de fond.',
    positions: {
      O1: { x: 300, y: 410 }, // Top
      O2: { x: 55, y: 90 },   // Corner G
      O4: { x: 220, y: 95 },  // Low post G
      O5: { x: 380, y: 95 },  // Low post D
      O3: { x: 545, y: 90 },  // Corner D
    },
  },
  {
    id: 'box',
    name: 'Box (Boîte)',
    description: '4 joueurs formant un carré autour de la raquette (2 blocs bas, 2 coudes) + 1 meneur.',
    positions: {
      O1: { x: 300, y: 410 }, // Top
      O2: { x: 225, y: 120 }, // Low block G
      O3: { x: 375, y: 120 }, // Low block D
      O4: { x: 225, y: 235 }, // Elbow G
      O5: { x: 375, y: 235 }, // Elbow D
    },
  },
  {
    id: 'diamond',
    name: 'Diamond (Losange)',
    description: 'Alignement en losange autour de la raquette : idéal pour sorties de tireurs et écrans croisés.',
    positions: {
      O1: { x: 300, y: 410 }, // Top
      O2: { x: 300, y: 265 }, // Sommet losange
      O4: { x: 220, y: 190 }, // Gauche losange
      O5: { x: 380, y: 190 }, // Droit losange
      O3: { x: 300, y: 115 }, // Base losange
    },
  },
  {
    id: 'princeton-2-guard',
    name: '2-Guard Front (Princeton)',
    description: 'Front à 2 arrières aux slots, 2 ailiers larges et 1 pivot passeur au poste haut.',
    positions: {
      O1: { x: 225, y: 390 }, // Slot G
      O2: { x: 375, y: 390 }, // Slot D
      O3: { x: 500, y: 265 }, // Wing D
      O4: { x: 100, y: 265 }, // Wing G
      O5: { x: 300, y: 240 }, // High post (nail)
    },
  },
  {
    id: '3-out-2-in',
    name: '3-Out 2-In (Classique)',
    description: '3 extérieurs (axe + 2 ailes) et 2 intérieurs aux blocs bas (motion classique / high-low).',
    positions: {
      O1: { x: 300, y: 400 }, // Top
      O2: { x: 110, y: 275 }, // Wing G
      O3: { x: 490, y: 275 }, // Wing D
      O4: { x: 225, y: 135 }, // Low block G
      O5: { x: 375, y: 135 }, // Low block D
    },
  },
  {
    id: 'double-stack',
    name: 'Double Stack (Piles)',
    description: 'Deux piles verticales sur les coudes pour libérer des sorties simultanées des deux côtés.',
    positions: {
      O1: { x: 300, y: 410 }, // Top
      O4: { x: 225, y: 235 }, // Stack G avant
      O2: { x: 225, y: 185 }, // Stack G arrière
      O5: { x: 375, y: 235 }, // Stack D avant
      O3: { x: 375, y: 185 }, // Stack D arrière
    },
  },
];
