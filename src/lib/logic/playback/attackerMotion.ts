// Allure physique des attaquants le long du tracé réellement couru.
//
// Avant, chaque couche déformait l'allure de la précédente : spline
// échantillonnée par cordes, profil d'accélération calculé à la vitesse
// moyenne puis ramené à la durée, dérive en virage, contournement ajouté en
// dernier. Résultat : des à-coups de 40 à 70 m/s² en sortie de virage.
//
// Ici, on fixe d'abord la GÉOMÉTRIE (tracé + contournement, `shape`), puis on
// la parcourt en temps réel avec des bornes physiques : accélération,
// freinage, vitesse en virage, vitesse de pointe, vitesse aux deux bouts.
// Le joueur arrive toujours au bout à la fin de la fenêtre : si elle est trop
// courte, les accélérations montent uniformément au lieu de couper la course.
//
// Pur et déterministe. Utilisé seulement en cinématique physique.

import { PX_PER_M } from '../../data/court';
import type { Annotation, AttackerId, Point, Step } from '../../types';
import {
  SCREEN_SET_FRACTION,
  annotationPolyline,
  movementCandidates,
  movementPriority,
  type MovementType,
} from '../playbackTrajectory';
import { samplePolyline } from '../polyline';
import { ATTACKER_SPRINT_MAX_MPS } from './kinematicLimits';

/** Accélération d'un attaquant (m/s²). */
export const ATTACKER_ACCEL_MPS2 = 5;
/** Freinage choisi, sous la capacité maximale (m/s²). */
export const ATTACKER_BRAKE_MPS2 = 6;
/** Accélération latérale tenable en virage (m/s²). */
export const ATTACKER_LATERAL_MPS2 = 6;
/** Vitesse minimale dans un changement d'appui, pour ne jamais se figer. */
const MIN_TURN_SPEED_MPS = 0.6;
/** Arrondi des changements de direction (px) : un joueur ne tourne pas sur un point. */
const PATH_SMOOTHING_PX = 8;
const SHAPE_SAMPLES = 96;

export interface PhysicalRouteInput {
  /** Point du tracé final à la fraction `s` ∈ [0, 1] (paramètre quelconque). */
  shape: (s: number) => Point;
  durationSec: number;
  startSpeedMps?: number;
  endSpeedMps?: number;
  topSpeedMps?: number;
  /** Tenue en virage relative (profil athlétique). */
  agility?: number;
  /** Modulation locale (feinte, trafic) ∈ ]0, …], évaluée sur les points du tracé. */
  modulation?: (points: Point[]) => number[];
}

export interface PhysicalRoute {
  /** Position à la fraction `t` ∈ [0, 1] de la fenêtre de temps. */
  at: (t: number) => Point;
  lengthPx: number;
}

function dist(a: Point, b: Point): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

/** Rééchantillonne une polyligne à pas constant. */
function resample(points: Point[], count: number): Point[] {
  const acc = [0];
  for (let i = 1; i < points.length; i++) acc.push(acc[i - 1] + dist(points[i - 1], points[i]));
  const total = acc[acc.length - 1];
  const out: Point[] = [];
  let i = 0;
  for (let k = 0; k <= count; k++) {
    const target = (total * k) / count;
    while (i < points.length - 2 && acc[i + 1] < target) i++;
    const span = acc[i + 1] - acc[i];
    const f = span > 1e-9 ? Math.min(1, (target - acc[i]) / span) : 0;
    out.push({
      x: points[i].x + (points[i + 1].x - points[i].x) * f,
      y: points[i].y + (points[i + 1].y - points[i].y) * f,
    });
  }
  return out;
}

function smooth(points: Point[], stepPx: number): Point[] {
  const passes = Math.min(60, Math.round(2 * (PATH_SMOOTHING_PX / stepPx) ** 2));
  let cur = points;
  for (let n = 0; n < passes; n++) {
    cur = cur.map((p, i) => i === 0 || i === cur.length - 1 ? p : {
      x: (cur[i - 1].x + 2 * p.x + cur[i + 1].x) / 4,
      y: (cur[i - 1].y + 2 * p.y + cur[i + 1].y) / 4,
    });
  }
  return cur;
}

/** Vitesse limite en chaque point (m/s) due au virage. */
function turnCaps(points: Point[], lateral: number): number[] {
  return points.map((p, i) => {
    if (i === 0 || i === points.length - 1) return Infinity;
    const a = points[i - 1];
    const b = points[i + 1];
    const d1 = dist(a, p);
    const d2 = dist(p, b);
    const chord = dist(a, b);
    const cross = Math.abs((p.x - a.x) * (b.y - p.y) - (p.y - a.y) * (b.x - p.x));
    const dot = (p.x - a.x) * (b.x - p.x) + (p.y - a.y) * (b.y - p.y);
    // Demi-tour sur place : la courbure mesurée sur trois points s'annule.
    if (dot < 0) return MIN_TURN_SPEED_MPS;
    const denom = d1 * d2 * chord;
    const kappaPerM = denom > 1e-9 ? ((2 * cross) / denom) * PX_PER_M : 0;
    return kappaPerM > 1e-6 ? Math.max(MIN_TURN_SPEED_MPS, Math.sqrt(lateral / kappaPerM)) : Infinity;
  });
}

export function buildPhysicalRoute(input: PhysicalRouteInput): PhysicalRoute {
  const raw = Array.from({ length: SHAPE_SAMPLES + 1 }, (_, k) => input.shape(k / SHAPE_SAMPLES));
  let rawLength = 0;
  for (let i = 1; i < raw.length; i++) rawLength += dist(raw[i - 1], raw[i]);
  const first = raw[0];
  const last = raw[raw.length - 1];
  const T = input.durationSec;
  if (rawLength < 0.5 || !(T > 0)) {
    return {
      lengthPx: rawLength,
      at: (t) => {
        const k = Math.max(0, Math.min(1, t));
        return { x: first.x + (last.x - first.x) * k, y: first.y + (last.y - first.y) * k };
      },
    };
  }

  const count = Math.max(24, Math.min(240, Math.round(rawLength / 3)));
  const straight = rawLength - dist(first, last) < 0.01;
  let points = resample(raw, count);
  if (!straight) points = resample(smooth(points, rawLength / count), count);
  let lengthPx = 0;
  for (let i = 1; i < points.length; i++) lengthPx += dist(points[i - 1], points[i]);
  const ds = lengthPx / count / PX_PER_M;
  const top = input.topSpeedMps ?? ATTACKER_SPRINT_MAX_MPS;
  const v0 = Math.min(top, input.startSpeedMps ?? 0);
  const v1 = Math.min(top, input.endSpeedMps ?? 0);
  const caps = straight
    ? points.map(() => Infinity)
    : turnCaps(points, ATTACKER_LATERAL_MPS2 * (input.agility ?? 1));
  const factor = input.modulation?.(points);

  /** Carré des vitesses pour une vitesse de croisière donnée. */
  const speeds = (cruise: number): number[] => {
    const v = caps.map((cap, i) => Math.min(cap, cruise * (factor?.[i] ?? 1)));
    v[0] = v0;
    v[count] = v1;
    for (let i = 1; i <= count; i++) v[i] = Math.min(v[i], Math.sqrt(v[i - 1] ** 2 + 2 * ATTACKER_ACCEL_MPS2 * ds));
    for (let i = count - 1; i >= 0; i--) v[i] = Math.min(v[i], Math.sqrt(v[i + 1] ** 2 + 2 * ATTACKER_BRAKE_MPS2 * ds));
    return v;
  };
  // Accélération constante sur chaque tronçon : durée = 2·ds / (v₁ + v₂).
  const times = (v: number[]): number[] => {
    const t = [0];
    for (let i = 1; i <= count; i++) t.push(t[i - 1] + (2 * ds) / Math.max(1e-3, v[i - 1] + v[i]));
    return t;
  };

  // Plus lente vitesse de croisière qui tient dans la fenêtre.
  let lo = 0.02;
  let hi = top;
  if (times(speeds(hi))[count] < T) {
    for (let n = 0; n < 40; n++) {
      const mid = (lo + hi) / 2;
      if (times(speeds(mid))[count] > T) lo = mid;
      else hi = mid;
    }
  }
  const v = speeds(hi);
  const t = times(v);
  const scale = t[count] / T;

  return {
    lengthPx,
    at: (t01) => {
      const target = Math.max(0, Math.min(1, t01)) * T * scale;
      if (target <= 0) return { ...first };
      if (target >= t[count]) return { ...last };
      let a = 0;
      let b = count;
      while (b - a > 1) {
        const mid = (a + b) >> 1;
        if (t[mid] <= target) a = mid;
        else b = mid;
      }
      const span = t[b] - t[a];
      const tau = target - t[a];
      const acc = (v[b] - v[a]) / span;
      const f = Math.max(0, Math.min(1, (v[a] * tau + 0.5 * acc * tau * tau) / ds));
      return {
        x: points[a].x + (points[b].x - points[a].x) * f,
        y: points[a].y + (points[b].y - points[a].y) * f,
      };
    },
  };
}

/** Durée minimale (s) d'une course de l'arrêt à l'arrêt. */
export function minimumRunSeconds(distancePx: number, topMps = ATTACKER_SPRINT_MAX_MPS): number {
  const d = distancePx / PX_PER_M;
  const a = ATTACKER_ACCEL_MPS2;
  const b = ATTACKER_BRAKE_MPS2;
  const ramp = (topMps * topMps) / (2 * a) + (topMps * topMps) / (2 * b);
  return d >= ramp ? topMps / a + topMps / b + (d - ramp) / topMps : Math.sqrt((2 * d * (a + b)) / (a * b));
}

interface Leg { dir: Point; speedMps: number }

/** Direction et allure du joueur au début ou à la fin d'une transition. */
function legAt(
  steps: Step[],
  segment: number,
  id: AttackerId,
  side: 'start' | 'end',
  durationOf: (idx: number) => number,
): Leg | null {
  const from = steps[segment]?.off[id];
  const to = steps[segment + 1]?.off[id];
  if (!from || !to) return null;
  const T = durationOf(segment);
  if (!(T > 0)) return null;
  const moves = movementCandidates(steps, segment, id, durationOf);
  let path = [from, to];
  let window = T;
  if (moves.length > 0) {
    const m = side === 'start'
      ? moves.reduce((a, b) => (b.absStart < a.absStart ? b : a))
      : moves.reduce((a, b) => (b.absEnd > a.absEnd ? b : a));
    // Pose d'écran, départ différé ou arrivée anticipée : joueur à l'arrêt.
    if (m.ann.type === 'screen' || moves.some((x) => x.ann.type === 'screen')) return null;
    if (side === 'start' ? m.absStart > segment + 0.02 : m.absEnd < segment + 0.98) return null;
    path = [m.ann.from, ...(m.ann.waypoints ?? []), m.ann.to];
    window = T * (m.absEnd - m.absStart) * (m.ann.sprint ? 0.6 : 1);
    if (side === 'end' && m.ann.sprint) return null;
  }
  let length = 0;
  for (let i = 1; i < path.length; i++) length += dist(path[i - 1], path[i]);
  if (length < 3 || !(window > 0)) return null;
  const a = side === 'start' ? path[0] : path[path.length - 2];
  const b = side === 'start' ? path[1] : path[path.length - 1];
  const l = dist(a, b);
  if (l < 1e-6) return null;
  return { dir: { x: (b.x - a.x) / l, y: (b.y - a.y) / l }, speedMps: length / PX_PER_M / window };
}

/**
 * Vitesse (m/s) d'un attaquant au passage de l'étape `k`. Les deux
 * transitions voisines calculent la même valeur : la course ne marque plus de
 * rupture à la borne. Nulle au début, à la fin, avant ou après une pose, et
 * réduite par le changement de direction (arrêt complet dès 90°).
 */
export function attackerBoundarySpeedMps(
  steps: Step[],
  k: number,
  id: AttackerId,
  durationOf: (idx: number) => number,
): number {
  if (k <= 0 || k >= steps.length - 1) return 0;
  const before = legAt(steps, k - 1, id, 'end', durationOf);
  const after = legAt(steps, k, id, 'start', durationOf);
  if (!before || !after) return 0;
  const cos = before.dir.x * after.dir.x + before.dir.y * after.dir.y;
  return Math.min(before.speedMps, after.speedMps) * Math.max(0, cos) ** 2;
}

/** Un écart plus petit ne justifie pas de déplacement supplémentaire. */
const SAME_SPOT_PX = 1;
/** Temps minimal d'un écran posé avant de repartir (s). */
const SCREEN_MIN_HOLD_SECONDS = 0.3;
/** Allure visée par un poseur qui repart (m/s). */
const SCREEN_RELEASE_TOP_MPS = 5;

export interface AttackerSegmentInput {
  steps: Step[];
  stepIdx: number;
  id: AttackerId;
  /** Durée réelle (s) de la transition `idx → idx + 1`. */
  durationOf: (idx: number) => number;
  topSpeedMps?: number;
  agility?: number;
  /** Tracé d'une annotation, éventuellement retourné selon le défenseur. */
  pathOf?: (ann: Annotation) => Point[];
  /** Point du tracé à la fraction `s`, contournement et dérive compris. */
  shapeOf: (path: Point[], s: number) => Point;
  modulationOf?: (ann: Annotation | null, points: Point[]) => number[];
  /** Places réelles aux deux bornes (défaut : positions des étapes). */
  from?: Point;
  to?: Point;
}

export interface AttackerSegmentPose {
  position: Point;
  movementType: MovementType;
  isScreening: boolean;
}

interface Phase {
  start: number;
  end: number;
  movementType: MovementType;
  isScreening: boolean;
  route: PhysicalRoute;
}

/**
 * Course complète d'un attaquant pendant une transition. Contrairement à une
 * lecture annotation par annotation, les phases s'enchaînent sans trou : le
 * joueur part de sa place à l'étape, rejoint chaque départ de flèche, et
 * atteint sa place de l'étape suivante même si la flèche s'arrête ailleurs ou
 * si c'est un poseur d'écran qui doit repartir.
 */
export function planAttackerSegment(input: AttackerSegmentInput): (localT: number) => AttackerSegmentPose {
  const { steps, stepIdx, id, durationOf } = input;
  const T = Math.max(1e-3, durationOf(stepIdx));
  const from = input.from ?? steps[stepIdx].off[id];
  const to = input.to ?? steps[stepIdx + 1]?.off[id] ?? from;
  const phases: Phase[] = [];
  let cursor = from;
  let time = 0;

  const run = (
    path: Point[], start: number, end: number, movementType: MovementType,
    ann: Annotation | null, speeds: { start?: number; end?: number } = {}, seconds = (end - start) * T,
  ) => {
    phases.push({
      start, end, movementType, isScreening: false,
      route: buildPhysicalRoute({
        shape: (s) => (movementType === 'screen' ? samplePolyline(path, s) : input.shapeOf(path, s)),
        durationSec: seconds,
        startSpeedMps: speeds.start,
        endSpeedMps: speeds.end,
        topSpeedMps: input.topSpeedMps,
        agility: input.agility,
        modulation: input.modulationOf && ((points) => input.modulationOf!(ann, points)),
      }),
    });
    cursor = path[path.length - 1];
    time = end;
  };
  const hold = (until: number, movementType: MovementType, isScreening: boolean) => {
    if (until <= time) return;
    const at = cursor;
    phases.push({ start: time, end: until, movementType, isScreening, route: { lengthPx: 0, at: () => ({ ...at }) } });
    time = until;
  };

  const speedIn = attackerBoundarySpeedMps(steps, stepIdx, id, durationOf);
  const speedOut = attackerBoundarySpeedMps(steps, stepIdx + 1, id, durationOf);

  // Une annotation remplace celle qu'elle recouvre dès son départ (même
  // priorité que la lecture historique : la plus tardive, puis l'écran).
  const moves = movementCandidates(steps, stepIdx, id, durationOf)
    .map((m) => ({
      ann: m.ann,
      start: m.absStart - stepIdx,
      end: (m.ann.sprint ? m.absStart + 0.6 * (m.absEnd - m.absStart) : m.absEnd) - stepIdx,
    }))
    .sort((a, b) => a.start - b.start || movementPriority(a.ann.type) - movementPriority(b.ann.type));

  moves.forEach((move, i) => {
    const following = moves[i + 1];
    const isLast = !following;
    const start = Math.max(time, move.start);
    const end = Math.min(following ? Math.max(following.start, 0) : Infinity, move.end);
    let path = input.pathOf?.(move.ann) ?? annotationPolyline(move.ann);
    // Même fenêtre pour la course et la pose : la course est l'approche.
    if (end - Math.max(0, start) < 0.02) return;
    const previous = moves[i - 1];
    if (move.ann.type === 'screen' && previous && previous.ann.type !== 'screen' &&
        Math.abs(Math.max(0, previous.start) - Math.max(0, move.start)) < 0.02 &&
        Math.hypot(previous.ann.to.x - path[0].x, previous.ann.to.y - path[0].y) < 3) {
      path = [...(input.pathOf?.(previous.ann) ?? annotationPolyline(previous.ann)), ...path.slice(1)];
      if (path.length > 2 && dist(path[path.length - 1], path[path.length - 2]) < SAME_SPOT_PX) path.pop();
    }

    // Action à cheval sur deux transitions : même course des deux côtés.
    if (move.ann.type !== 'screen' && (move.start < -0.02 || (isLast && move.end > 1.02))) {
      if (move.start > time) {
        if (dist(cursor, path[0]) > SAME_SPOT_PX) run([cursor, path[0]], time, move.start, 'idle', null, { start: time === 0 ? speedIn : 0 });
        else hold(move.start, 'idle', false);
      }
      const seconds = Math.max(0, Math.min(1, move.end) - Math.max(0, move.start)) * T +
        Math.max(0, -move.start) * durationOf(stepIdx - 1) + Math.max(0, move.end - 1) * durationOf(stepIdx + 1);
      run(path, move.start, move.end, move.ann.type as MovementType, move.ann, {}, seconds);
      return;
    }

    // Rejoindre le départ de la flèche s'il y a le temps, sinon partir d'où on est.
    if (start - time > 0.05 && dist(cursor, path[0]) > SAME_SPOT_PX) {
      run([cursor, path[0]], time, start, 'idle', null);
    } else {
      hold(start, 'idle', false);
    }
    path = [cursor, ...path.slice(1)];

    if (move.ann.type === 'screen') {
      const goal = path[path.length - 1];
      let length = 0;
      for (let k = 1; k < path.length; k++) length += dist(path[k - 1], path[k]);
      const leave = isLast ? dist(goal, to) : 0;
      const approach = length < SAME_SPOT_PX ? 0
        : Math.max(SCREEN_SET_FRACTION * (end - start), (minimumRunSeconds(length, input.topSpeedMps) * 1.05) / T);
      let set = Math.min(isLast ? 1 : Math.min(1, end), time + approach);
      let release = isLast ? 1 : end;
      if (leave > 2) {
        const need = (minimumRunSeconds(leave, SCREEN_RELEASE_TOP_MPS) * 1.15) / T;
        const fastest = minimumRunSeconds(leave, input.topSpeedMps) / T;
        release = 1 - need;
        if (end < 0.98) release = Math.min(release, Math.max(end, set));
        // Tenir l'écran le plus longtemps possible, quitte à repartir en sprint.
        release = Math.min(Math.max(release, set + SCREEN_MIN_HOLD_SECONDS / T), Math.max(set, 1 - fastest));
        if (set + fastest > 1) {
          const share = approach / (approach + fastest);
          set = time + (1 - time) * share;
          release = set;
        }
      }
      if (approach > 0) run(path, time, set, 'screen', move.ann);
      hold(release, 'screen', true);
      if (leave > 2) run([cursor, to], time, 1, 'cut', null);
      return;
    }

    if (isLast) {
      const gap = dist(path[path.length - 1], to);
      const spare = (1 - end) * T;
      if (gap > SAME_SPOT_PX && spare >= minimumRunSeconds(gap, SCREEN_RELEASE_TOP_MPS)) {
        run(path, start, end, move.ann.type as MovementType, move.ann, { start: start < 0.02 ? speedIn : 0 });
        run([cursor, to], end, 1, 'idle', null);
        return;
      }
      path = [...path.slice(0, -1), to];
    }
    run(path, start, end, move.ann.type as MovementType, move.ann, {
      start: start < 0.02 ? speedIn : 0,
      end: isLast && end > 0.98 ? speedOut : 0,
    });
  });
  if (moves.length === 0) run([from, to], 0, 1, 'idle', null, { start: speedIn, end: speedOut });
  if (phases.length === 0) hold(1, 'idle', false);

  return (localT) => {
    const t = Math.max(0, Math.min(1, localT));
    const phase = phases.find((p) => t < p.end) ?? phases[phases.length - 1];
    const span = phase.end - phase.start;
    return {
      position: phase.route.at(span > 1e-9 ? (t - phase.start) / span : 1),
      movementType: phase.movementType,
      isScreening: phase.isScreening,
    };
  };
}

/**
 * Places des attaquants à une étape, contact strict résolu. Une étape importée
 * ou saisie trop serrée donnait une place différente de chaque côté de la
 * borne ; ici les deux transitions voisines calculent la même. Un poseur garde
 * sa pose, l'autre s'écarte.
 */
export function separatedStepPositions(
  step: Step, ids: AttackerId[], off: Partial<Record<AttackerId, Point>>, clearancePx: number,
): Partial<Record<AttackerId, Point>> {
  const at = Object.fromEntries(ids.map((id) => [id, { ...off[id]! }])) as Record<AttackerId, Point>;
  const sets = new Set(step.annotations.filter((a) => a.type === 'screen').map((a) => a.fromId));
  if (step.forcedScreener) sets.add(step.forcedScreener);
  for (let pass = 0; pass < 12; pass++) {
    let moved = false;
    for (let i = 0; i < ids.length; i++) {
      for (let j = i + 1; j < ids.length; j++) {
        const a = at[ids[i]];
        const b = at[ids[j]];
        const d = dist(a, b);
        if (d >= clearancePx - 1e-6) continue;
        moved = true;
        const n = d > 1e-6 ? { x: (b.x - a.x) / d, y: (b.y - a.y) / d } : { x: 1, y: 0 };
        const fa = sets.has(ids[i]);
        const fb = sets.has(ids[j]);
        const wa = fa === fb ? 0.5 : fa ? 0 : 1;
        const push = clearancePx - d + 0.01;
        a.x -= n.x * push * wa;
        a.y -= n.y * push * wa;
        b.x += n.x * push * (1 - wa);
        b.y += n.y * push * (1 - wa);
      }
    }
    if (!moved) break;
  }
  return at;
}

const YIELD_SAMPLES = 60;
/** Marge ajoutée au contact strict : le solveur final n'a plus à pousser. */
const YIELD_MARGIN_PX = 2;
/** Anticipation d'un croisement (s) : l'écart se prend avant, pas au contact. */
const YIELD_LEAD_SECONDS = 0.6;

type Plans = Partial<Record<AttackerId, (localT: number) => AttackerSegmentPose>>;

/**
 * Croisements entre coéquipiers. Chaque course est tracée sans connaître les
 * autres ; sans anticipation, deux joueurs qui se croisent sont séparés au
 * contact par le solveur, en un ou deux sous-pas. Ici, l'écart nécessaire est
 * calculé sur toute la transition et pris progressivement, d'un même côté.
 * Un poseur en place ou un joueur arrêté ne bouge pas : l'autre le contourne.
 */
export function yieldBetweenTeammates(
  plans: Plans, ids: AttackerId[], durationSec: number, clearancePx: number,
): Plans {
  const K = YIELD_SAMPLES;
  const poses = Object.fromEntries(ids.map((id) => [
    id, Array.from({ length: K + 1 }, (_, k) => plans[id]!(k / K)),
  ])) as Record<AttackerId, AttackerSegmentPose[]>;
  const at = Object.fromEntries(ids.map((id) => [id, poses[id].map((p) => ({ ...p.position }))])) as Record<AttackerId, Point[]>;
  const still = Object.fromEntries(ids.map((id) =>
    [id, poses[id].every((p) => dist(p.position, poses[id][0].position) < 3)])) as Record<AttackerId, boolean>;
  const lead = Math.max(4, Math.round((YIELD_LEAD_SECONDS / durationSec) * K));
  const R = clearancePx + YIELD_MARGIN_PX;
  const moved = new Set<AttackerId>();

  for (let pass = 0; pass < 4; pass++) {
    let conflict = false;
    for (let i = 0; i < ids.length; i++) {
      for (let j = i + 1; j < ids.length; j++) {
        const a = ids[i];
        const b = ids[j];
        const gap = (k: number): Point => ({ x: at[b][k].x - at[a][k].x, y: at[b][k].y - at[a][k].y });
        for (let k0 = 0; k0 <= K; k0++) {
          if (dist(at[a][k0], at[b][k0]) >= clearancePx + 0.5) continue;
          let k1 = k0;
          while (k1 < K && dist(at[a][k1 + 1], at[b][k1 + 1]) < clearancePx + 0.5) k1++;
          // Une étape déjà trop serrée se règle à la borne, pas ici.
          const lo = Math.max(1, k0 - lead);
          const hi = Math.min(K - 1, k1 + lead);
          const fixed = (id: AttackerId) => still[id] ||
            poses[id].slice(lo, hi + 1).some((p) => p.isScreening);
          let wa = fixed(a) ? 0 : 1;
          let wb = fixed(b) ? 0 : 1;
          if (wa + wb > 0) {
            conflict = true;
            [wa, wb] = [wa / (wa + wb), wb / (wa + wb)];
            let nearest = k0;
            for (let k = k0; k <= k1; k++) {
              if (Math.hypot(gap(k).x, gap(k).y) < Math.hypot(gap(nearest).x, gap(nearest).y)) nearest = k;
            }
            const g0 = gap(Math.max(0, k0 - 1));
            const g1 = gap(Math.min(K, k1 + 1));
            const r = gap(nearest);
            // `u` : axe du croisement ; `n` : côté où l'écart se prend.
            let u = { x: g1.x - g0.x, y: g1.y - g0.y };
            let ul = Math.hypot(u.x, u.y);
            if (ul < 10) {
              u = { x: -r.y, y: r.x };
              ul = Math.hypot(u.x, u.y) || 1;
            }
            u = { x: u.x / ul, y: u.y / ul };
            let n = { x: -u.y, y: u.x };
            if (r.x * n.x + r.y * n.y < 0) n = { x: -n.x, y: -n.y };
            const need = Array.from({ length: K + 1 }, (_, k) => {
              const g = gap(k);
              const along = g.x * u.x + g.y * u.y;
              return k < lo || k > hi || Math.abs(along) >= R ? 0
                : Math.max(0, Math.sqrt(R * R - along * along) - (g.x * n.x + g.y * n.y));
            });
            // Enveloppe lisse au-dessus du besoin, nulle aux deux bornes.
            const shift = need.map((_, k) => {
              let best = 0;
              for (let m = lo; m <= hi; m++) {
                if (need[m] <= best) continue;
                const reach = m > k ? Math.min(lead, m) : Math.min(lead, K - m);
                const x = Math.abs(m - k) / Math.max(1, reach);
                if (x < 1) best = Math.max(best, need[m] * (0.5 + 0.5 * Math.cos(Math.PI * x)));
              }
              return best;
            });
            for (let k = 1; k < K; k++) {
              at[a][k].x -= n.x * shift[k] * wa;
              at[a][k].y -= n.y * shift[k] * wa;
              at[b][k].x += n.x * shift[k] * wb;
              at[b][k].y += n.y * shift[k] * wb;
            }
            if (wa > 0) moved.add(a);
            if (wb > 0) moved.add(b);
          }
          k0 = k1;
        }
      }
    }
    if (!conflict) break;
  }

  const out: Plans = { ...plans };
  moved.forEach((id) => {
    const offset = at[id].map((p, k) => ({ x: p.x - poses[id][k].position.x, y: p.y - poses[id][k].position.y }));
    out[id] = (localT) => {
      const pose = plans[id]!(localT);
      const x = Math.max(0, Math.min(1, localT)) * K;
      const k = Math.min(K - 1, Math.floor(x));
      const f = x - k;
      return {
        ...pose,
        position: {
          x: pose.position.x + offset[k].x + (offset[k + 1].x - offset[k].x) * f,
          y: pose.position.y + offset[k].y + (offset[k + 1].y - offset[k].y) * f,
        },
      };
    };
  });
  return out;
}
