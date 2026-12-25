'use client';

import { Box, Square } from 'lucide-react';
import type { CourtViewKind } from '@/lib/logic/tiltedView';

export function CourtViewToggle({ view, onChange, belowHeader = false }: {
  view: CourtViewKind;
  onChange: (view: CourtViewKind) => void;
  /** Mode lecteur : laisse la place à l'en-tête posé sur le terrain. */
  belowHeader?: boolean;
}) {
  const tilted = view === 'tilted';
  return (
    <button
      type="button"
      className={`bt-court-view-toggle${belowHeader ? ' below-header' : ''}`}
      aria-label="Vue inclinée"
      aria-pressed={tilted}
      onClick={() => onChange(tilted ? 'classic' : 'tilted')}
    >
      {tilted ? <Square size={18} aria-hidden /> : <Box size={18} aria-hidden />}
      <span>{tilted ? 'Vue classique' : 'Vue inclinée'}</span>
    </button>
  );
}
