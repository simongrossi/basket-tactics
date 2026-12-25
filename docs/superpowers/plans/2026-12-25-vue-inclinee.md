# Vue inclinée du terrain — Plan de réalisation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ajouter une vue inclinée du terrain, en consultation seulement, dans les modes lecteur et présentation.

**Architecture:** Un groupe SVG « sol » placé dans le groupe de caméra écrase le terrain verticalement (`sin 50°`). Un module pur porte la géométrie, la hauteur du ballon et la règle de choix de vue. Les positions du moteur ne changent jamais.

**Tech Stack:** Next.js 14, React 18, TypeScript, SVG, Vitest, Testing Library. Aucune dépendance ajoutée.

**Conception :** [2026-12-25-vue-inclinee-design.md](../specs/2026-12-25-vue-inclinee-design.md)

---

## Avant de commencer

- Lire `CLAUDE.md`, puis `docs/SCREEN-ENGINE.md` (obligatoire avant la tâche 2).
- Les numéros de ligne valent pour le commit `cac7bab`. Se repérer aux extraits.
- Après chaque tâche : commit **et** push (règle 2 du projet). Chaque message de
  commit se termine par la ligne d'attribution en vigueur.
- Interdit : modifier une position de joueur, le tracé des bras, la détection ou
  la réponse aux écrans.

## Fichiers

| Fichier | Rôle | Tâche |
|---|---|---|
| `src/lib/logic/tiltedView.ts` (créer) | Géométrie, ballon, profondeur, choix de vue | 1 |
| `src/lib/logic/geometry.ts` | `carrierHandPosition` partagée | 2 |
| `src/lib/logic/playback/frameResolver.ts` | Champ descriptif `ballPass` | 2 |
| `src/hooks/useCourtViewPreference.ts` (créer) | Préférence locale | 3 |
| `src/components/court/tilted/TiltedFloor.tsx` (créer) | Tranche du parquet | 4 |
| `src/components/court/tilted/TiltedHoop.tsx` (créer) | Panier en relief | 4 |
| `src/components/Court.tsx` | Option `hideHoops` | 4 |
| `src/components/CourtView.tsx` | Prop `view`, sol, ordre des couches | 4, 5, 6 |
| `src/components/court/tilted/TiltedPawn.tsx` (créer) | Socle sous un joueur | 5 |
| `src/components/court/CourtPlayersLayer.tsx` | Socles et profondeur | 5 |
| `src/components/Player.tsx` | Textes redressés, `BallSprite` | 5, 6 |
| `src/components/court/tilted/TiltedBall.tsx` (créer) | Ballon et ombre | 6 |
| `src/components/court/CourtViewToggle.tsx` (créer) | Bouton | 7 |
| `src/app/page.tsx` | Branchement | 7 |

---

## Essai préalable

Le code des tâches 1 à 7 a été appliqué à une copie temporaire du projet : types
valides et 2 934 tests réussis (existants et nouveaux). Contrôle rapide dans le
navigateur sur « PNR central » et « UCLA cut » : sol, socles, passe en vol, ombre
et bascule corrects. L'encart d'étape qui cachait le panneau et le bouton trop
large sur téléphone ont été corrigés dans la tâche 7 **après** cet essai : ces
deux points restent à contrôler, comme toute la liste de la tâche 8.

Deux constats hors périmètre :
- sur téléphone, l'en-tête et la télécommande du mode lecteur couvrent déjà une
  grande partie du terrain, quelle que soit la vue ;
- en vue classique, le mode lecteur affiche encore les poignées d'édition des
  tracés.

---

# Lot 1 — Socle (aucun effet visible)

### Task 1: Module pur `tiltedView.ts`

**Files:**
- Create: `src/lib/logic/tiltedView.ts`
- Test: `src/lib/logic/__tests__/tiltedView.test.ts`

- [ ] **Step 1: Écrire les tests**

```typescript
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
```

- [ ] **Step 2: Vérifier l'échec**

Run: `npx vitest run src/lib/logic/__tests__/tiltedView.test.ts`
Expected: FAIL, module `tiltedView` introuvable.

- [ ] **Step 3: Implémenter**

```typescript
// Vue inclinée : géométrie pure, sans rotation.
//
// Le sol est écrasé verticalement de sin(50°). Un objet à la hauteur z remonte
// de z × cos(50°) à l'écran. Tout se calcule dans le repère du sol, AVANT
// l'écrasement : c'est pourquoi `liftY` divise par `TILT_SCALE_Y`.

import type { Point } from '../types';
import { COURT, FULL_COURT_HEIGHT } from '../data/court';

export type CourtViewKind = 'classic' | 'tilted';
export type PassKind = 'direct' | 'lob' | 'bounce' | 'skip';

const TILT_RAD = (50 * Math.PI) / 180;
export const TILT_SCALE_Y = Math.sin(TILT_RAD);
export const TILT_HEIGHT = Math.cos(TILT_RAD);

export const PAWN_HEIGHT = 13;
export const FLOOR_THICKNESS = 14;
/** 3,05 m × 37 px/m. */
export const RIM_HEIGHT = 113;
export const BACKBOARD_BOTTOM = 107;
export const BACKBOARD_TOP = 146;
/** Hauteur du ballon en main, telle que renvoyée par `computeBallFrame`. */
export const HELD_BALL_HEIGHT = 25;

/** Marge haute pour le panneau du fond. */
const HEADROOM = 60;
const TILTED_HEIGHT = { half: 505, full: 902 } as const;

export function courtViewport(view: CourtViewKind, fullCourt: boolean) {
  if (view === 'classic') {
    return { width: COURT.width, height: fullCourt ? FULL_COURT_HEIGHT : COURT.height, headroom: 0 };
  }
  return {
    width: COURT.width,
    height: fullCourt ? TILTED_HEIGHT.full : TILTED_HEIGHT.half,
    headroom: HEADROOM,
  };
}

export function liftY(z: number): number {
  return (-z * TILT_HEIGHT) / TILT_SCALE_Y;
}

/** Annule l'écrasement autour d'un point : textes lisibles, ballon rond. */
export function uprightTransform(x: number, y: number): string {
  return `translate(${x} ${y}) scale(1 ${1 / TILT_SCALE_Y}) translate(${-x} ${-y})`;
}

export interface BallInput {
  pos: Point;
  inFlight: boolean;
  /** Main du porteur au sol, quand son orientation est connue. */
  hand?: Point;
  pass?: { kind: PassKind; t: number };
}

/** `pos.y` contient déjà la hauteur en vol : on la retire pour retrouver le
 *  point au sol, sinon elle serait comptée deux fois. */
export function ballOnGround({ pos, inFlight, hand, pass }: BallInput) {
  if (inFlight) {
    const arc = pos.z ?? 0;
    const base = pass?.kind === 'bounce'
      ? HELD_BALL_HEIGHT * Math.abs(1 - 2 * pass.t)
      : HELD_BALL_HEIGHT;
    return { x: pos.x, y: pos.y + arc, z: arc + base };
  }
  const z = pos.z ?? HELD_BALL_HEIGHT;
  if (hand) return { x: hand.x, y: hand.y, z };
  return { x: pos.x, y: pos.y - (HELD_BALL_HEIGHT - z), z };
}

/** Du fond vers l'avant. À profondeur égale, le poseur d'écran reste devant. */
export function depthOrder<T extends { y: number; isScreener: boolean }>(items: T[]): T[] {
  return [...items].sort((a, b) =>
    Math.round(a.y) - Math.round(b.y) || Number(a.isScreener) - Number(b.isScreener)
  );
}

export interface ViewContext {
  preferred: CourtViewKind;
  isPlayerMode: boolean;
  presentMode: boolean;
  liveMatch: boolean;
  /** Préparation, enregistrement ou relecture d'un enregistrement manuel. */
  manualBusy: boolean;
  exporting: boolean;
}

export function isTiltedViewAvailable(ctx: ViewContext): boolean {
  return (ctx.isPlayerMode || ctx.presentMode) && !ctx.liveMatch && !ctx.manualBusy;
}

export function resolveCourtView(ctx: ViewContext): CourtViewKind {
  return ctx.preferred === 'tilted' && isTiltedViewAvailable(ctx) && !ctx.exporting
    ? 'tilted'
    : 'classic';
}
```

- [ ] **Step 4: Vérifier la réussite**

Run: `npx vitest run src/lib/logic/__tests__/tiltedView.test.ts && npm run type-check`
Expected: PASS, aucune erreur de type.

- [ ] **Step 5: Commit et push**

```bash
git add src/lib/logic/tiltedView.ts src/lib/logic/__tests__/tiltedView.test.ts
git commit -m "feat(vue-inclinee): geometrie pure et choix de la vue"
git push
```

### Task 2: Main du porteur partagée et description de la passe

**Files:**
- Modify: `src/lib/logic/geometry.ts` (avant `computeBallFrame`)
- Modify: `src/components/Player.tsx:1063-1082`
- Modify: `src/lib/logic/playback/frameResolver.ts` (`PlaybackFrame`, retour de `resolveFrameAt`)
- Test: `src/lib/logic/__tests__/tiltedBallFrame.test.ts`

- [ ] **Step 1: Relire `docs/SCREEN-ENGINE.md`** (règle 1bis)

- [ ] **Step 2: Écrire les tests**

```typescript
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
```

- [ ] **Step 3: Vérifier l'échec**

Run: `npx vitest run src/lib/logic/__tests__/tiltedBallFrame.test.ts`
Expected: FAIL, `carrierHandPosition` absent.

- [ ] **Step 4: Extraire la main du porteur**

Dans `geometry.ts` :

```typescript
/** Position au sol du ballon dans la main dominante, selon l'orientation du
 *  buste (degrés, sens horaire). Partagée par les deux vues du terrain. */
export function carrierHandPosition(
  carrier: Point,
  orientation: number,
  dominantHand: 'right' | 'left' = 'right'
): Point {
  const localX = (dominantHand === 'left' ? -1 : 1) * 16;
  const localY = -16;
  const rad = (orientation * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  return {
    x: carrier.x + localX * cos - localY * sin,
    y: carrier.y + localX * sin + localY * cos,
  };
}
```

Dans `Player.tsx`, importer la fonction et remplacer la première branche de `Ball` :

```tsx
  if (!inFlight && carrierPos && carrierOrientation !== undefined) {
    p = {
      ...carrierHandPosition(carrierPos, carrierOrientation, dominantHand),
      ...(pos?.z !== undefined ? { z: pos.z } : {}),
    };
  } else if (!p && carrierPos) {
```

- [ ] **Step 5: Exposer la passe**

Dans `PlaybackFrame`, après `ballInFlight` :

```typescript
  /** Descriptif, pour l'affichage seulement : passe en vol et avancement 0–1. */
  ballPass?: { kind: 'direct' | 'lob' | 'bounce' | 'skip'; t: number };
```

Dans l'objet renvoyé par `resolveFrameAt`, après `ballInFlight: ball.inFlight,` :

```typescript
    ...(ball.inFlight ? { ballPass: { kind: passKind ?? 'direct', t: passLocalT } } : {}),
```

- [ ] **Step 6: Lancer les tests ciblés et les garde-fous**

Run: `npx vitest run tiltedBallFrame d3PassTrajectories ballPhysics screen overlap userJson useCourtFrame Player`
Expected: PASS partout. Un écart sur un test existant signale une régression : ne pas modifier ce test pour le faire passer.

- [ ] **Step 7: Commit et push**

```bash
git add src/lib/logic/geometry.ts src/components/Player.tsx src/lib/logic/playback/frameResolver.ts src/lib/logic/__tests__/tiltedBallFrame.test.ts
git commit -m "refactor(ballon): main du porteur partagee et passe decrite dans la frame"
git push
```

### Task 3: Préférence locale

**Files:**
- Create: `src/hooks/useCourtViewPreference.ts`
- Test: `src/hooks/__tests__/useCourtViewPreference.test.tsx`

- [ ] **Step 1: Écrire les tests**

```tsx
// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, renderHook } from '@testing-library/react';
import { useCourtViewPreference } from '../useCourtViewPreference';

const KEY = 'bt:courtView:v1';
beforeEach(() => window.localStorage.clear());
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe('useCourtViewPreference', () => {
  it('démarre en vue classique', () => {
    expect(renderHook(() => useCourtViewPreference()).result.current[0]).toBe('classic');
  });

  it('retient le choix', () => {
    const first = renderHook(() => useCourtViewPreference());
    act(() => first.result.current[1]('tilted'));
    expect(window.localStorage.getItem(KEY)).toBe('tilted');
    first.unmount();
    expect(renderHook(() => useCourtViewPreference()).result.current[0]).toBe('tilted');
  });

  it('ignore une valeur illisible', () => {
    window.localStorage.setItem(KEY, '{oups');
    expect(renderHook(() => useCourtViewPreference()).result.current[0]).toBe('classic');
  });

  it('fonctionne sans stockage', () => {
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => { throw new Error('bloqué'); });
    const { result } = renderHook(() => useCourtViewPreference());
    act(() => result.current[1]('tilted'));
    expect(result.current[0]).toBe('tilted');
  });
});
```

- [ ] **Step 2: Vérifier l'échec**

Run: `npx vitest run useCourtViewPreference`
Expected: FAIL, module introuvable.

- [ ] **Step 3: Implémenter**

```typescript
'use client';

import { useCallback, useEffect, useState } from 'react';
import type { CourtViewKind } from '@/lib/logic/tiltedView';

const STORAGE_KEY = 'bt:courtView:v1';

/** Préférence d'affichage, hors AppState : ni undo, ni export, ni partage. */
export function useCourtViewPreference(): [CourtViewKind, (view: CourtViewKind) => void] {
  const [view, setViewState] = useState<CourtViewKind>('classic');

  useEffect(() => {
    try {
      if (window.localStorage.getItem(STORAGE_KEY) === 'tilted') setViewState('tilted');
    } catch {
      // Stockage indisponible : vue classique.
    }
  }, []);

  const setView = useCallback((next: CourtViewKind) => {
    setViewState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Le choix reste valable pour la session.
    }
  }, []);

  return [view, setView];
}
```

- [ ] **Step 4: Vérifier la réussite**

Run: `npx vitest run useCourtViewPreference`
Expected: 4 tests PASS.

- [ ] **Step 5: Commit et push**

```bash
git add src/hooks/useCourtViewPreference.ts src/hooks/__tests__/useCourtViewPreference.test.tsx
git commit -m "feat(vue-inclinee): preference d'affichage locale"
git push
```

### Task 4: Sol, paniers et cadrage

**Files:**
- Create: `src/components/court/tilted/TiltedFloor.tsx`, `src/components/court/tilted/TiltedHoop.tsx`
- Modify: `src/components/Court.tsx`, `src/components/CourtView.tsx`
- Test: `src/components/__tests__/CourtView.tilted.test.tsx`

- [ ] **Step 1: Écrire les tests**

Créer le fichier. Reprendre **à l'identique** de `CourtView.playerMode.test.tsx`
(lignes 1 à 95) l'en-tête jsdom, les imports, `beforeEach`, `beforeAll`,
`afterEach` et `renderCourt`, en ajoutant `view: 'tilted'` juste avant
`...overrides`. Ajouter :

```tsx
describe('vue inclinée', () => {
  it('incline le sol et adapte le cadre', () => {
    const { container } = renderCourt();
    expect(container.querySelector('svg[viewBox="0 0 600 505"]')).not.toBeNull();
    expect(container.querySelector('[data-court-floor]')?.getAttribute('transform')).toMatch(/^translate\(0 60\) scale\(1 0\.766/);
    expect(container.querySelectorAll('[data-tilted-hoop]')).toHaveLength(1);
  });

  it('dessine deux paniers sur terrain complet', () => {
    const { container } = renderCourt({ state: { ...makeInitialState(), fullCourt: true } });
    expect(container.querySelector('svg[viewBox="0 0 600 902"]')).not.toBeNull();
    expect(container.querySelectorAll('[data-tilted-hoop]')).toHaveLength(2);
  });

  it('laisse la vue classique inchangée', () => {
    const { container } = renderCourt({ view: undefined });
    expect(container.querySelector('svg[viewBox="0 0 600 560"]')).not.toBeNull();
    expect(container.querySelector('[data-court-floor]')?.hasAttribute('transform')).toBe(false);
    expect(container.querySelector('[data-tilted-hoop]')).toBeNull();
    expect(container.querySelector('[data-flat-hoop]')).not.toBeNull();
  });

  it('interdit le déplacement même hors mode lecteur', () => {
    const { container, props } = renderCourt({ isPlayerMode: false });
    const player = container.querySelector('g[data-id="O1"]')!;
    fireEvent.pointerDown(player, { button: 0, pointerId: 1, clientX: 300, clientY: 470 });
    fireEvent.pointerMove(player, { pointerId: 1, clientX: 380, clientY: 400 });
    vi.advanceTimersByTime(50);
    fireEvent.pointerUp(player, { pointerId: 1, clientX: 380, clientY: 400 });
    expect(props.onBeginPlayerDrag).not.toHaveBeenCalled();
    expect(props.onMoveAttackerDuringDrag).not.toHaveBeenCalled();
    expect(props.onMoveAttacker).not.toHaveBeenCalled();
  });

  it('interdit de tracer', () => {
    const { container, props } = renderCourt({
      isPlayerMode: false, state: { ...makeInitialState(), tool: 'cut' as Tool },
    });
    const player = container.querySelector('g[data-id="O1"]')!;
    fireEvent.pointerDown(player, { button: 0, pointerId: 1, clientX: 300, clientY: 470 });
    fireEvent.pointerMove(player, { pointerId: 1, clientX: 380, clientY: 300 });
    fireEvent.pointerUp(player, { pointerId: 1, clientX: 380, clientY: 300 });
    expect(props.onAddAnnotation).not.toHaveBeenCalled();
  });
});
```

- [ ] **Step 2: Vérifier l'échec**

Run: `npx vitest run CourtView.tilted`
Expected: FAIL, cadre `0 0 600 505` absent.

- [ ] **Step 3: Créer le sol et le panier**

`TiltedFloor.tsx` :

```tsx
import { COURT, FULL_COURT_HEIGHT } from '@/lib/data/court';
import { FLOOR_THICKNESS, liftY } from '@/lib/logic/tiltedView';

const EDGE = { classic: '#9c6b3c', blackboard: '#0b0f14', modern: '#1e293b' } as const;

/** Tranche avant du parquet, dans le repère du sol. */
export function TiltedFloor({ fullCourt, theme = 'classic' }: {
  fullCourt: boolean;
  theme?: keyof typeof EDGE;
}) {
  return (
    <rect
      x={0}
      y={fullCourt ? FULL_COURT_HEIGHT : COURT.height}
      width={COURT.width}
      height={-liftY(FLOOR_THICKNESS)}
      fill={EDGE[theme]}
    />
  );
}
```

`TiltedHoop.tsx` :

```tsx
import { BACKBOARD_HALF_WIDTH, HOOP, HOOP_OPPOSITE, HOOP_RADIUS } from '@/lib/data/court';
import { BACKBOARD_BOTTOM, BACKBOARD_TOP, RIM_HEIGHT, liftY } from '@/lib/logic/tiltedView';

const NET_STRANDS = Array.from({ length: 8 }, (_, i) => (i * Math.PI) / 4);

/** Panier en relief. `far` : au fond, face à la caméra. `near` : vu de dos. */
export function TiltedHoop({ end }: { end: 'far' | 'near' }) {
  const hoop = end === 'far' ? HOOP : HOOP_OPPOSITE;
  const toBaseline = end === 'far' ? -1 : 1;
  const boardY = hoop.y + toBaseline * 11;
  const poleY = hoop.y + toBaseline * 67;
  const boardTop = boardY + liftY(BACKBOARD_TOP);
  const rimY = hoop.y + liftY(RIM_HEIGHT);
  const netY = hoop.y + liftY(RIM_HEIGHT - 16);

  const support = (
    <path
      d={`M ${hoop.x} ${poleY} V ${poleY + liftY(120)} L ${hoop.x} ${boardY + liftY(125)}`}
      fill="none" stroke="#475569" strokeWidth={7} strokeLinejoin="round"
    />
  );
  const board = (
    <g>
      <rect
        x={hoop.x - BACKBOARD_HALF_WIDTH} y={boardTop}
        width={BACKBOARD_HALF_WIDTH * 2}
        height={liftY(BACKBOARD_BOTTOM) - liftY(BACKBOARD_TOP)}
        fill="#ffffff" fillOpacity={end === 'far' ? 0.8 : 0.35}
        stroke="#475569" strokeWidth={1.5}
      />
      {end === 'far' && (
        <rect
          x={hoop.x - 11} y={boardY + liftY(131)} width={22}
          height={liftY(114) - liftY(131)}
          fill="none" stroke="#ea580c" strokeWidth={1.5}
        />
      )}
    </g>
  );
  const basket = (
    <g>
      {NET_STRANDS.map((a) => (
        <line
          key={a}
          x1={hoop.x + HOOP_RADIUS * Math.cos(a)} y1={rimY + HOOP_RADIUS * Math.sin(a)}
          x2={hoop.x + 5 * Math.cos(a)} y2={netY + 5 * Math.sin(a)}
          stroke="#ffffff" strokeWidth={1.2}
        />
      ))}
      <circle cx={hoop.x} cy={rimY} r={HOOP_RADIUS} fill="none" stroke="#ea580c" strokeWidth={2.5} />
    </g>
  );

  return (
    <g data-tilted-hoop={end} pointerEvents="none">
      {end === 'far' ? <>{support}{board}{basket}</> : <>{basket}{board}{support}</>}
    </g>
  );
}
```

- [ ] **Step 4: Rendre le panier à plat facultatif**

Dans `Court.tsx`, ajouter `hideHoop = false` / `hideHoop?: boolean` aux props de
`HalfCourt`. Entourer les trois éléments consécutifs planche (`<rect>`), attache
(`<line>`) et anneau (`<circle>`) par :

```tsx
      {!hideHoop && (
        <g data-flat-hoop>
          {/* planche, attache et anneau : éléments existants inchangés */}
        </g>
      )}
```

Ajouter `hideHoops?: boolean` à `CourtBackgroundProps`, `hideHoops = false` à la
déstructuration, puis `hideHoop={hideHoops}` aux deux appels `<HalfCourt />`.

- [ ] **Step 5: Brancher `CourtView`**

Imports :

```tsx
import { TiltedFloor } from './court/tilted/TiltedFloor';
import { TiltedHoop } from './court/tilted/TiltedHoop';
import { TILT_SCALE_Y, courtViewport, type CourtViewKind } from '@/lib/logic/tiltedView';
```

Prop, après `readOnly?: boolean;` :

```tsx
  /** Vue du terrain. `tilted` force la lecture seule. Default 'classic'. */
  view?: CourtViewKind;
```

Remplacer `const readOnly = …` (ligne 209) :

```tsx
  const view = props.view ?? 'classic';
  const tilted = view === 'tilted';
  const readOnly = !!props.readOnly || !!props.recordedFrame || tilted;
```

Remplacer `fullCourtRef` et `courtViewBoxHeight` (lignes 226-232) :

```tsx
  const viewport = courtViewport(view, state.fullCourt);
  const viewportHeightRef = useRef(viewport.height);
  viewportHeightRef.current = viewport.height;
  const courtViewBoxHeight = useCallback(() => viewportHeightRef.current, []);
```

Remplacer l'effet de recadrage (`prevFullCourtRef`) :

```tsx
  // Changement de terrain ou de vue : on recadre, sinon le zoom/pan calculé
  // pour l'ancien viewBox laisse le terrain hors champ.
  const prevViewportHeightRef = useRef(viewport.height);
  useEffect(() => {
    if (prevViewportHeightRef.current === viewport.height) return;
    prevViewportHeightRef.current = viewport.height;
    const metrics = readMetrics();
    if (!metrics) return;
    setTransform(fitCamera(metrics, COURT.width, courtViewBoxHeight()));
  }, [viewport.height, courtViewBoxHeight, readMetrics]);
```

Dans l'effet qui calcule `screenScale`, remplacer les dépendances par
`[transform, viewport.height]`. Dans le `<svg>`, utiliser
`` viewBox={`0 0 ${viewport.width} ${viewport.height}`} ``.

Juste après `<g ref={contentRef} …>`, ouvrir le groupe du sol, et le fermer juste
avant la fermeture de `contentRef` :

```tsx
          <g
            data-court-floor
            transform={tilted ? `translate(0 ${viewport.headroom}) scale(1 ${TILT_SCALE_Y})` : undefined}
          >
          {tilted && <TiltedFloor fullCourt={state.fullCourt} theme={state.courtTheme} />}
```

Ajouter `hideHoops={tilted}` à `<CourtBackground>`, puis à sa suite :

```tsx
          {tilted && <TiltedHoop end="far" />}
```

Juste avant la fermeture du groupe du sol :

```tsx
          {tilted && state.fullCourt && <TiltedHoop end="near" />}
          </g>
```

- [ ] **Step 6: Vérifier**

Run: `npx vitest run CourtView camera && npm run type-check`
Expected: PASS, y compris tous les tests `CourtView.*` existants.

- [ ] **Step 7: Commit et push**

```bash
git add src/components src/lib
git commit -m "feat(vue-inclinee): sol, paniers en relief et cadrage"
git push
```

---

# Lot 2 — Joueurs et ballon (aucun effet visible)

### Task 5: Socles, profondeur et textes redressés

**Files:**
- Create: `src/components/court/tilted/TiltedPawn.tsx`
- Modify: `src/components/court/CourtPlayersLayer.tsx`, `src/components/Player.tsx`, `src/components/CourtView.tsx`
- Test: `src/components/__tests__/CourtView.tilted.test.tsx`

- [ ] **Step 1: Ajouter les tests** dans `describe('vue inclinée')`

```tsx
  it('pose chaque joueur sur un socle, du plus loin au plus proche', () => {
    const { container } = renderCourt();
    const pawns = Array.from(container.querySelectorAll('[data-pawn-y]'));
    expect(pawns).toHaveLength(10);
    const ys = pawns.map((p) => Math.round(Number(p.getAttribute('data-pawn-y'))));
    expect(ys).toEqual([...ys].sort((a, b) => a - b));
  });

  it('redresse le numéro des joueurs', () => {
    const { container } = renderCourt();
    expect(container.querySelector('g[data-id="O1"] .bt-jersey')?.getAttribute('transform')).toContain('scale(1 1.30');
  });

  it('dessine les tracés sous les joueurs', () => {
    const base = makeInitialState();
    const state = {
      ...base,
      steps: base.steps.map((step, i) => i !== 0 ? step : {
        ...step,
        annotations: [{
          type: 'cut' as const, fromId: 'O2' as const,
          from: step.off.O2, to: { x: step.off.O2.x, y: step.off.O2.y - 60 },
        }],
      }),
    };
    const order = (view: 'classic' | 'tilted') => {
      const { container, unmount } = renderCourt({ state, view });
      const line = container.querySelector('[data-annotation-idx]')!;
      const player = container.querySelector('g[data-id="O1"]')!;
      const lineFirst = !!(line.compareDocumentPosition(player) & Node.DOCUMENT_POSITION_FOLLOWING);
      unmount();
      return lineFirst;
    };
    expect(order('tilted')).toBe(true);
    expect(order('classic')).toBe(false);
  });

  it('ne met ni socle ni texte redressé en vue classique', () => {
    const { container } = renderCourt({ view: 'classic' });
    expect(container.querySelector('[data-pawn-y]')).toBeNull();
    expect(container.querySelector('.bt-jersey')?.hasAttribute('transform')).toBe(false);
  });
```

- [ ] **Step 2: Vérifier l'échec**

Run: `npx vitest run CourtView.tilted`
Expected: FAIL, 0 socle au lieu de 10.

- [ ] **Step 3: Créer `TiltedPawn.tsx`**

```tsx
import type { ReactNode } from 'react';
import type { Point } from '@/lib/types';
import { PLAYER_RADIUS } from '@/lib/data/court';
import { PAWN_HEIGHT, liftY } from '@/lib/logic/tiltedView';

const COLORS = {
  attacker: { side: '#993C1D', top: '#F5C4B3', stroke: '#4A1B0C' },
  defender: { side: '#185FA5', top: '#B5D4F4', stroke: '#042C53' },
} as const;

/** Socle sous un joueur. La position au sol n'est jamais modifiée. */
export function TiltedPawn({ pos, isAttacker, children }: {
  pos: Point;
  isAttacker: boolean;
  children: ReactNode;
}) {
  const c = isAttacker ? COLORS.attacker : COLORS.defender;
  const r = PLAYER_RADIUS;
  const lift = liftY(PAWN_HEIGHT);
  const top = pos.y + lift;
  return (
    <g data-pawn-y={pos.y}>
      <g pointerEvents="none">
        <circle cx={pos.x} cy={pos.y + 2} r={r * 1.2} fill="#000000" opacity={0.18} />
        <path
          d={`M ${pos.x - r} ${top} V ${pos.y} A ${r} ${r} 0 0 0 ${pos.x + r} ${pos.y} V ${top} Z`}
          fill={c.side} stroke={c.stroke} strokeWidth={1}
        />
        <circle cx={pos.x} cy={top} r={r} fill={c.top} stroke={c.stroke} strokeWidth={1} />
      </g>
      <g transform={`translate(0 ${lift})`}>{children}</g>
    </g>
  );
}
```

- [ ] **Step 4: Redresser numéro et nom dans `Player.tsx`**

Importer `uprightTransform`. Ajouter `uprightText?: boolean;` à `PlayerProps`
(commentaire : `/** Vue inclinée : numéro et nom restent face à la caméra. */`)
et `uprightText = false,` à la déstructuration.

Sur le `<text className="bt-jersey">` :

```tsx
        transform={uprightText ? uprightTransform(pos.x, pos.y - r * 0.05) : undefined}
```

Sur le `<text className="bt-player-name">`, remplacer `y` et ajouter `transform` ;
le nom descend de 12 px de plus pour passer sous le socle :

```tsx
          y={pos.y + r + (uprightText ? 24 : 12)}
          transform={uprightText ? uprightTransform(pos.x, pos.y + r + 24) : undefined}
```

- [ ] **Step 5: Trier et surélever dans `CourtPlayersLayer.tsx`**

Ajouter les imports de `Fragment` et `ReactNode` depuis `react`, de `TiltedPawn`
et de `depthOrder`. Ajouter `tilted?: boolean` aux props et `tilted = false` à la
déstructuration. Remplacer tout le `return` par :

```tsx
  interface SpriteItem {
    key: string;
    pos: Point;
    y: number;
    isAttacker: boolean;
    isScreener: boolean;
    node: ReactNode;
  }

  const attackerItem = (id: AttackerId, pos: Point, isScreener: boolean): SpriteItem => ({
    key: isScreener ? `screener-${id}` : id,
    pos,
    y: pos.y,
    isAttacker: true,
    isScreener,
    node: (
      <Player
        id={id}
        pos={pos}
        isAttacker
        isForcedScreener={id === forcedScreenerId}
        isSelected={id === selectedPlayerId}
        showLockBadges={state.showLockBadges !== false}
        showForcedScreenerBadge={state.showForcedScreenerBadge !== false}
        orientation={frame.attVisuals[id]?.orientation}
        gazeOrientation={screenerGazeOverride(id, frame) ?? frame.attVisuals[id]?.gazeOrientation}
        facing={frame.attVisuals[id]?.facing}
        armBallSide={frame.attVisuals[id]?.armBallSide}
        armManSide={frame.attVisuals[id]?.armManSide}
        isScreening={frame.attackerIsScreening?.[id] === true}
        isCarrier={id === frame.carrier}
        isShooting={id === frame.carrier && hasShotOutcome(state.steps[frame.stepIdx])}
        dominantHand={state.attackerHands?.[id] ?? 'right'}
        isActivelyDribbling={frame.attVisuals[id]?.isActivelyDribbling}
        isPostShotRecovery={frame.attVisuals[id]?.isPostShotRecovery}
        isPassing={frame.attVisuals[id]?.isPassing}
        isCutting={frame.attVisuals[id]?.isCutting}
        name={state.playerNames?.[id]}
        number={state.playerNumbers?.[id]}
        showName={state.showPlayerNames !== false}
        uprightText={tilted}
      />
    ),
  });

  const defenderItem = (id: DefenderId, p: ComputedDefense[DefenderId]): SpriteItem => ({
    key: id,
    pos: p,
    y: p.y,
    isAttacker: false,
    isScreener: false,
    node: (
      <Player
        id={id}
        pos={p}
        isAttacker={false}
        isCarrierDefender={p.isCarrierDefender}
        isLate={p.late}
        onScreen={p.onScreen}
        screenPhase={p.screenPhase}
        helpFactor={p.helpFactor}
        facing={p.facing}
        isOverridden={!!state.steps[state.activeStep]?.defenseOverrides?.[id]}
        closingOut={p.closingOut}
        overClosed={p.overClosed}
        closeoutQuality={p.closeoutQuality}
        weakSideAnchor={p.weakSideAnchor}
        blitzRecovering={p.blitzRecovering}
        denying={p.denying}
        pnrRole={p.pnrRole}
        rotation={p.rotation}
        transitionRole={p.transitionRole}
        mismatchSeverity={p.mismatchSeverity}
        scrammedThisStep={p.scrammedThisStep}
        mismatchThreshold={state.mismatchThreshold ?? 2}
        showMismatchBadges={state.showMismatchBadges !== false}
        orientation={p.orientation}
        gazeOrientation={p.gazeOrientation}
        armBallSide={p.armBallSide}
        armManSide={p.armManSide}
        showStateRings={state.showStateRings !== false}
        showLockBadges={state.showLockBadges !== false}
        showLateRing={state.showLateRing !== false}
        showCloseoutRing={state.showCloseoutRing !== false}
        showDenyingRing={state.showDenyingRing !== false}
        isSelected={selectedDefenders?.has(id) || id === selectedPlayerId}
        name={state.playerNames?.[id]}
        number={state.playerNumbers?.[id]}
        showName={state.showPlayerNames !== false}
        uprightText={tilted}
      />
    ),
  });

  // Ordre classique inchangé : attaquants, défenseurs, puis poseurs.
  const items: SpriteItem[] = [
    ...(showAttackers
      ? (Object.entries(frame.off) as [AttackerId, Point][])
          .filter(([id]) => !screenerIds.has(id))
          .map(([id, pos]) => attackerItem(id, pos, false))
      : []),
    ...(showDefenders
      ? (Object.entries(frame.defPos) as [DefenderId, ComputedDefense[DefenderId]][])
          .map(([id, p]) => defenderItem(id, p))
      : []),
    ...(showAttackers
      ? Array.from(screenerIds)
          .filter((id) => !!frame.off[id])
          .map((id) => attackerItem(id, frame.off[id], true))
      : []),
  ];

  return (
    <g>
      {(tilted ? depthOrder(items) : items).map((item) => tilted ? (
        <TiltedPawn key={item.key} pos={item.pos} isAttacker={item.isAttacker}>
          {item.node}
        </TiltedPawn>
      ) : (
        <Fragment key={item.key}>{item.node}</Fragment>
      ))}
    </g>
  );
```

- [ ] **Step 6: Déplacer les tracés dans `CourtView`**

Couper le bloc qui commence par `{/* ---- Annotations + preview ---- */}` (son
`<g>…</g>` complet, sans les poignées qui suivent) et l'affecter, sans le
modifier, à une constante placée juste avant le `return` du composant :

```tsx
  const annotationsLayer = (
    <g>
      {/* contenu existant du bloc, déplacé tel quel */}
    </g>
  );
```

À son ancien emplacement :

```tsx
        {!tilted && annotationsLayer}
```

Juste avant `{/* ---- Sprites joueurs ---- */}` :

```tsx
        {/* Vue inclinée : une flèche au sol ne doit pas traverser un pion. */}
        {tilted && annotationsLayer}
```

Ajouter `tilted={tilted}` à `<CourtPlayersLayer>`.

- [ ] **Step 7: Vérifier**

Run: `npx vitest run CourtView Player screen overlap userJson && npm run type-check`
Expected: PASS.

- [ ] **Step 8: Commit et push**

```bash
git add src/components
git commit -m "feat(vue-inclinee): joueurs sur socles et ordre de profondeur"
git push
```

### Task 6: Ballon en hauteur

**Files:**
- Create: `src/components/court/tilted/TiltedBall.tsx`
- Modify: `src/components/Player.tsx` (`Ball`), `src/components/CourtView.tsx`
- Test: `src/components/__tests__/TiltedBall.test.tsx`

- [ ] **Step 1: Écrire les tests**

```tsx
// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { TiltedBall } from '../court/tilted/TiltedBall';
import { liftY } from '@/lib/logic/tiltedView';

afterEach(cleanup);
const attr = (c: HTMLElement, sel: string, name: string) =>
  Number(c.querySelector(sel)!.getAttribute(name));

describe('TiltedBall', () => {
  it('sépare l’ombre au sol et le ballon en vol', () => {
    const { container } = render(
      <svg><TiltedBall pos={{ x: 200, y: 160, z: 40 }} inFlight pass={{ kind: 'lob', t: 0.5 }} /></svg>
    );
    expect(attr(container, '[data-ball-shadow]', 'cy')).toBe(200);
    expect(attr(container, '[data-ball-y]', 'data-ball-y')).toBeCloseTo(200 + liftY(65));
  });

  it('suit la main du porteur', () => {
    const { container } = render(
      <svg>
        <TiltedBall
          pos={{ x: 0, y: 0, z: 25 }} inFlight={false}
          carrierPos={{ x: 100, y: 100 }} carrierOrientation={0} dominantHand="left"
        />
      </svg>
    );
    expect(attr(container, '[data-ball-shadow]', 'cx')).toBe(84);
    expect(attr(container, '[data-ball-shadow]', 'cy')).toBe(84);
  });
});
```

- [ ] **Step 2: Vérifier l'échec**

Run: `npx vitest run TiltedBall`
Expected: FAIL, module introuvable.

- [ ] **Step 3: Extraire `BallSprite` dans `Player.tsx`**

Dans `Ball`, déplacer sans le modifier le groupe
`` <g transform={`translate(${p.x}, ${p.y})`}> `` (disque, nervures et reflet)
dans une fonction exportée, en y remplaçant `p.x` et `p.y` par `x` et `y` :

```tsx
/** Dessin du ballon seul, partagé par les deux vues. */
export function BallSprite({ x, y, r, inFlight }: {
  x: number; y: number; r: number; inFlight?: boolean;
}) {
  const seamColor = '#1F140A';
  return (
    <g transform={`translate(${x}, ${y})`}>
      <circle cx={0} cy={0} r={r} fill="#FF6A00" stroke={inFlight ? '#FFFFFF' : '#2D1602'} strokeWidth={inFlight ? 1.8 : 1.2} />
      <line x1={0} y1={-r} x2={0} y2={r} stroke={seamColor} strokeWidth={0.9} />
      <line x1={-r} y1={0} x2={r} y2={0} stroke={seamColor} strokeWidth={0.9} />
      <path d={`M ${-r * 0.707} ${-r * 0.707} Q ${-r * 0.22} 0 ${-r * 0.707} ${r * 0.707}`} fill="none" stroke={seamColor} strokeWidth={0.8} />
      <path d={`M ${r * 0.707} ${-r * 0.707} Q ${r * 0.22} 0 ${r * 0.707} ${r * 0.707}`} fill="none" stroke={seamColor} strokeWidth={0.8} />
      <ellipse cx={-r * 0.32} cy={-r * 0.32} rx={r * 0.26} ry={r * 0.14} transform={`rotate(-40, ${-r * 0.32}, ${-r * 0.32})`} fill="#FFFFFF" opacity={0.42} />
    </g>
  );
}
```

À sa place dans `Ball` : `<BallSprite x={p.x} y={p.y} r={r} inFlight={inFlight} />`,
et supprimer la constante `seamColor` devenue inutile dans `Ball`.

- [ ] **Step 4: Créer `TiltedBall.tsx`**

```tsx
import type { Point } from '@/lib/types';
import { carrierHandPosition } from '@/lib/logic/geometry';
import { ballOnGround, liftY, uprightTransform, type PassKind } from '@/lib/logic/tiltedView';
import { BallSprite } from '../../Player';

const RADIUS = 7.5;

export function TiltedBall({ pos, inFlight, carrierPos, carrierOrientation, dominantHand, pass }: {
  pos: Point;
  inFlight: boolean;
  carrierPos?: Point;
  carrierOrientation?: number;
  dominantHand?: 'right' | 'left';
  pass?: { kind: PassKind; t: number };
}) {
  const hand = carrierPos && carrierOrientation !== undefined
    ? carrierHandPosition(carrierPos, carrierOrientation, dominantHand)
    : undefined;
  const ground = ballOnGround({ pos, inFlight, hand, pass });
  const y = ground.y + liftY(ground.z);
  return (
    <g pointerEvents="none">
      <circle
        data-ball-shadow cx={ground.x} cy={ground.y} r={7}
        fill="#000000" opacity={Math.max(0.12, 0.35 - ground.z * 0.002)}
      />
      <g data-ball-y={y} transform={uprightTransform(ground.x, y)}>
        <BallSprite x={ground.x} y={y} r={RADIUS} inFlight={inFlight} />
      </g>
    </g>
  );
}
```

- [ ] **Step 5: Brancher dans `CourtView`**

Importer `TiltedBall` et remplacer `<Ball … />` :

```tsx
        {tilted ? (
          <TiltedBall
            pos={frame.ballPos}
            inFlight={frame.ballInFlight}
            carrierPos={frame.off[frame.carrier]}
            carrierOrientation={frame.attVisuals[frame.carrier]?.orientation}
            dominantHand={state.attackerHands?.[frame.carrier] ?? 'right'}
            pass={frame.ballPass}
          />
        ) : (
          <Ball
            pos={frame.ballPos}
            carrierPos={frame.off[frame.carrier]}
            carrierOrientation={frame.attVisuals[frame.carrier]?.orientation}
            dominantHand={state.attackerHands?.[frame.carrier] ?? 'right'}
            inFlight={frame.ballInFlight}
          />
        )}
```

- [ ] **Step 6: Vérifier**

Run: `npx vitest run TiltedBall CourtView Player ballPhysics && npm run type-check`
Expected: PASS.

- [ ] **Step 7: Commit et push**

```bash
git add src/components
git commit -m "feat(vue-inclinee): ballon en hauteur et ombre au sol"
git push
```

---

# Lot 3 — Bascule (la vue devient accessible)

### Task 7: Bouton et branchement

**Files:**
- Create: `src/components/court/CourtViewToggle.tsx`
- Modify: `src/app/page.tsx`
- Test: `src/components/__tests__/CourtViewToggle.test.tsx`

- [ ] **Step 1: Écrire les tests**

```tsx
// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { CourtViewToggle } from '../court/CourtViewToggle';

afterEach(cleanup);

describe('CourtViewToggle', () => {
  it.each([['classic', 'false', 'tilted'], ['tilted', 'true', 'classic']] as const)(
    'depuis %s, annonce l’état et demande l’autre vue', (view, pressed, next) => {
      const onChange = vi.fn();
      render(<CourtViewToggle view={view} onChange={onChange} />);
      const button = screen.getByRole('button', { name: 'Vue inclinée' });
      expect(button.getAttribute('aria-pressed')).toBe(pressed);
      fireEvent.click(button);
      expect(onChange).toHaveBeenCalledWith(next);
    }
  );
});
```

Le nom accessible reste fixe : `aria-pressed` porte l'état. Le texte visible,
lui, indique la vue vers laquelle on bascule.

- [ ] **Step 2: Vérifier l'échec**

Run: `npx vitest run CourtViewToggle`
Expected: FAIL, module introuvable.

- [ ] **Step 3: Créer le bouton**

```tsx
'use client';

import { Box, Square } from 'lucide-react';
import type { CourtViewKind } from '@/lib/logic/tiltedView';

export function CourtViewToggle({ view, onChange, belowHeader = false }: {
  view: CourtViewKind;
  onChange: (view: CourtViewKind) => void;
  /** Mode lecteur : laisse la place à l'en-tête posé sur le terrain. */
  belowHeader?: boolean;
}) {
  const tilted = view === 'tilted';
  return (
    <button
      type="button"
      className={`bt-court-view-toggle${belowHeader ? ' below-header' : ''}`}
      aria-label="Vue inclinée"
      aria-pressed={tilted}
      onClick={() => onChange(tilted ? 'classic' : 'tilted')}
    >
      {tilted ? <Square size={18} aria-hidden /> : <Box size={18} aria-hidden />}
      <span>{tilted ? 'Vue classique' : 'Vue inclinée'}</span>
    </button>
  );
}
```

- [ ] **Step 4: Brancher `page.tsx`**

Imports :

```tsx
import { useCourtViewPreference } from '@/hooks/useCourtViewPreference';
import { CourtViewToggle } from '@/components/court/CourtViewToggle';
import { isTiltedViewAvailable, resolveCourtView, type ViewContext } from '@/lib/logic/tiltedView';
```

Juste après la déclaration de `matchLoop`. Ne pas la placer après `manualBusy` : `matchLoop` n'y existe pas encore.

```tsx
  const [preferredCourtView, setPreferredCourtView] = useCourtViewPreference();
  const courtViewContext: ViewContext = {
    preferred: preferredCourtView,
    isPlayerMode,
    presentMode,
    liveMatch: matchLoop.matchState != null,
    manualBusy,
    exporting: exportT !== null,
  };
```

Dans `.court-stage`, juste avant `<CourtView` :

```tsx
            {isTiltedViewAvailable(courtViewContext) && (
              <CourtViewToggle
                view={preferredCourtView}
                onChange={setPreferredCourtView}
                belowHeader={isPlayerMode}
              />
            )}
```

Sur `<CourtView>`, après `readOnly` :

```tsx
              view={resolveCourtView(courtViewContext)}
```

En vue inclinée, l'encart central de l'en-tête cache le panneau. La barre du bas
affiche déjà la même étape : masquer l'encart, en gardant sa place pour que le
bouton ne bouge pas à la bascule :

```tsx
                <div
                  className="player-step-info"
                  style={{ visibility: resolveCourtView(courtViewContext) === 'tilted' ? 'hidden' : undefined }}
                >
```

Dans le bloc de styles, avant `@media (max-width: 640px)` :

```css
        .bt-court-view-toggle {
          position: absolute;
          top: 14px;
          right: 14px;
          z-index: 50;
          min-height: 44px;
          padding: 8px 14px;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          border: 1px solid rgba(255, 255, 255, 0.12);
          border-radius: 10px;
          background: rgba(30, 41, 59, 0.92);
          color: #fff;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          touch-action: manipulation;
        }
        .bt-court-view-toggle.below-header {
          top: 72px;
        }
```

Dans ce `@media` :

```css
          .bt-court-view-toggle.below-header {
            top: 104px;
          }
          .bt-court-view-toggle span {
            display: none;
          }
```

- [ ] **Step 5: Vérifier**

Run: `npx vitest run CourtViewToggle tiltedView useCourtViewPreference && npm run type-check`
Expected: PASS.

- [ ] **Step 6: Commit et push**

```bash
git add src/components src/app/page.tsx
git commit -m "feat(vue-inclinee): bascule en modes lecteur et presentation"
git push
```

### Task 8: Vérification complète et documentation

**Files:**
- Modify: `AGENTS.md`, `ROADMAP.md`

- [ ] **Step 1: Lancer toute la chaîne**

Run: `npm test && npm run type-check && npm run build`
Expected: tout réussit.

- [ ] **Step 2: Vérifier à l'écran** avec `npm run dev`

- [ ] Demi-terrain et terrain complet ; attaque vers le haut et vers le bas.
- [ ] Trois thèmes de parquet, interface claire et sombre.
- [ ] Passe directe, lobée, à terre ; dribble : ombre et hauteur cohérentes, sans saut au départ ni à l'arrivée.
- [ ] Écran porteur et duel serré : numéros et orientations lisibles.
- [ ] Zone, notes et noms de joueurs lisibles. Si une note est trop écrasée, lui appliquer `uprightTransform`.
- [ ] Bascule pendant la lecture : ni arrêt, ni changement d'instant.
- [ ] Zoom, déplacement, puis bascule : terrain recadré.
- [ ] Retour à l'éditeur : vue classique, édition normale. Retour au lecteur : dernier choix retrouvé.
- [ ] Match simulé et enregistrement : vue classique, bouton absent.
- [ ] Export GIF depuis la présentation : fichier en vue classique.
- [ ] Panneau et cercle visibles en mode lecteur, sans encart devant.
- [ ] Tablette (768 × 1024) et téléphone (375 × 812) : le bouton ne couvre ni l'en-tête, ni les commandes de zoom.
- [ ] Fluidité comparée entre les deux vues sur un système de plusieurs étapes.

Toute anomalie corrigée ici reçoit d'abord un test qui la reproduit.

- [ ] **Step 3: Documenter**

Dans `AGENTS.md`, ajouter à l'index des fichiers d'affichage :

```markdown
- `src/lib/logic/tiltedView.ts` — vue inclinée : géométrie, hauteur du ballon, choix de vue
- `src/components/court/tilted/` — sol, panier, socles et ballon de la vue inclinée
```

Dans `ROADMAP.md`, ajouter aux éléments livrés :

```markdown
- 🟢 **Vue inclinée du terrain** — modes lecteur et présentation, consultation seule. Restent possibles : animation des tirs en lecture, match simulé, export. [Conception](docs/superpowers/specs/2026-12-25-vue-inclinee-design.md)
```

- [ ] **Step 4: Commit et push**

```bash
git add AGENTS.md ROADMAP.md
git commit -m "docs: vue inclinee du terrain"
git push
```
