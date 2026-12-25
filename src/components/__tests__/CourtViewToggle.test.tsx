// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { CourtViewToggle } from '../court/CourtViewToggle';

afterEach(cleanup);

describe('CourtViewToggle', () => {
  it.each([['classic', 'false', 'tilted'], ['tilted', 'true', 'classic']] as const)(
    'depuis %s, annonce l’état et demande l’autre vue', (view, pressed, next) => {
      const onChange = vi.fn();
      render(<CourtViewToggle view={view} onChange={onChange} />);
      const button = screen.getByRole('button', { name: 'Vue inclinée' });
      expect(button.getAttribute('aria-pressed')).toBe(pressed);
      fireEvent.click(button);
      expect(onChange).toHaveBeenCalledWith(next);
    }
  );
});
