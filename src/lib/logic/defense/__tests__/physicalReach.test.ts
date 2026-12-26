// Budget de déplacement défensif en unités réelles. Le moteur d'étape et la
// lecture doivent partager la même vitesse de pointe : sinon l'étape affiche
// un défenseur « en retard » que la lecture montre collé à son homme.
import { describe, expect, it } from 'vitest';
import { PX_PER_M } from '../../../data/court';
import { makeInitialState } from '@/lib/data/initial';
import {
  defenderReachPx,
  defenderSpeedCapMps,
  defenderTopSpeedMps,
} from '../../playback/kinematicLimits';
import { effectiveDefensePositions } from '../speedConstraint';
import type { AppState } from '../../../types';

function twoSteps(over: Partial<AppState>, runPx: number): AppState {
  const s = makeInitialState();
  const first = s.steps[0];
  const off = structuredClone(first.off);
  // O2 longe la ligne de touche, loin de tout écran.
  off.O2 = { x: off.O2.x, y: off.O2.y + runPx };
  return {
    ...s,
    ...over,
    steps: [first, { ...structuredClone(first), id: 'next', off, annotations: [] }],
  } as AppState;
}

describe('portée physique d’un défenseur', () => {
  it('échelonne la vitesse de pointe selon le réglage, sans dépasser le sprint humain', () => {
    expect(defenderTopSpeedMps({ maxSpeedPx: 110 })).toBeCloseTo(5.5, 6);
    expect(defenderTopSpeedMps({ maxSpeedPx: 75 })).toBeCloseTo(3.75, 6);
    expect(defenderTopSpeedMps({ maxSpeedPx: 200, multiplier: 1.8 })).toBe(8);
    expect(defenderTopSpeedMps({ maxSpeedPx: 1 })).toBe(2);
  });

  it('part et finit à l’arrêt : trapèze si la durée le permet, triangle sinon', () => {
    // 5,5 m/s, a = 6, b = 9 : 5,5·3 − 5,5²/12 − 5,5²/18 m.
    expect(defenderReachPx({ topMps: 5.5, durationSec: 3 }) / PX_PER_M).toBeCloseTo(12.299, 2);
    expect(defenderReachPx({ topMps: 5.5, durationSec: 0.5 }) / PX_PER_M).toBeCloseTo(0.45, 3);
    expect(defenderReachPx({ topMps: 5.5, durationSec: 0 })).toBe(0);
  });

  it('la portée croît avec la durée et reste continue au passage triangle → trapèze', () => {
    let previous = 0;
    for (let t = 0.02; t <= 4; t += 0.02) {
      const d = defenderReachPx({ topMps: 5.5, durationSec: t });
      expect(d).toBeGreaterThan(previous);
      expect(d - previous).toBeLessThanOrEqual(5.5 * PX_PER_M * 0.02 + 1e-6);
      previous = d;
    }
  });

  it('la lecture applique la vitesse du joueur, pas une vitesse commune', () => {
    const run = (topMps: number) => defenderSpeedCapMps({
      moveDx: 0, moveDy: -10, bodyDeg: 0, gapPx: 10, sprint: false, topMps,
    });
    expect(run(3.75)).toBeCloseTo(3.75, 6);
    expect(run(7.25)).toBeCloseTo(7.25, 6);
  });

  it('suit un homme qui court 5 m en une étape de 4 s en profil réaliste', () => {
    const state = twoSteps({ realismProfile: 'realistic', secondsPerStep: 4 }, 185);
    expect(effectiveDefensePositions(state, 1).D2.late).toBe(false);
  });

  it('laisse le profil historique inchangé : 5 m en une étape reste hors de portée', () => {
    const state = twoSteps({}, 185);
    expect(effectiveDefensePositions(state, 1).D2.late).toBe(true);
  });

  it('un défenseur réglé lent reste en retard quand la durée est trop courte', () => {
    const state = twoSteps({ realismProfile: 'realistic', secondsPerStep: 1 }, 185);
    state.rules = { ...state.rules, D2: { ...state.rules.D2, maxSpeed: 40 } };
    expect(effectiveDefensePositions(state, 1).D2.late).toBe(true);
  });
});
