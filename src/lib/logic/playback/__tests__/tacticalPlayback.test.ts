import { describe, expect, it } from 'vitest';
import { initialOff, makeAppInitialState, makeStep } from '@/lib/data/initial';
import { TEMPLATES } from '@/lib/data/templates';
import { effectiveDefensePositions } from '@/lib/logic/engine';
import { distance } from '@/lib/logic/geometry';
import { getActiveDefenderIds } from '@/lib/logic/players';
import { loadTemplate } from '@/lib/state/transforms/coreTransforms';
import { resolveTimelineFrame } from '../frameResolver';

describe('consignes défensives en lecture', () => {
  it.each(['zone', 'press', 'junk'] as const)(
    '%s garde sa formation quand les deux étapes sont identiques',
    (defenseSystem) => {
      const state = makeAppInitialState();
      state.defenseSystem = defenseSystem;
      state.steps.push(structuredClone(state.steps[0]));
      const expected = effectiveDefensePositions(state, 0);

      for (const t of [0, 0.5, 1]) {
        const { defPos } = resolveTimelineFrame(state, t)!;
        for (const id of getActiveDefenderIds(state.playerCount)) {
          expect(distance(defPos[id], expected[id]), `${id} à t=${t}`).toBeLessThan(0.01);
        }
      }
    },
  );

  it.each(['man', 'junk'] as const)(
    '%s suit le détour du joueur marqué individuellement pendant sa coupe',
    (defenseSystem) => {
      const state = makeAppInitialState();
      state.defenseSystem = defenseSystem;
      if (defenseSystem === 'junk') {
        state.junkConfig = { type: 'triangle-and-2', chaser: 'O3', chaser2: 'O2' };
      }
      const to = { x: 170, y: 380 };
      state.steps = [
        makeStep(initialOff, 'O1', [{
          type: 'cut', fromId: 'O2', toId: null, from: initialOff.O2, to,
          waypoints: [{ x: 60, y: 395 }],
        }]),
        makeStep({ ...initialOff, O2: to }, 'O1'),
      ];
      // O2 part à l'opposé de sa destination. Une simple interpolation entre
      // les positions de D2 en début et fin d'étape manquerait cette coupe.
      const start = resolveTimelineFrame(state, 0)!;
      const mid = resolveTimelineFrame(state, 0.5)!;
      expect(mid.off.O2.x).toBeLessThan(start.off.O2.x - 40);
      expect(mid.defPos.D2.x).toBeLessThan(start.defPos.D2.x - 10);
      if (defenseSystem === 'junk') {
        const expected = effectiveDefensePositions(state, 0);
        expect(distance(mid.defPos.D4, expected.D4)).toBeLessThan(0.01);
      }
    },
  );

  it('le défenseur en repli protège le panier même si son homme reste à l’aile', () => {
    const state = makeAppInitialState();
    state.steps[0].transitionDefense = true;
    state.steps.push(structuredClone(state.steps[0]));
    const expected = effectiveDefensePositions(state, 0);
    const protector = getActiveDefenderIds(state.playerCount)
      .find((id) => expected[id].transitionRole === 'protect-rim')!;
    const { defPos } = resolveTimelineFrame(state, 0.5)!;
    expect(defPos[protector].transitionRole).toBe('protect-rim');
    expect(distance(defPos[protector], expected[protector])).toBeLessThan(0.01);
  });

  it('D5 maintient son aide quand le porteur reste dans la raquette', () => {
    const state = makeAppInitialState();
    const off = { ...initialOff, O1: { x: 270, y: 170 } };
    state.steps = [makeStep(off, 'O1'), makeStep(off, 'O1')];
    const start = effectiveDefensePositions(state, 0).D5;
    const end = effectiveDefensePositions(state, 1).D5;
    expect(start.helpTriggered && end.helpTriggered).toBe(true);
    const { defPos } = resolveTimelineFrame(state, 0.5)!;
    // L'aide peut se renforcer entre les étapes, sans retour au marquage.
    expect(distance(defPos.D5, start)).toBeLessThanOrEqual(distance(start, end) + 1);
  });

  it('le tag et la rotation qui suit restent identifiables pendant le pick-and-roll', () => {
    const tpl = TEMPLATES.find((t) => t.id === 'pnr-central')!;
    const state = loadTemplate({ ...makeAppInitialState(), rotationMemory: 'auto' }, tpl);
    const screen = resolveTimelineFrame(state, 1.5)!;
    expect(screen.defPos.D4.pnrRole).toBe('tag');
    expect(screen.defPos.D2.pnrRole).toBe('x-out');
    const recovery = resolveTimelineFrame(state, 2.5)!;
    expect(recovery.defPos.D5.rotation).toBe('help-the-helper');
    expect(recovery.defPos.D2.rotation).toBe('recover');
  });
});
