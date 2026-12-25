// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { TiltedBall } from '../court/tilted/TiltedBall';
import { liftY } from '@/lib/logic/tiltedView';

afterEach(cleanup);
const attr = (c: HTMLElement, sel: string, name: string) =>
  Number(c.querySelector(sel)!.getAttribute(name));

describe('TiltedBall', () => {
  it('sépare l’ombre au sol et le ballon en vol', () => {
    const { container } = render(
      <svg><TiltedBall pos={{ x: 200, y: 160, z: 40 }} inFlight pass={{ kind: 'lob', t: 0.5 }} /></svg>
    );
    expect(attr(container, '[data-ball-shadow]', 'cy')).toBe(200);
    expect(attr(container, '[data-ball-y]', 'data-ball-y')).toBeCloseTo(200 + liftY(65));
  });

  it('suit la main du porteur', () => {
    const { container } = render(
      <svg>
        <TiltedBall
          pos={{ x: 0, y: 0, z: 25 }} inFlight={false}
          carrierPos={{ x: 100, y: 100 }} carrierOrientation={0} dominantHand="left"
        />
      </svg>
    );
    expect(attr(container, '[data-ball-shadow]', 'cx')).toBe(84);
    expect(attr(container, '[data-ball-shadow]', 'cy')).toBe(84);
  });
});
