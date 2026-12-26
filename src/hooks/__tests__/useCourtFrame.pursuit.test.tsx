// @vitest-environment jsdom
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { makeInitialState } from '@/lib/data/initial';
import { PLAYER_MIN_CLEARANCE_PX } from '@/lib/data/court';
import { effectiveDefensePositions } from '@/lib/logic/engine';
import { distance } from '@/lib/logic/geometry';
import type { AppState, ComputedDefense, DefenderId, Point } from '@/lib/types';
import type { DefenderPursuit } from '../useAppState';
import { useCourtFrame } from '../useCourtFrame';

vi.mock('@/lib/logic/engine', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/logic/engine')>();
  return { ...actual, effectiveDefensePositions: vi.fn() };
});

function setup(
  configure?: (state: AppState, target: ComputedDefense, snapshot: Record<DefenderId, Point>) => void,
  mode: 'pursuit' | 'release' = 'pursuit',
) {
  const state = makeInitialState();
  state.defenseSystem = 'zone';
  state.defenseMaxSpeed = 80;
  state.secondsPerStep = 2;
  for (const rule of Object.values(state.rules)) rule.maxSpeed = 80;
  const target = Object.fromEntries(Object.entries(state.defenseInitial).map(([id, pos]) => [id, {
    ...pos,
    late: false,
    helpFactor: 0,
    isCarrierDefender: id === 'D1',
    matchedTo: `O${id.slice(1)}`,
    onScreen: false,
    switchedThisStep: false,
  }])) as ComputedDefense;
  // A small carrier move may switch a zone's tactical target by several metres.
  // The displayed defender must still cover that distance at a bounded speed.
  target.D5 = { ...target.D5, x: 500, y: 200 };
  vi.mocked(effectiveDefensePositions).mockReturnValue(target);
  const snapshot = Object.fromEntries(Object.entries(target).map(([id, pos]) => [id, { x: pos.x, y: pos.y }])) as Record<DefenderId, Point>;
  snapshot.D5 = { x: 100, y: 200 };
  configure?.(state, target, snapshot);
  const pursuit: DefenderPursuit = { snapshot, active: true, startedAtMs: performance.now(), stepIndex: 0 };
  const onDefenderPursuitSettled = vi.fn();
  const initialProps = { state, defenderPursuit: pursuit };
  const release = mode === 'release' ? {
    fromPositions: { D1: snapshot.D1, D5: snapshot.D5 },
    startedAtMs: performance.now(),
    durationMs: 700,
  } : undefined;
  const hook = renderHook(({ state: cur, defenderPursuit }) => useCourtFrame({
    state: cur,
    defenderPursuit: release ? undefined : defenderPursuit,
    defenseReleaseTransition: release,
    isPlaying: false,
    playbackSpeed: 1,
    playbackStartT: 0,
    scrubT: null,
    onDefenderPursuitSettled,
  }), { initialProps });
  return { ...hook, state, pursuit, target, onDefenderPursuitSettled };
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.clearAllMocks();
});

describe('defender pursuit while editing positions', () => {
  it('separates crossing defenders and a stationary attacker during the return to automatic positions', () => {
    const { result, target } = setup((state, target, snapshot) => {
      state.steps[0].off.O1 = { x: 160, y: 100 };
      snapshot.D1 = { x: 100, y: 100 };
      snapshot.D5 = { x: 220, y: 100 };
      target.D1 = { ...target.D1, ...snapshot.D5 };
      target.D5 = { ...target.D5, ...snapshot.D1 };
      Object.freeze(target.D2); // No starting override, still a shared static target.
    }, 'release');
    for (let tick = 0; tick < 44; tick++) {
      act(() => vi.advanceTimersByTime(16));
      const { defPos: { D1, D5 }, off: { O1 } } = result.current.frame;
      expect(Math.min(distance(D1, D5), distance(D1, O1), distance(D5, O1)))
        .toBeGreaterThanOrEqual(PLAYER_MIN_CLEARANCE_PX - 1e-4);
    }
    expect(distance(result.current.frame.defPos.D1, target.D1)).toBe(0);
    expect(distance(result.current.frame.defPos.D5, target.D5)).toBe(0);
  });

  it.each(['attacker', 'teammate', 'pair'] as const)('handles a head-on encounter (%s) and settles after release', (obstacle) => {
    const { result, rerender, state, pursuit, target, onDefenderPursuitSettled } = setup((state, target, snapshot) => {
      snapshot.D5 = { x: 100, y: 100 };
      target.D5 = { ...target.D5, x: 220, y: 100 };
      if (obstacle === 'attacker') {
        state.steps[0].off.O1 = { x: 160, y: 100 };
        target.D5.x = 160 + PLAYER_MIN_CLEARANCE_PX;
      } else if (obstacle === 'pair') {
        state.steps[0].off.O1 = { x: 160, y: 80 };
        state.steps[0].off.O2 = { x: 160, y: 120 };
      } else {
        snapshot.D1 = { x: 220, y: 100 };
        target.D1 = { ...target.D1, x: 100, y: 100 };
      }
    });
    const released = { ...pursuit, active: false };
    for (let tick = 0; tick < 350; tick++) {
      if (tick === 80) rerender({ state, defenderPursuit: released });
      const previous = result.current.frame.defPos;
      act(() => vi.advanceTimersByTime(16));
      const { defPos, off } = result.current.frame;
      const positions = [...Object.values(defPos), ...Object.values(off)];
      for (const id of ['D1', 'D5'] as const) {
        expect(distance(previous[id], defPos[id])).toBeLessThanOrEqual(40 * 0.016 + 1e-6);
        const others = positions.filter((p) => p !== defPos[id]);
        expect(Math.min(...others.map((p) => distance(p, defPos[id])))).toBeGreaterThanOrEqual(PLAYER_MIN_CLEARANCE_PX - 1e-6);
      }
    }
    expect(result.current.frame.off).toEqual(state.steps[0].off);
    expect(distance(result.current.frame.defPos.D5, target.D5)).toBe(0);
    expect(distance(result.current.frame.defPos.D1, target.D1)).toBe(0);
    expect(onDefenderPursuitSettled).toHaveBeenCalledExactlyOnceWith(released);
  });

  it('keeps a defender pushed by a drag between two animation callbacks at the displayed position', () => {
    const { result, rerender, state, pursuit } = setup();
    const dragged = structuredClone(state);
    const attacker = { x: 100, y: 200 };
    dragged.steps[0].off.O1 = attacker;
    rerender({ state: dragged, defenderPursuit: pursuit });
    const contact = result.current.frame.defPos.D5;
    expect(result.current.frame.off.O1).toEqual(attacker);
    expect(distance(contact, attacker)).toBeCloseTo(PLAYER_MIN_CLEARANCE_PX);
    rerender({ state, defenderPursuit: pursuit });
    expect(distance(contact, result.current.frame.defPos.D5)).toBe(0);
    act(() => vi.advanceTimersByTime(16));
    expect(distance(contact, result.current.frame.defPos.D5)).toBeLessThanOrEqual(40 * 0.016 + 1e-6);
  });

  it('lets teammates open a gap, then return to their spots when an arrival is surrounded', () => {
    const { result, state, rerender, pursuit, target, onDefenderPursuitSettled } = setup((state, target, snapshot) => {
      // O5, D4 and D5 form a closed triangle with every side shorter than 68 px.
      state.steps[0].off.O5 = { x: 380, y: 230 };
      snapshot.D4 = { x: 350, y: 170 };
      snapshot.D5 = { x: 346, y: 236 };
      target.D4 = { ...target.D4, ...snapshot.D4 };
      target.D5 = { ...target.D5, ...snapshot.D5 };
      target.D1 = { ...target.D1, x: 358, y: 204 };
    });
    const released = { ...pursuit, active: false };
    rerender({ state, defenderPursuit: released });
    act(() => vi.advanceTimersByTime(16));
    const first = result.current.frame.defPos;
    expect(distance(first.D4, target.D4)).toBeGreaterThan(0);
    expect(distance(first.D4, target.D4)).toBeLessThanOrEqual(40 * 0.016 + 1e-6);
    act(() => vi.advanceTimersByTime(8_000));
    expect(onDefenderPursuitSettled).toHaveBeenCalledExactlyOnceWith(released);
    for (const id of ['D1', 'D4', 'D5'] as const) {
      expect(distance(result.current.frame.defPos[id], target[id])).toBe(0);
    }
  });

  it('starts at the displayed position and bounds every frame even for a target over 200px away', () => {
    const { result } = setup();
    expect(result.current.frame.defPos.D5.x).toBe(100);
    let previousX = 100;
    for (let frame = 0; frame < 10; frame++) {
      act(() => vi.advanceTimersByTime(16));
      const x = result.current.frame.defPos.D5.x;
      expect(x).toBeGreaterThan(previousX);
      expect(x - previousX).toBeLessThanOrEqual(40 * 0.016 + 1e-6);
      expect(result.current.frame.defPos.D5.y).toBe(200);
      previousX = x;
    }
  });

  it('continues from the current position on release until arrival, including a chase lasting over five seconds', () => {
    const { result, rerender, state, pursuit, target, onDefenderPursuitSettled } = setup();
    act(() => vi.advanceTimersByTime(160));
    const beforeRelease = result.current.frame.defPos.D5.x;
    const released = { ...pursuit, active: false };
    rerender({ state, defenderPursuit: released });
    expect(result.current.frame.defPos.D5.x).toBe(beforeRelease);
    act(() => vi.advanceTimersByTime(16));
    expect(result.current.frame.defPos.D5.x).toBeGreaterThan(beforeRelease);
    expect(result.current.frame.defPos.D5.x - beforeRelease).toBeLessThanOrEqual(0.64 + 1e-6);
    act(() => vi.advanceTimersByTime(600));
    expect(result.current.frame.defPos.D5.x).toBeLessThan(target.D5.x);
    expect(onDefenderPursuitSettled).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(11_000));
    expect(result.current.frame.defPos.D5.x).toBe(target.D5.x);
    expect(result.current.frame.defPos.D5.y).toBe(target.D5.y);
    expect(onDefenderPursuitSettled).toHaveBeenCalledExactlyOnceWith(released);
    act(() => vi.advanceTimersByTime(1_000));
    expect(onDefenderPursuitSettled).toHaveBeenCalledTimes(1);
  });

  it('keeps tracking while a drag is active even after every defender reaches its target', () => {
    const { result, rerender, state, pursuit, target, onDefenderPursuitSettled } = setup();
    act(() => vi.advanceTimersByTime(11_000));
    expect(result.current.frame.defPos.D5.x).toBe(target.D5.x);
    expect(onDefenderPursuitSettled).not.toHaveBeenCalled();
    const released = { ...pursuit, active: false };
    rerender({ state, defenderPursuit: released });
    act(() => vi.advanceTimersByTime(16));
    expect(onDefenderPursuitSettled).toHaveBeenCalledExactlyOnceWith(released);
  });

  it('bounds the first resumed frame after the browser pauses animation callbacks', () => {
    const { result } = setup();
    act(() => vi.advanceTimersByTime(16));
    const beforePause = result.current.frame.defPos.D5.x;
    // Simulate one delayed callback, rather than many normal animation frames.
    vi.spyOn(performance, 'now').mockReturnValue(performance.now() + 2_000);
    act(() => vi.advanceTimersByTime(16));
    expect(result.current.frame.defPos.D5.x).toBeGreaterThan(beforePause);
    expect(result.current.frame.defPos.D5.x - beforePause).toBeLessThanOrEqual(40 * 0.050 + 1e-6);
  });

  it('uses a newly captured displayed snapshot immediately when another drag starts', () => {
    const { result, rerender, state, pursuit } = setup();
    act(() => vi.advanceTimersByTime(160));
    rerender({ state, defenderPursuit: { ...pursuit, active: false } });
    act(() => vi.advanceTimersByTime(160));
    const displayed = result.current.frame.defPos.D5;
    const renewed: DefenderPursuit = {
      ...pursuit,
      startedAtMs: performance.now(),
      snapshot: { ...pursuit.snapshot, D5: { x: displayed.x, y: displayed.y } },
    };
    rerender({ state, defenderPursuit: renewed });
    expect(result.current.frame.defPos.D5.x).toBe(displayed.x);
    act(() => vi.advanceTimersByTime(16));
    expect(result.current.frame.defPos.D5.x).toBeGreaterThan(displayed.x);
    expect(result.current.frame.defPos.D5.x - displayed.x).toBeLessThanOrEqual(0.64 + 1e-6);
  });

  it('does not carry a pursuit into another step', () => {
    const { result, rerender, state, pursuit, target } = setup();
    act(() => vi.advanceTimersByTime(16));
    const nextStep: AppState = { ...state, steps: [...state.steps, structuredClone(state.steps[0])], activeStep: 1 };
    rerender({ state: nextStep, defenderPursuit: pursuit });
    expect(result.current.frame.defPos.D5.x).toBe(target.D5.x);
    act(() => vi.advanceTimersByTime(16));
    expect(result.current.frame.defPos.D5.x).toBe(target.D5.x);
  });

  it('accelerates with recovery sprint boost in man defense when trailing far behind target', () => {
    const { result, state, pursuit } = setup();
    state.defenseSystem = 'man';
    // D5 is trailing by 400px (100 -> 500)
    act(() => vi.advanceTimersByTime(16));
    const deltaX = result.current.frame.defPos.D5.x - 100;
    // Base is 40 * 0.016 = 0.64. With recovery sprint boost (up to 2.4), deltaX should exceed 0.64
    expect(deltaX).toBeGreaterThan(0.64);
    expect(deltaX).toBeLessThanOrEqual(0.64 * 2.4 + 1e-6);
  });

  it('réaliste : court à vitesse humaine, démarre et freine progressivement, puis arrive', () => {
    const { result, target } = setup((state) => {
      state.realismProfile = 'realistic';
      state.defenseMaxSpeed = 110;
      for (const rule of Object.values(state.rules)) rule.maxSpeed = undefined;
    });
    const xs = [result.current.frame.defPos.D5.x];
    for (let tick = 0; tick < 220; tick++) {
      act(() => vi.advanceTimersByTime(16));
      xs.push(result.current.frame.defPos.D5.x);
    }
    const speeds = xs.slice(1).map((x, i) => (x - xs[i]) / 0.016 / 37);
    expect(Math.max(...speeds)).toBeGreaterThan(4);
    expect(Math.max(...speeds)).toBeLessThanOrEqual(5.5 + 1e-6);
    // Départ arrêté : 6 m/s² d'accélération au plus.
    expect(speeds[1]).toBeLessThan(0.3);
    const gains = speeds.slice(1).map((v, i) => (v - speeds[i]) / 0.016);
    expect(Math.max(...gains)).toBeLessThanOrEqual(6 + 1e-3);
    expect(Math.min(...gains)).toBeGreaterThan(-12);
    expect(xs.at(-1)).toBe(target.D5.x);
  });
});
