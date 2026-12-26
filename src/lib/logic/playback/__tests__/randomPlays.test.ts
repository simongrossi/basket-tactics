// Systèmes aléatoires mais plausibles : les gabarits de la bibliothèque sont
// propres et ne montrent pas les croisements que dessine un coach.
import { describe, expect, it } from 'vitest';
import { makeInitialState } from '@/lib/data/initial';
import { PLAYER_MIN_CLEARANCE_PX, PX_PER_M } from '@/lib/data/court';
import { effectiveDefensePositions } from '@/lib/logic/engine';
import { distance } from '@/lib/logic/geometry';
import { resolveTimelineFrame } from '@/lib/logic/playback/frameResolver';
import { getStepDurationSeconds } from '@/lib/logic/timecode';
import type { AppState, AttackerId, AttackerPositions, DefenderId, Point, Step } from '@/lib/types';

const ATT: AttackerId[] = ['O1', 'O2', 'O3', 'O4', 'O5'];
const SUBSTEPS = 60;

function randomPlay(seed: number): AppState {
  let s = seed * 7919;
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2 ** 32; };
  const place = (old?: AttackerPositions): AttackerPositions => {
    for (;;) {
      const out = {} as AttackerPositions;
      const placed: Point[] = [];
      for (const id of ATT) {
        for (let tries = 0; tries < 60; tries++) {
          const p = !old
            ? { x: 50 + rnd() * 500, y: 90 + rnd() * 380 }
            : rnd() < 0.35
              ? { ...old[id] }
              : { x: old[id].x + (rnd() - 0.5) * 320, y: old[id].y + (rnd() - 0.5) * 320 };
          if (p.x < 40 || p.x > 560 || p.y < 60 || p.y > 520 || placed.some((q) => distance(p, q) < 42)) continue;
          out[id] = p;
          placed.push(p);
          break;
        }
      }
      if (placed.length === ATT.length) return out;
    }
  };
  const steps: Step[] = [];
  let carrier: AttackerId = 'O1';
  let off = place();
  for (let k = 0; k < 4; k++) {
    steps.push({ label: `${k}`, off, ballCarrier: carrier, annotations: [] });
    if (rnd() < 0.4) carrier = ATT[Math.floor(rnd() * 5)];
    off = place(off);
  }
  return { ...makeInitialState(), realismProfile: 'realistic', steps, defenseSystem: seed % 4 === 0 ? 'zone' : 'man' };
}

describe('systèmes aléatoires en profil réaliste', () => {
  it('ni chevauchement, ni saut, et chacun finit presque toujours à sa place', () => {
    let ends = 0;
    let misplaced = 0;
    for (let seed = 1; seed <= 24; seed++) {
      const state = randomPlay(seed);
      let prev: Record<string, Point> | undefined;
      for (let i = 0; i <= 3 * SUBSTEPS; i++) {
        const frame = resolveTimelineFrame(state, i / SUBSTEPS)!;
        const now: Record<string, Point> = { ...frame.off, ...frame.defPos };
        const ids = Object.keys(now);
        const step = Math.min(2, Math.floor((i - 1) / SUBSTEPS));
        const maxPx = i ? 9.5 * PX_PER_M * (getStepDurationSeconds(state, step) / SUBSTEPS) : 0;
        ids.forEach((id, n) => {
          ids.slice(n + 1).forEach((other) => {
            const gap = distance(now[id], now[other]);
            if (gap < PLAYER_MIN_CLEARANCE_PX - 0.1) throw new Error(`#${seed} i=${i} ${id}/${other} ${gap}`);
          });
          if (prev && distance(now[id], prev[id]) > Math.max(4, maxPx)) {
            throw new Error(`#${seed} i=${i} ${id} saute de ${distance(now[id], prev[id])} px`);
          }
        });
        if (i && i % SUBSTEPS === 0) {
          const places = effectiveDefensePositions(state, i / SUBSTEPS);
          for (const id of Object.keys(places) as DefenderId[]) {
            ends++;
            if (distance(places[id], now[id]) > 0.5 * PX_PER_M) misplaced++;
          }
        }
        prev = now;
      }
    }
    // Sans contournement, 12 % des défenseurs finissaient ailleurs, emportés par un joueur en course.
    expect(misplaced / ends).toBeLessThan(0.09);
  });
});
