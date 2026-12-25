import type { Point } from '@/lib/types';
import { carrierHandPosition } from '@/lib/logic/geometry';
import { ballOnGround, liftY, uprightTransform, type PassKind } from '@/lib/logic/tiltedView';
import { BallSprite } from '../../Player';

const RADIUS = 7.5;

export function TiltedBall({ pos, inFlight, carrierPos, carrierOrientation, dominantHand, pass }: {
  pos: Point;
  inFlight: boolean;
  carrierPos?: Point;
  carrierOrientation?: number;
  dominantHand?: 'right' | 'left';
  pass?: { kind: PassKind; t: number };
}) {
  const hand = carrierPos && carrierOrientation !== undefined
    ? carrierHandPosition(carrierPos, carrierOrientation, dominantHand)
    : undefined;
  const ground = ballOnGround({ pos, inFlight, hand, pass });
  const y = ground.y + liftY(ground.z);
  return (
    <g pointerEvents="none">
      <circle
        data-ball-shadow cx={ground.x} cy={ground.y} r={7}
        fill="#000000" opacity={Math.max(0.12, 0.35 - ground.z * 0.002)}
      />
      <g data-ball-y={y} transform={uprightTransform(ground.x, y)}>
        <BallSprite x={ground.x} y={y} r={RADIUS} inFlight={inFlight} />
      </g>
    </g>
  );
}
