import { describe, expect, it } from 'vitest';
import type { AnnotationType, Step, Point } from '@/lib/types';
import { makeInitialState } from '@/lib/data/initial';
import { computeAttackerVisuals } from '@/lib/logic/attackerVisuals';
import { getDefenseHoop } from '@/lib/logic/engine';
import { computeDefenderOrientation, defenderRunFrom } from '@/lib/logic/orientation';
import { recomputeDefenseFrameOrientations } from '@/lib/logic/defense/frameAdjust';
import { angleDiff } from '@/lib/logic/angles';
import { resolveFrameAt } from '@/lib/logic/playback/frameResolver';
import { HEAD_TURN_LIMIT_DEG } from '@/lib/logic/vision';

function angleFromNorth(from: Point, to: Point): number {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  let a = (Math.atan2(dx, -dy) * 180) / Math.PI;
  while (a < 0) a += 360;
  while (a >= 360) a -= 360;
  return a;
}

describe('Postures, Poses et Attention Visuelle', () => {
  it.each(['O1', 'D1'] as const)('garde le regard et les bras de %s devant le buste pendant un demi-tour', (id) => {
    const state = makeInitialState();
    state.steps.push(structuredClone(state.steps[0]));
    state.secondsPerStep = 2;
    // Au retour en mode automatique, le porteur se retourne vers le panier
    // et son défenseur vers le porteur. Le buste ne tourne que de 18°.
    const prevFrame = resolveFrameAt({
      ...state,
      attackerOrientations: { O1: { body: 180 } },
      rules: { ...state.rules, D1: { ...state.rules.D1, bodyOrientation: 0 } },
    }, 0)!;
    const frame = resolveFrameAt(state, 1 / 60, { prevFrame })!;
    const position = id === 'O1' ? frame.off.O1 : frame.defPos.D1;
    const visual = id === 'O1' ? frame.attVisuals.O1 : frame.defPos.D1;
    const before = id === 'O1' ? prevFrame.attVisuals.O1 : prevFrame.defPos.D1;
    expect(Math.abs(angleDiff(visual.orientation, before.orientation))).toBeCloseTo(18);
    expect(Math.abs(angleDiff(visual.gazeOrientation, visual.orientation))).toBeLessThanOrEqual(HEAD_TURN_LIMIT_DEG);
    for (const arm of [visual.armBallSide, visual.armManSide]) {
      expect(Math.abs(angleDiff(angleFromNorth(position, arm), visual.orientation))).toBeCloseTo(90);
    }
  });

  describe('Chantier B & E — Attacker Postures (Shooter & Post-shot recovery)', () => {
    it('role = shooter quand le porteur prend un tir, orientant corps/regard/bras vers le panier', () => {
      const s = makeInitialState();
      const carrier = s.steps[0].ballCarrier; // 'O1'
      const startPos = { x: 300, y: 350 };
      const hoop = getDefenseHoop(s); // panier défendu

      // Configurer un tir sur le step 0
      const step0: Step = {
        ...s.steps[0],
        ballCarrier: carrier,
        off: { ...s.steps[0].off, [carrier]: startPos },
        shotOutcome: 'missed',
      };

      const state = { ...s, steps: [step0] };
      const visuals = computeAttackerVisuals(state, 0);
      const visualCarrier = visuals[carrier];

      // Vérifier que le corps et le regard font face au panier
      const expectedAngle = angleFromNorth(startPos, hoop);
      expect(visualCarrier.orientation).toBeCloseTo(expectedAngle, 1);
      expect(visualCarrier.gazeOrientation).toBeCloseTo(expectedAngle, 1);

      // Les bras pointent vers le panier (les bras sont clampés mais orientés vers hoop)
      // La direction du bras par rapport à l'épaule
      const armBallAngle = angleFromNorth(startPos, visualCarrier.armBallSide);
      const armManAngle = angleFromNorth(startPos, visualCarrier.armManSide);
      expect(armBallAngle).toBeCloseTo(expectedAngle, 1);
      expect(armManAngle).toBeCloseTo(expectedAngle, 1);
    });

    it('role = post-shot-recovery au step suivant, gardant les bras/regard vers le panier', () => {
      const s = makeInitialState();
      const carrier = s.steps[0].ballCarrier; // 'O1'
      const startPos = { x: 300, y: 350 };
      const nextPos = { x: 310, y: 340 };
      const hoop = getDefenseHoop(s);

      // Step 0 : Tir
      const step0: Step = {
        ...s.steps[0],
        ballCarrier: carrier,
        off: { ...s.steps[0].off, [carrier]: startPos },
        shotOutcome: 'missed',
      };

      // Step 1 : Rebond/reprise (recovery post-shot)
      const step1: Step = {
        ...s.steps[0],
        ballCarrier: 'O2', // La balle a été tirée au step précédent, donc O1 n'est plus carrier
        off: { ...s.steps[0].off, [carrier]: nextPos },
      };

      const state = { ...s, steps: [step0, step1] };
      const visuals = computeAttackerVisuals(state, 1);
      const visualCarrier = visuals[carrier];

      // Le corps et le regard restent orientés vers le panier
      const expectedAngle = angleFromNorth(nextPos, hoop);
      expect(visualCarrier.orientation).toBeCloseTo(expectedAngle, 1);
      expect(visualCarrier.gazeOrientation).toBeCloseTo(expectedAngle, 1);

      // Les bras restent pointés vers le panier (follow-through)
      const armBallAngle = angleFromNorth(nextPos, visualCarrier.armBallSide);
      const armManAngle = angleFromNorth(nextPos, visualCarrier.armManSide);
      expect(armBallAngle).toBeCloseTo(expectedAngle, 1);
      expect(armManAngle).toBeCloseTo(expectedAngle, 1);
    });
  });

  describe('Buste du défenseur en course', () => {
    const hoop = { x: 300, y: 75 };
    const base = {
      defenderPos: { x: 300, y: 300 }, manPos: { x: 200, y: 300 }, ballPos: { x: 400, y: 500 },
      stance: 'sag' as const, hoop,
    };
    const gap = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);

    it('sprint de repli : tourné vers sa course, épaules ouvertes vers le ballon', () => {
      const run = defenderRunFrom({ x: 300, y: 400 }, { x: 300, y: 300 }, 5);
      const still = computeDefenderOrientation(base).bodyOrientation;
      const running = computeDefenderOrientation({ ...base, run }).bodyOrientation;
      expect(gap(still, 0)).toBeGreaterThan(90);
      expect(gap(running, 0)).toBeCloseTo(60, 1);
    });

    it('un pas d’aide vers le panier ne lui fait pas tourner le dos au jeu', () => {
      expect(defenderRunFrom({ x: 300, y: 310 }, { x: 300, y: 300 }, 1.5)).toBeUndefined();
    });

    it('la course ouvre les hanches progressivement et une consigne de corps prime', () => {
      const first = defenderRunFrom({ x: 300, y: 310 }, { x: 300, y: 300 }, 6, { dtSec: 0.05 });
      expect(first!.weight).toBeCloseTo(0.15, 6);
      const run = { angleDeg: 0, weight: 1 };
      expect(computeDefenderOrientation({ ...base, run, bodyMode: 'face-ball' }).bodyOrientation)
        .toBe(computeDefenderOrientation({ ...base, bodyMode: 'face-ball' }).bodyOrientation);
    });

    it('recomputeDefenseFrameOrientations transmet la course', () => {
      const s = makeInitialState();
      const off: import('@/lib/types').AttackerPositions = {
        O1: { x: 400, y: 500 }, O2: { x: 200, y: 300 }, O3: { x: 500, y: 100 },
        O4: { x: 100, y: 700 }, O5: { x: 500, y: 700 },
      };
      const slot = { x: 300, y: 300, late: false, isCarrierDefender: false, matchedTo: 'O2', orientation: 0, gazeOrientation: 0 };
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const defPos = { D1: slot } as any;
      recomputeDefenseFrameOrientations(s, off, 'O1', defPos, { D1: { angleDeg: 0, weight: 1 } });
      expect(gap(defPos.D1.orientation, 0)).toBeCloseTo(60, 1);
    });

    it('homme et ballon à l’opposé : le défenseur garde le dos à son panier', () => {
      // Légèrement au-dessus de la ligne de passe : le petit arc regarde le panier.
      const body = computeDefenderOrientation({
        defenderPos: { x: 300, y: 305 }, manPos: { x: 150, y: 295 }, ballPos: { x: 450, y: 295 }, stance: 'sag', hoop,
      }).bodyOrientation;
      expect(gap(body, 180)).toBeLessThan(10);
    });

    it('orienter le porteur est symétrique d’une aile à l’autre', () => {
      const body = (x: number, dx: number) => computeDefenderOrientation({
        defenderPos: { x: x + dx, y: 250 }, manPos: { x, y: 290 }, ballPos: { x, y: 290 },
        isCarrierDefender: true, vsCarrier: 'topside', hoop,
      }).bodyOrientation;
      expect(gap(body(480, -20), -body(120, 20))).toBeLessThan(0.01);
    });
  });
});
