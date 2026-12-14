import { describe, expect, it } from 'vitest';
import {
  COURT, FT_LINE_Y, FULL_COURT_INNER_MAX_Y, HOOP, HOOP_OPPOSITE, MIDLINE_Y,
  PAINT, PLAYER_MIN_CLEARANCE_PX, PLAYER_RADIUS,
} from '@/lib/data/court';
import { makeInitialState, makeStep } from '@/lib/data/initial';
import { effectiveDefensePositions } from '@/lib/logic/engine';
import { distance } from '@/lib/logic/geometry';
import type { AppState, JunkType } from '@/lib/types';

function formation(type: JunkType, attackingDirection: AppState['attackingDirection']) {
  const y = (v: number) => attackingDirection === 'up' ? v : 2 * MIDLINE_Y - v;
  const off = {
    O1: { x: 300, y: y(470) },
    O2: { x: 130, y: y(380) }, O3: { x: 470, y: y(380) },
    O4: { x: 180, y: y(300) }, O5: { x: 420, y: y(300) },
  };
  const state: AppState = {
    ...makeInitialState(), fullCourt: true, attackingDirection,
    defenseSystem: 'junk', junkConfig: { type, chaser: 'O1', chaser2: 'O2' },
    steps: [makeStep(off, 'O1')],
  };
  const def = effectiveDefensePositions(state, 0);
  const players = [...Object.values(def), ...Object.values(off)];
  players.forEach((p, i) => {
    for (const other of players.slice(i + 1)) {
      expect(distance(p, other)).toBeGreaterThanOrEqual(PLAYER_MIN_CLEARANCE_PX - 1e-6);
    }
  });
  return def;
}

describe('défenses hybrides aux deux paniers', () => {
  it.each(['box-and-1', 'triangle-and-2', 'diamond-and-1'] as const)(
    '%s garde ses joueurs de zone dans la raquette en miroir',
    (type) => {
      const a = formation(type, 'up');
      const b = formation(type, 'down');
      for (const id of ['D2', 'D3', 'D4', 'D5'] as const) {
        if (type === 'triangle-and-2' && id === 'D2') continue;
        expect(a[id].x).toBeCloseTo(b[id].x);
        expect(a[id].x).toBeGreaterThanOrEqual(PAINT.x1);
        expect(a[id].x).toBeLessThanOrEqual(PAINT.x2);
        expect(a[id].y + b[id].y).toBeCloseTo(2 * MIDLINE_Y);
        expect(a[id].y).toBeGreaterThanOrEqual(HOOP.y);
        expect(a[id].y).toBeLessThanOrEqual(FT_LINE_Y);
        expect(b[id].y).toBeLessThanOrEqual(HOOP_OPPOSITE.y);
        expect(a[id].y - PLAYER_RADIUS).toBeGreaterThanOrEqual(COURT.marginY);
        expect(b[id].y + PLAYER_RADIUS).toBeLessThanOrEqual(FULL_COURT_INNER_MAX_Y);
      }
    },
  );
});
