import { BACKBOARD_HALF_WIDTH, HOOP, HOOP_OPPOSITE, HOOP_RADIUS } from '@/lib/data/court';
import { BACKBOARD_BOTTOM, BACKBOARD_TOP, RIM_HEIGHT, liftY } from '@/lib/logic/tiltedView';

const NET_STRANDS = Array.from({ length: 8 }, (_, i) => (i * Math.PI) / 4);

/** Panier en relief. `far` : au fond, face à la caméra. `near` : vu de dos. */
export function TiltedHoop({ end }: { end: 'far' | 'near' }) {
  const hoop = end === 'far' ? HOOP : HOOP_OPPOSITE;
  const toBaseline = end === 'far' ? -1 : 1;
  const boardY = hoop.y + toBaseline * 11;
  const poleY = hoop.y + toBaseline * 67;
  const boardTop = boardY + liftY(BACKBOARD_TOP);
  const rimY = hoop.y + liftY(RIM_HEIGHT);
  const netY = hoop.y + liftY(RIM_HEIGHT - 16);

  const support = (
    <path
      d={`M ${hoop.x} ${poleY} V ${poleY + liftY(120)} L ${hoop.x} ${boardY + liftY(125)}`}
      fill="none" stroke="#475569" strokeWidth={7} strokeLinejoin="round"
    />
  );
  const board = (
    <g>
      <rect
        x={hoop.x - BACKBOARD_HALF_WIDTH} y={boardTop}
        width={BACKBOARD_HALF_WIDTH * 2}
        height={liftY(BACKBOARD_BOTTOM) - liftY(BACKBOARD_TOP)}
        fill="#ffffff" fillOpacity={end === 'far' ? 0.8 : 0.35}
        stroke="#475569" strokeWidth={1.5}
      />
      {end === 'far' && (
        <rect
          x={hoop.x - 11} y={boardY + liftY(131)} width={22}
          height={liftY(114) - liftY(131)}
          fill="none" stroke="#ea580c" strokeWidth={1.5}
        />
      )}
    </g>
  );
  const basket = (
    <g>
      {NET_STRANDS.map((a) => (
        <line
          key={a}
          x1={hoop.x + HOOP_RADIUS * Math.cos(a)} y1={rimY + HOOP_RADIUS * Math.sin(a)}
          x2={hoop.x + 5 * Math.cos(a)} y2={netY + 5 * Math.sin(a)}
          stroke="#ffffff" strokeWidth={1.2}
        />
      ))}
      <circle cx={hoop.x} cy={rimY} r={HOOP_RADIUS} fill="none" stroke="#ea580c" strokeWidth={2.5} />
    </g>
  );

  return (
    <g data-tilted-hoop={end} pointerEvents="none">
      {end === 'far' ? <>{support}{board}{basket}</> : <>{basket}{board}{support}</>}
    </g>
  );
}
