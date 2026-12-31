import type { AttackerPositions, DefenderPositions } from '../types';
import { HOOP } from './court';

/**
 * Position canonique de défenseurs alignés entre chaque attaquant et le panier
 * à `dist` pixels (défaut 40 px). Le moteur recalcule ensuite les positions
 * effectives selon le système défensif et les règles actives.
 */
export function defaultDef(off: AttackerPositions, dist = 40): DefenderPositions {
  const ids: (keyof AttackerPositions)[] = ['O1', 'O2', 'O3', 'O4', 'O5'];
  const def = {} as DefenderPositions;
  ids.forEach((oId, i) => {
    const dId = `D${i + 1}` as keyof DefenderPositions;
    const att = off[oId];
    const dx = HOOP.x - att.x;
    const dy = HOOP.y - att.y;
    const len = Math.hypot(dx, dy) || 1;
    def[dId] = {
      x: Math.round(att.x + (dx / len) * dist),
      y: Math.round(att.y + (dy / len) * dist),
    };
  });
  return def;
}
