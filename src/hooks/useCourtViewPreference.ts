'use client';

import { useCallback, useEffect, useState } from 'react';
import type { CourtViewKind } from '@/lib/logic/tiltedView';

const STORAGE_KEY = 'bt:courtView:v1';

/** Préférence d'affichage, hors AppState : ni undo, ni export, ni partage. */
export function useCourtViewPreference(): [CourtViewKind, (view: CourtViewKind) => void] {
  const [view, setViewState] = useState<CourtViewKind>('classic');

  useEffect(() => {
    try {
      if (window.localStorage.getItem(STORAGE_KEY) === 'tilted') setViewState('tilted');
    } catch {
      // Stockage indisponible : vue classique.
    }
  }, []);

  const setView = useCallback((next: CourtViewKind) => {
    setViewState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Le choix reste valable pour la session.
    }
  }, []);

  return [view, setView];
}
