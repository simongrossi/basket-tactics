import { COURT, FULL_COURT_HEIGHT } from '@/lib/data/court';
import { FLOOR_THICKNESS, liftY } from '@/lib/logic/tiltedView';

const EDGE = { classic: '#9c6b3c', blackboard: '#0b0f14', modern: '#1e293b' } as const;

export const tiltedFloorClipId = (fullCourt: boolean) =>
  `bt-tilted-floor-${fullCourt ? 'full' : 'half'}`;

/** Tranche avant du parquet, dans le repère du sol. Fournit aussi la découpe du
 *  marquage : en demi-terrain, le cercle central dépasse du parquet (la vue
 *  classique le coupe au bord du cadre). */
export function TiltedFloor({ fullCourt, theme = 'classic' }: {
  fullCourt: boolean;
  theme?: keyof typeof EDGE;
}) {
  const depth = fullCourt ? FULL_COURT_HEIGHT : COURT.height;
  return (
    <>
      <clipPath id={tiltedFloorClipId(fullCourt)}>
        <rect x={0} y={0} width={COURT.width} height={depth} />
      </clipPath>
      <rect
        x={0}
        y={depth}
        width={COURT.width}
        height={-liftY(FLOOR_THICKNESS)}
        fill={EDGE[theme]}
      />
    </>
  );
}
