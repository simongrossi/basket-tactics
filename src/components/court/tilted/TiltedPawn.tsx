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
