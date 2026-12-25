import { describe, expect, it } from 'vitest';
import { computeBallFrame } from '@/lib/logic/geometry';
import { PLAYER_MIN_CLEARANCE_PX, PLAYER_RADIUS } from '@/lib/data/court';
import {
  TILT_HEIGHT, TILT_SCALE_Y, HELD_BALL_HEIGHT, BACKBOARD_TOP, FLOOR_THICKNESS,
  ballOnGround, courtViewport, depthOrder, isTiltedViewAvailable, liftY,
  resolveCourtView, uprightTransform, type ViewContext,
} from '@/lib/logic/tiltedView';

const reader: ViewContext = {
  preferred: 'tilted', isPlayerMode: true, presentMode: false,
  liveMatch: false, manualBusy: false, exporting: false,
};

describe('géométrie de la vue inclinée', () => {
  it('garde le cadre classique inchangé', () => {
    expect(courtViewport('classic', false)).toEqual({ width: 600, height: 560, headroom: 0 });
    expect(courtViewport('classic', true)).toEqual({ width: 600, height: 1080, headroom: 0 });
  });

  it.each([[false, 560, 505], [true, 1080, 902]] as const)(
    'fait tenir le panneau et la tranche (terrain complet : %s)',
    (full, floor, height) => {
      const v = courtViewport('tilted', full);
      expect(v.height).toBe(height);
      expect(v.headroom + 64 * TILT_SCALE_Y - BACKBOARD_TOP * TILT_HEIGHT).toBeGreaterThan(0);
      expect(v.headroom + floor * TILT_SCALE_Y + FLOOR_THICKNESS * TILT_HEIGHT).toBeLessThan(height);
    }
  );

  it('élève un objet de z × cos(50°) à l’écran', () => {
    expect(liftY(100) * TILT_SCALE_Y).toBeCloseTo(-100 * TILT_HEIGHT);
  });

  it('redresse autour du point donné', () => {
    expect(uprightTransform(30, 40)).toBe(`translate(30 40) scale(1 ${1 / TILT_SCALE_Y}) translate(-30 -40)`);
  });

  it('ne superpose jamais les dessus de deux socles à la distance minimale', () => {
    for (let deg = 0; deg < 360; deg += 5) {
      const a = (deg * Math.PI) / 180;
      const dx = Math.cos(a) * PLAYER_MIN_CLEARANCE_PX;
      const dyScreen = Math.sin(a) * PLAYER_MIN_CLEARANCE_PX * TILT_SCALE_Y;
      const rx = PLAYER_RADIUS * 2;
      const ry = PLAYER_RADIUS * 2 * TILT_SCALE_Y;
      expect((dx / rx) ** 2 + (dyScreen / ry) ** 2).toBeGreaterThan(1);
    }
  });
});

describe('ballOnGround', () => {
  const from = { x: 100, y: 400 };
  const to = { x: 400, y: 200 };

  it.each(['direct', 'lob', 'skip', 'bounce'] as const)(
    'garde la passe %s sur la ligne passeur-receveur', (kind) => {
      for (const t of [0, 0.25, 0.5, 0.75, 1]) {
        const { pos } = computeBallFrame(from, to, true, t, kind);
        const g = ballOnGround({ pos, inFlight: true, pass: { kind, t } });
        expect(g.x).toBeCloseTo(116 + 300 * t);
        expect(g.y).toBeCloseTo(384 - 200 * t);
      }
    }
  );

  it.each(['direct', 'lob', 'skip', 'bounce'] as const)(
    'part et arrive à hauteur de main (%s)', (kind) => {
      for (const t of [0, 1]) {
        const { pos } = computeBallFrame(from, to, true, t, kind);
        expect(ballOnGround({ pos, inFlight: true, pass: { kind, t } }).z).toBeCloseTo(HELD_BALL_HEIGHT);
      }
    }
  );

  it('fait toucher le sol à la passe à terre', () => {
    const { pos } = computeBallFrame(from, to, true, 0.5, 'bounce');
    expect(ballOnGround({ pos, inFlight: true, pass: { kind: 'bounce', t: 0.5 } }).z).toBeCloseTo(0);
  });

  it('utilise la main du porteur quand elle est connue', () => {
    expect(ballOnGround({ pos: { x: 1, y: 2, z: 10 }, inFlight: false, hand: { x: 50, y: 60 } }))
      .toEqual({ x: 50, y: 60, z: 10 });
  });

  it('retire le décalage de dribble sans main connue', () => {
    expect(ballOnGround({ pos: { x: 50, y: 75, z: 10 }, inFlight: false })).toEqual({ x: 50, y: 60, z: 10 });
  });

  it('place un ballon sans hauteur à 25 px, sans déplacer son point au sol', () => {
    expect(ballOnGround({ pos: { x: 50, y: 60 }, inFlight: false }))
      .toEqual({ x: 50, y: 60, z: HELD_BALL_HEIGHT });
  });
});

describe('ordre de profondeur', () => {
  it('dessine du plus loin au plus proche, poseur devant à égalité, sans muter', () => {
    const items = [
      { id: 'proche', y: 300, isScreener: false },
      { id: 'poseur', y: 200, isScreener: true },
      { id: 'joueur', y: 200.3, isScreener: false },
      { id: 'loin', y: 100, isScreener: true },
    ];
    expect(depthOrder(items).map((i) => i.id)).toEqual(['loin', 'joueur', 'poseur', 'proche']);
    expect(items[0].id).toBe('proche');
  });
});

describe('choix de la vue', () => {
  it('suit la préférence en mode lecteur et en présentation', () => {
    expect(resolveCourtView(reader)).toBe('tilted');
    expect(resolveCourtView({ ...reader, isPlayerMode: false, presentMode: true })).toBe('tilted');
    expect(resolveCourtView({ ...reader, preferred: 'classic' })).toBe('classic');
  });

  it.each([
    ['éditeur', { isPlayerMode: false }],
    ['match simulé', { liveMatch: true }],
    ['enregistrement', { manualBusy: true }],
  ] as const)('exclut : %s', (_label, patch) => {
    const ctx = { ...reader, ...patch };
    expect(resolveCourtView(ctx)).toBe('classic');
    expect(isTiltedViewAvailable(ctx)).toBe(false);
  });

  it('exporte en vue classique sans faire disparaître le bouton', () => {
    const ctx = { ...reader, exporting: true };
    expect(resolveCourtView(ctx)).toBe('classic');
    expect(isTiltedViewAvailable(ctx)).toBe(true);
  });
});
