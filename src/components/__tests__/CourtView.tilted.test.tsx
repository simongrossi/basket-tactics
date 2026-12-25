// @vitest-environment jsdom

import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { createElement, type ComponentProps } from 'react';
import { makeInitialState } from '@/lib/data/initial';
import type { AppState, Tool } from '@/lib/types';
import { CourtView } from '../CourtView';

beforeEach(() => {
  vi.useFakeTimers();
  const mockRaf = (cb: FrameRequestCallback) => setTimeout(() => cb(0), 16) as unknown as number;
  const mockCaf = (id: any) => clearTimeout(id as any);
  globalThis.requestAnimationFrame = mockRaf;
  globalThis.cancelAnimationFrame = mockCaf;
  window.requestAnimationFrame = mockRaf;
  window.cancelAnimationFrame = mockCaf;
});

beforeAll(() => {
  Object.defineProperty(window.SVGSVGElement.prototype, 'createSVGPoint', {
    configurable: true,
    value() {
      const point = {
        x: 0,
        y: 0,
        matrixTransform() {
          return { x: point.x, y: point.y };
        },
      };
      return point;
    },
  });
  Object.defineProperty(window.SVGSVGElement.prototype, 'getScreenCTM', {
    configurable: true,
    value() {
      return { inverse: () => ({}) };
    },
  });
  Object.defineProperty(window.SVGElement.prototype, 'setPointerCapture', {
    configurable: true,
    value: vi.fn(),
  });
  Object.defineProperty(window.SVGElement.prototype, 'releasePointerCapture', {
    configurable: true,
    value: vi.fn(),
  });
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.useRealTimers();
});

function renderCourt(overrides: Partial<ComponentProps<typeof CourtView>> = {}) {
  const state: AppState = { ...makeInitialState(), tool: 'move' as Tool };
  const props: ComponentProps<typeof CourtView> = {
    state,
    onMoveAttacker: vi.fn(),
    onMoveDefender: vi.fn(),
    onBeginPlayerDrag: vi.fn(),
    onMoveAttackerDuringDrag: vi.fn(),
    onMoveDefenderDuringDrag: vi.fn(),
    onCommitPlayerDrag: vi.fn(),
    onAddAnnotation: vi.fn(),
    onUpdateRule: vi.fn(),
    onApplyDefenderProfile: vi.fn(),
    onClearDefenseOverride: vi.fn(),
    onSetBallCarrier: vi.fn(),
    onSetForcedScreener: vi.fn(),
    onClearAnnotationsFor: vi.fn(),
    onSetAttackerHand: vi.fn(),
    onSetAttackerProfile: vi.fn(),
    onSetAttackerSpeedTier: vi.fn(),
    onSetAttackerOrientation: vi.fn(),
    onSetZoneOverride: vi.fn(),
    onClearZoneOverride: vi.fn(),
    onDeleteAnnotation: vi.fn(),
    onSetAnnotationFrom: vi.fn(),
    onSetAnnotationTo: vi.fn(),
    onSetAnnotationWaypoint: vi.fn(),
    onSetTool: vi.fn(),
    onAddTextNote: vi.fn(),
    onUpdateTextNote: vi.fn(),
    onRemoveTextNote: vi.fn(),
    onSetPlayerName: vi.fn(),
    onSetPlayerNumber: vi.fn(),
    isPlaying: false,
    playbackSpeed: 1,
    isPlayerMode: true,
    view: 'tilted',
    ...overrides,
  };
  return { ...render(createElement(CourtView, props)), props };
}

describe('vue inclinée', () => {
  it('incline le sol et adapte le cadre', () => {
    const { container } = renderCourt();
    expect(container.querySelector('svg[viewBox="0 0 600 505"]')).not.toBeNull();
    expect(container.querySelector('[data-court-floor]')?.getAttribute('transform')).toMatch(/^translate\(0 60\) scale\(1 0\.766/);
    expect(container.querySelectorAll('[data-tilted-hoop]')).toHaveLength(1);
  });

  it('coupe le marquage au bord du parquet en demi-terrain', () => {
    const { container } = renderCourt();
    const clip = container.querySelector('clipPath[id^="bt-tilted-floor"]')!;
    expect(clip.querySelector('rect')?.getAttribute('height')).toBe('560');
    const lines = container.querySelector('[data-court-lines]')!;
    expect(lines.getAttribute('clip-path')).toBe(`url(#${clip.id})`);
    cleanup();
    const classic = renderCourt({ view: 'classic' }).container;
    expect(classic.querySelector('[data-court-lines]')?.hasAttribute('clip-path')).toBe(false);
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
});
