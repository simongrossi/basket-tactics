import { COURT, FULL_COURT_HEIGHT } from '@/lib/data/court';
import { FLOOR_THICKNESS, liftY } from '@/lib/logic/tiltedView';

const EDGE = { classic: '#9c6b3c', blackboard: '#0b0f14', modern: '#1e293b' } as const;

/** Tranche avant du parquet, dans le repère du sol. */
export function TiltedFloor({ fullCourt, theme = 'classic' }: {
  fullCourt: boolean;
  theme?: keyof typeof EDGE;
}) {
  return (
    <rect
      x={0}
      y={fullCourt ? FULL_COURT_HEIGHT : COURT.height}
      width={COURT.width}
      height={-liftY(FLOOR_THICKNESS)}
      fill={EDGE[theme]}
    />
  );
}
