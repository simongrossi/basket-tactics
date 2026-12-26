import { expect, it } from 'vitest';
import { defenseSpeedSlider, formatDistance, movementBudgetToMps, mpsToMovementBudget } from '../displayUnits';
it('convertit les distances terrain en mètres et le budget par transition en m/s', () => {
  expect(formatDistance(37)).toBe('1,0 m');
  expect(movementBudgetToMps(148)).toBe(1);
  expect(mpsToMovementBudget(1)).toBe(148);
  for (const budget of [40, 75, 100, 200]) {
    expect(mpsToMovementBudget(movementBudgetToMps(budget))).toBeCloseTo(budget, 12);
  }
});

it('curseur de vitesse : vitesse de pointe réelle en profil physique', () => {
  const real = defenseSpeedSlider(true);
  expect(real.toMps(110)).toBeCloseTo(5.5, 6);
  expect(real.toSetting(real.toMps(110))).toBeCloseTo(110, 6);
  expect(defenseSpeedSlider(false).toMps(148)).toBe(1);
});
