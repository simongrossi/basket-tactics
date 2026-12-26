// Cinématique en unités réelles (audit réalisme 2026-09-27, correctifs 1 et 2).
//
// Le limiteur anti-saut historique du frameResolver borne le déplacement par
// SOUS-PAS canonique (9 px), donc une vitesse qui dépend de la durée d'étape
// (3,65 m/s à 4 s, 7,3 m/s à 2 s) et des accélérations qui grandissent avec
// le carré du tempo. Ce module exprime la même contrainte en m/s et m/s², avec
// le dt réel du sous-pas :
//   - vitesse maximale selon l'appui (face / pas chassé / reculons) et
//     sprint autorisé en repli, closeout ou rotation ;
//   - accélération bornée depuis la vitesse du sous-pas précédent, y compris
//     au changement d'étape (départ à l'arrêt progressif) ;
//   - freinage anticipé dans l'axe de la poursuite, en tenant compte du
//     déplacement de la cible et de la durée du sous-pas.
// Attaquants : plafond de vitesse seulement (retarder un attaquant sur son
// tracé désaligne la géométrie des écrans et des passes).
//
// Pur ; le garde-fou anti-saut en pixels reste appliqué par l'appelant (il
// devient un plafond qui ne mord qu'aux tempos longs).

import { PX_PER_M } from '../../data/court';
import type { Point } from '../../types';
import { headingDeg } from '../defense/pursuitModulators';

/** Défenseur, course de face (m/s). */
export const DEFENDER_FORWARD_MAX_MPS = 7;
/** Défenseur, sprint de repli / closeout / rotation (m/s). */
export const DEFENDER_SPRINT_MAX_MPS = 8;
/** Défenseur, pas chassé (m/s). */
export const DEFENDER_LATERAL_MAX_MPS = 4;
/** Défenseur, course à reculons (m/s). */
export const DEFENDER_BACKPEDAL_MAX_MPS = 4.5;
/** Défenseur, accélération (m/s²). */
export const DEFENDER_ACCEL_MPS2 = 6;
/** Freinage anticipé (m/s²). */
export const PLAYER_DECEL_MPS2 = 9;
/** Attaquant, vitesse de pointe (m/s). */
export const ATTACKER_SPRINT_MAX_MPS = 8;
/** Retard sur sa place (m) au-delà duquel le défenseur se retourne et court :
 *  le plafond du pas chassé / des reculons ne s'applique plus. */
export const TURN_AND_RUN_GAP_M = 1.5;

/** Réglage « vitesse max » de référence (défaut global) et vitesse réelle
 *  correspondante. Le réglage historique est une distance en px par étape de
 *  4 s : lu littéralement, 110 px donnerait 0,74 m/s, une marche lente. En
 *  cinématique physique il sert d'échelle de vitesse de pointe. */
const REFERENCE_SPEED_SETTING_PX = 110;
export const REFERENCE_DEFENDER_TOP_MPS = 5.5;
const MIN_DEFENDER_TOP_MPS = 2;

/** Multiplicateur de vitesse du profil athlétique (moteur et lecture). */
export function defenderSpeedProfileMultiplier(profile: string | undefined): number {
  return profile === 'elite' ? 1.3 : profile === 'lent' ? 0.7 : 1;
}

/** Vitesse de pointe (m/s) d'un défenseur depuis son réglage de vitesse. */
export function defenderTopSpeedMps(params: {
  maxSpeedPx: number;
  /** Profil athlétique × sprint × closeout. */
  multiplier?: number;
}): number {
  const raw = REFERENCE_DEFENDER_TOP_MPS * (params.maxSpeedPx / REFERENCE_SPEED_SETTING_PX) *
    (params.multiplier ?? 1);
  return Math.max(MIN_DEFENDER_TOP_MPS, Math.min(DEFENDER_SPRINT_MAX_MPS, raw));
}

/**
 * Distance (px) couverte en `durationSec`, départ et arrivée à l'arrêt :
 * accélération, course à `topMps`, freinage. Si la durée ne permet pas
 * d'atteindre `topMps`, le joueur accélère puis freine aussitôt.
 */
export function defenderReachPx(params: {
  topMps: number;
  durationSec: number;
  accelMps2?: number;
  decelMps2?: number;
}): number {
  const { topMps: v, durationSec: T } = params;
  if (!(T > 0) || !(v > 0)) return 0;
  const a = params.accelMps2 ?? DEFENDER_ACCEL_MPS2;
  const b = params.decelMps2 ?? PLAYER_DECEL_MPS2;
  const meters = T >= v / a + v / b
    ? v * T - (v * v) / (2 * a) - (v * v) / (2 * b)
    : (T * T * a * b) / (2 * (a + b));
  return meters * PX_PER_M;
}

export interface KinematicMemory {
  /** Vitesse réelle au sous-pas précédent (px/s). */
  speedPxPerSec?: number;
  /** Déplacement observé. Seule sa direction sert à projeter la vitesse. */
  velocity?: Point;
  /** Place visée (avant limitation) au sous-pas précédent. */
  target?: Point;
}

export interface KinematicLimitInput {
  prev: Point;
  /** Place visée à cet instant (sortie du moteur, avant limitation). */
  target: Point;
  dtSec: number;
  memory?: KinematicMemory;
  /** Plafond de vitesse (m/s) déjà choisi selon le mode. */
  maxSpeedMps: number;
  accelMps2: number;
  decelMps2?: number;
}

/** Distance maximale (px) parcourable sur ce sous-pas. */
export function kinematicMaxStepPx(input: KinematicLimitInput): number {
  const { prev, target, dtSec, memory } = input;
  const dx = target.x - prev.x;
  const dy = target.y - prev.y;
  const gap = Math.hypot(dx, dy);
  if (!(dtSec > 0) || gap < 1e-9) return 0;
  const along = (x: number, y: number) => (dx * x + dy * y) / gap;
  // Seul l'élan dans le sens du nouvel appui peut être conservé. Un
  // défenseur pris à contre-pied doit repartir de l'arrêt. Utiliser la
  // vitesse mémorisée (hors poussées), jamais la norme brute du déplacement.
  const v = memory?.velocity;
  const alignment = v ? Math.min(1, Math.max(0, along(v.x, v.y) / (Math.hypot(v.x, v.y) || 1))) : 1;
  const previousSpeed = (memory?.speedPxPerSec ?? 0) * alignment;
  const ramp = previousSpeed + input.accelMps2 * PX_PER_M * dtSec;
  // Seule une cible qui s'éloigne prolonge la course. La distance que le
  // défenseur doit fermer ne comprend pas ce que la cible vient de parcourir.
  const advance = memory?.target
    ? Math.max(0, along(target.x - memory.target.x, target.y - memory.target.y))
    : 0;
  const decel = (input.decelMps2 ?? PLAYER_DECEL_MPS2) * PX_PER_M;
  // Distance d'arrêt discrète : v²/(2b) + v·dt/2. Le dernier appui fait
  // partie du freinage, y compris lorsque la cadence change à la borne.
  const halfStep = decel * dtSec / 2;
  const brake = advance / dtSec + Math.sqrt(2 * decel * Math.max(0, gap - advance) + halfStep ** 2) - halfStep;
  const cap = input.maxSpeedMps * PX_PER_M;
  return Math.min(cap, ramp, brake) * dtSec;
}

/** Écart angulaire absolu (0..180°). */
function angleGap(a: number, b: number): number {
  return Math.abs(((a - b + 540) % 360) - 180);
}

/**
 * Plafond de vitesse d'un défenseur selon l'appui : de face jusqu'à 45° du
 * corps, pas chassé à 90°, reculons au-delà de 135°, interpolé entre deux.
 * Sprint autorisé (repli, closeout, rotation) ; au-delà de
 * TURN_AND_RUN_GAP_M de retard, le défenseur se retourne et court de face.
 */
export function defenderSpeedCapMps(params: {
  moveDx: number;
  moveDy: number;
  bodyDeg?: number;
  gapPx: number;
  sprint: boolean;
  /** Vitesse de pointe propre au joueur ; absent = plafonds communs. */
  topMps?: number;
}): number {
  const forward = params.topMps ?? (params.sprint ? DEFENDER_SPRINT_MAX_MPS : DEFENDER_FORWARD_MAX_MPS);
  const lateral = Math.min(forward, DEFENDER_LATERAL_MAX_MPS);
  const backpedal = Math.min(forward, DEFENDER_BACKPEDAL_MAX_MPS);
  if (params.bodyDeg == null || params.gapPx > TURN_AND_RUN_GAP_M * PX_PER_M) return forward;
  if (Math.hypot(params.moveDx, params.moveDy) < 1e-6) return forward;
  const rel = angleGap(headingDeg(params.moveDx, params.moveDy), params.bodyDeg);
  if (rel <= 45) return forward;
  if (rel <= 90) return forward + (lateral - forward) * ((rel - 45) / 45);
  if (rel <= 135) return lateral + (backpedal - lateral) * ((rel - 90) / 45);
  return backpedal;
}

/** Ramène `target` sur le segment prev → target à `maxStepPx` au plus. */
export function clampStep(prev: Point, target: Point, maxStepPx: number): Point {
  const dx = target.x - prev.x;
  const dy = target.y - prev.y;
  const d = Math.hypot(dx, dy);
  if (d <= maxStepPx || d < 1e-9) return { x: target.x, y: target.y };
  const k = Math.max(0, maxStepPx) / d;
  return { x: prev.x + dx * k, y: prev.y + dy * k };
}
