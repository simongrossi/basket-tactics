import { PLAYER_MIN_CLEARANCE_PX as CLEARANCE } from '../../data/court';
import type { AttackerPositions, DefenderId, DefenderPositions, Point } from '../../types';
import { solveMovingEntityCollisions } from '../constraintSolver';
import { distance, pointToSegmentDistance, pushOutOfMany } from '../geometry';
import { clampStep } from '../playback/kinematicLimits';

const EPS = 1e-4; // Tolérance du solveur de contacts (px).
const LOOKAHEAD_PX = CLEARANCE * 1.5;

/** Une poussée du coach peut arriver entre deux rAF. Seuls les défenseurs
 *  cèdent du terrain, y compris si plusieurs joueurs sont au contact. */
export function separatePursuitContacts<T extends DefenderPositions>(off: AttackerPositions, positions: T): T {
  const ids = Object.keys(positions) as DefenderId[];
  const others = Object.values(off);
  for (const id of ids) {
    const point = positions[id];
    if (others.some(other => distance(point, other) < CLEARANCE - EPS)) {
      const solved = solveMovingEntityCollisions({
        entities: [
          ...Object.entries(off).map(([id, point]) => ({ id, point, fixed: true, maxDelta: 0 })),
          ...ids.map(id => ({ id, point: positions[id], maxDelta: Infinity })),
        ],
        defaultMinDist: CLEARANCE,
      });
      const separated = { ...positions };
      for (const id of ids) separated[id] = { ...positions[id], ...solved[id] };
      return separated;
    }
    others.push(point);
  }
  return positions;
}

/** Une arrivée entourée de joueurs au contact est inaccessible par simple
 *  contournement. Les coéquipiers libres s'écartent d'un quart de corps,
 *  puis reprennent leur place dès que le défenseur est passé. */
export function pursuitWaypoints(
  off: AttackerPositions,
  targets: DefenderPositions,
  live: DefenderPositions,
  manual?: Partial<DefenderPositions>,
): DefenderPositions {
  const guides = { ...targets };
  const ids = Object.keys(targets) as DefenderId[];
  const players = [...Object.values(off), ...Object.values(targets)];
  for (const id of ids) {
    const goal = targets[id];
    if (!live[id] || distance(live[id], goal) < EPS) continue;
    const ring = players.filter(p => p !== goal && distance(p, goal) < CLEARANCE + 1);
    if (ring.length < 3) continue;
    const angles = ring.map(p => Math.atan2(p.y - goal.y, p.x - goal.x)).sort((a, b) => a - b);
    // Un demi-cercle libre permet d'arriver sans déplacer les coéquipiers.
    if (angles.some((a, i) => (angles[i + 1] ?? angles[0] + 2 * Math.PI) - a >= Math.PI)) continue;
    for (const other of ids) {
      const p = targets[other];
      if (manual?.[other] || !ring.includes(p)) continue;
      guides[other] = pushOutOfMany({
        x: p.x + (p.x - goal.x) * 0.25,
        y: p.y + (p.y - goal.y) * 0.25,
      }, players.filter(q => q !== p), CLEARANCE);
    }
  }
  return guides;
}

/** Un joueur se tient-il sur les prochains pas vers `target` ? */
export function isPursuitBlocked(from: Point, target: Point, obstacles: Point[]): boolean {
  const gap = distance(from, target);
  if (gap <= CLEARANCE / 2) return false;
  const next = clampStep(from, target, Math.min(gap, LOOKAHEAD_PX));
  return obstacles.some((other) => pointToSegmentDistance(other, from, next) < CLEARANCE - EPS);
}

/** Si le prochain appui est occupé, glisser sur la tangente la plus proche
 *  de la cible. À égalité, garder le même sens relatif pour les deux joueurs
 *  qui se croisent de face, afin qu'ils empruntent des côtés opposés. */
export function pursuitStep(
  from: Point,
  target: Point,
  maxDelta: number,
  obstacles: Point[],
  prev?: Point,
): Point {
  const gap = distance(from, target);
  if (maxDelta <= 0 || gap === 0) return from;
  // Regarder au-delà du prochain pas pour contourner ensemble deux joueurs
  // trop proches pour permettre le passage.
  const ahead = Math.min(gap, Math.max(maxDelta, LOOKAHEAD_PX));
  const clear = (p: Point) => obstacles.every(other =>
    pointToSegmentDistance(other, from, p) >= CLEARANCE - EPS);
  // Le dernier appui au contact peut effleurer le cercle sur un arc court.
  if (clear(clampStep(from, target, ahead)) ||
      (gap <= Math.min(maxDelta, CLEARANCE / 2) && obstacles.every(p => distance(p, target) >= CLEARANCE - EPS))) {
    return pushOutOfMany(clampStep(from, target, maxDelta), obstacles, CLEARANCE);
  }

  // La direction du dernier appui stabilise le côté du détour, avec une
  // légère priorité pour la cible en cas de demi-tour.
  const last = prev ? distance(prev, from) : 0;
  const aim = prev && last > EPS ? {
    x: target.x + (from.x - prev.x) / last * gap * 0.97,
    y: target.y + (from.y - prev.y) / last * gap * 0.97,
  } : target;
  let best = from;
  let bestDistance = Infinity;
  for (const p of obstacles) {
    const d = distance(p, from);
    if (d > CLEARANCE + ahead || d < EPS) continue;
    const ux = (p.x - from.x) / d, uy = (p.y - from.y) / d;
    const sin = Math.min(1, CLEARANCE / d);
    const cos = Math.sqrt(1 - sin * sin);
    for (const sign of [1, -1]) {
      const tangent = {
        x: from.x + ahead * (cos * ux - sign * sin * uy),
        y: from.y + ahead * (cos * uy + sign * sin * ux),
      };
      const cost = distance(tangent, aim);
      if (cost < bestDistance - EPS && clear(tangent)) {
        bestDistance = cost;
        best = tangent;
      }
    }
  }
  return pushOutOfMany(clampStep(from, best, maxDelta), obstacles, CLEARANCE);
}
