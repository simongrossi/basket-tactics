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
