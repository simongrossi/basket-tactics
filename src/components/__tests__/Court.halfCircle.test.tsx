// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { CourtBackground } from '../Court';
import { COURT } from '@/lib/data/court';

describe('Court — cercle central en demi-terrain', () => {
  it('s’arrête au bord du parquet au lieu de déborder dessous', () => {
    const { container } = render(<svg><CourtBackground /></svg>);
    const arc = container.querySelector('[data-half-center-circle]')!;
    const [, y1, y2] = /^M \S+ (\S+) A .* (\S+)$/.exec(arc.getAttribute('d')!)!;
    expect(Number(y1)).toBe(COURT.height);
    expect(Number(y2)).toBe(COURT.height);
    const overflow = [...container.querySelectorAll('circle')].filter(
      (c) => Number(c.getAttribute('cy')) + Number(c.getAttribute('r')) > COURT.height,
    );
    expect(overflow).toEqual([]);
  });
});
