import { PX_PER_M } from '../data/court';
import { DEFENDER_SPRINT_MAX_MPS, defenderTopSpeedMps } from './playback/kinematicLimits';
import { DEFAULT_SECONDS_PER_STEP } from './timecode';

export function formatDistance(px: number): string {
  return `${(px / PX_PER_M).toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} m`;
}
/** Legacy movement setting is a distance per standard transition, not px/s. */
export function movementBudgetToMps(px: number): number {
  return px / PX_PER_M / DEFAULT_SECONDS_PER_STEP;
}
export function mpsToMovementBudget(mps: number): number {
  return mps * PX_PER_M * DEFAULT_SECONDS_PER_STEP;
}

/** Curseur « vitesse » de la défense. En cinématique physique, le réglage est
 *  une échelle de vitesse de pointe : afficher le budget par étape annonçait
 *  0,74 m/s à des défenseurs qui courent à 5,5 m/s. */
export function defenseSpeedSlider(physical: boolean) {
  if (!physical) {
    return { min: movementBudgetToMps(40), max: movementBudgetToMps(200), toMps: movementBudgetToMps, toSetting: mpsToMovementBudget };
  }
  const mpsPerPx = defenderTopSpeedMps({ maxSpeedPx: 100 }) / 100;
  return {
    min: defenderTopSpeedMps({ maxSpeedPx: 40 }),
    max: DEFENDER_SPRINT_MAX_MPS,
    toMps: (px: number) => defenderTopSpeedMps({ maxSpeedPx: px }),
    toSetting: (mps: number) => mps / mpsPerPx,
  };
}
