import { describe, expect, it } from 'vitest';
import { makeInitialState } from '@/lib/data/initial';
import { carrierHandPosition } from '@/lib/logic/geometry';
import { resolveFrameAt } from '@/lib/logic/playback/frameResolver';
import type { AppState } from '@/lib/types';

function passState(): AppState {
  const state = makeInitialState();
  const first = { ...structuredClone(state.steps[0]), ballCarrier: 'O1' as const, annotations: [] };
  const second = {
    ...structuredClone(first),
    ballCarrier: 'O2' as const,
    annotations: [{
      type: 'pass' as const, fromId: 'O1' as const, toId: 'O2' as const,
      from: first.off.O1, to: first.off.O2, passKind: 'bounce' as const,
    }],
  };
  return { ...state, steps: [first, second], activeStep: 0 };
}

describe('carrierHandPosition', () => {
  it('place le ballon du côté de la main dominante', () => {
    const p = { x: 100, y: 100 };
    expect(carrierHandPosition(p, 0, 'right')).toEqual({ x: 116, y: 84 });
    expect(carrierHandPosition(p, 0, 'left')).toEqual({ x: 84, y: 84 });
  });
});

describe('ballPass', () => {
  it('décrit la passe pendant le vol seulement', () => {
    const state = passState();
    const flying = Array.from({ length: 21 }, (_, i) => resolveFrameAt(state, i / 20)!)
      .filter((f) => f.ballInFlight);
    expect(flying.length).toBeGreaterThan(0);
    flying.forEach((f) => {
      expect(f.ballPass?.kind).toBe('bounce');
      expect(f.ballPass!.t).toBeGreaterThanOrEqual(0);
      expect(f.ballPass!.t).toBeLessThanOrEqual(1);
    });
  });

  it('reste absent quand le ballon est en main', () => {
    const state = passState();
    state.steps[1] = { ...structuredClone(state.steps[0]) };
    expect(resolveFrameAt(state, 0.5)!.ballPass).toBeUndefined();
  });
});
