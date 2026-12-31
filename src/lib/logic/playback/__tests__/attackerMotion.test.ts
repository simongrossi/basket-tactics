import { describe, expect, it } from 'vitest';
import { PLAYER_MIN_CLEARANCE_PX } from '@/lib/data/court';
import { makeInitialState } from '@/lib/data/initial';
import { TEMPLATES } from '@/lib/data/templates';
import { loadTemplate } from '@/lib/state/transforms/coreTransforms';
import { activeOffense } from '@/lib/logic/players';
import type { AttackerId } from '@/lib/types';
import { resolveTimelineFrame } from '../frameResolver';
import { separatedStepPositions } from '../attackerMotion';

const load = (id: string) => loadTemplate(
  { ...makeInitialState(), realismProfile: 'realistic' }, TEMPLATES.find((t) => t.id === id)!,
);

describe('courses des attaquants (profil réaliste)', () => {
  it('aucune étape de la bibliothèque ne superpose deux attaquants', () => {
    for (const tpl of TEMPLATES) {
      const state = load(tpl.id);
      state.steps.forEach((step, k) => {
        const players = Object.entries(activeOffense(step.off, state.playerCount));
        players.forEach(([a, p], i) => players.slice(i + 1).forEach(([b, q]) => {
          expect(Math.hypot(p.x - q.x, p.y - q.y), `${tpl.id} étape ${k} ${a}/${b}`)
            .toBeGreaterThanOrEqual(PLAYER_MIN_CLEARANCE_PX - 0.01);
        }));
      });
    }
  });

  it('chaque attaquant est à sa place exacte à chaque étape, sans rupture autour', () => {
    for (const tpl of TEMPLATES) {
      const state = load(tpl.id);
      state.steps.forEach((step, k) => {
        const at = resolveTimelineFrame(state, k)!.off;
        const before = k > 0 ? resolveTimelineFrame(state, k - 1e-4)!.off : at;
        for (const [id, p] of Object.entries(activeOffense(step.off, state.playerCount)) as [AttackerId, { x: number; y: number }][]) {
          expect(Math.hypot(at[id].x - p.x, at[id].y - p.y), `${tpl.id} ${id} étape ${k}`).toBeLessThan(1);
          expect(Math.hypot(at[id].x - before[id].x, at[id].y - before[id].y), `${tpl.id} ${id} avant ${k}`).toBeLessThan(1);
        }
      });
    }
  }, 30_000);

  it('sépare une étape importée trop serrée sans bouger le poseur', () => {
    const state = makeInitialState();
    const ids: AttackerId[] = ['O1', 'O5'];
    const off = { O1: { x: 300, y: 380 }, O5: { x: 295, y: 360 } };
    const at = separatedStepPositions({ ...state.steps[0], forcedScreener: 'O5' }, ids, off, PLAYER_MIN_CLEARANCE_PX);
    expect(at.O5).toEqual(off.O5);
    expect(Math.hypot(at.O1!.x - at.O5!.x, at.O1!.y - at.O5!.y)).toBeGreaterThanOrEqual(PLAYER_MIN_CLEARANCE_PX);
  });
});
