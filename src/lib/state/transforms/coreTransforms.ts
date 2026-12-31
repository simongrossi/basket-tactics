// Transformations transversales : tool, template, import/patch, playerCount.
// Toutes pures (la persistance localStorage est gérée par le hook qui appelle
// ces transforms).

import { hasArrivalActions, toDepartureLabels } from '@/lib/logic/stepActions';
import type { AppState, PlayerCount, PlayerId, Tool } from '@/lib/types';
import { migrateScriptedActions } from '@/lib/logic/scriptedActionMigration';
import { makeInitialState } from '@/lib/data/initial';
import type { Template } from '@/lib/data/templates';
import {
  ensureAnnotationsForMovement,
  reconcileMovementAnnotations,
} from '@/lib/logic/migrateAnnotations';
import {
  normalizePlayerCount,
  normalizeStateForPlayerCount,
} from '@/lib/logic/players';

export function setTool(s: AppState, tool: Tool): AppState {
  return { ...s, tool };
}

export function patch(s: AppState, p: Partial<AppState>): AppState {
  return { ...s, ...p };
}

export function setPlayerCount(s: AppState, count: PlayerCount): AppState {
  return normalizeStateForPlayerCount(s, count);
}

export function loadTemplate(s: AppState, template: Template): AppState {
  const raw = structuredClone(template.steps);
  // Modèles écrits « étape = ce qui mène ici » : libellés remontés sur
  // l'étape où l'action se voit et se joue (cf. stepActions).
  const labelled = hasArrivalActions(raw) ? toDepartureLabels(raw) : raw;
  return {
    ...s,
    librarySystemId: undefined,
    steps: reconcileMovementAnnotations(
      ensureAnnotationsForMovement(labelled, s.playerCount)
    ),
    activeStep: 0,
    defenseInitial: structuredClone(template.defenseInitial),
    scriptedActions: template.scriptedActions ? structuredClone(template.scriptedActions) : [],
    scenarioBranches: template.scenarioBranches ? structuredClone(template.scenarioBranches) : [],
    activeBranchId: template.activeBranchId !== undefined ? template.activeBranchId : null,
    continuityLoop: template.continuityLoop ? structuredClone(template.continuityLoop) : undefined,
    autoReplacementEnabled: template.autoReplacementEnabled ?? undefined,
    autoReplacementDepth: template.autoReplacementDepth ?? undefined,
    // Templates anti-zone : activent le système défensif voulu (ex. zone 2-3)
    // pour que le coach voie immédiatement l'attaque face à la bonne défense.
    defenseSystem: template.defenseSystem ?? s.defenseSystem,
    zoneConfig:
      template.defenseSystem === 'zone' && template.zoneType
        ? { ...s.zoneConfig, type: template.zoneType }
        : s.zoneConfig,
    // Drills : masquer la défense pour ne montrer que les courses attaquantes
    // (et la réafficher explicitement si un drill défensif pose `false`).
    showDefenders:
      template.hideDefenseOnLoad === true
        ? false
        : template.hideDefenseOnLoad === false
          ? true
          : s.showDefenders,
  };
}

/** Merge un état importé sur les defaults, normalise pour playerCount, migre
 *  les annotations de mouvement. Le caller fournit déjà l'état désérialisé. */
export function importState(next: AppState): AppState {
  const defaults = makeInitialState();
  const scriptedActions = next.scriptedActions
    ? migrateScriptedActions(next.scriptedActions)
    : next.scriptedActions;
  const merged: AppState = {
    ...defaults,
    ...next,
    zoneConfig: { ...defaults.zoneConfig, ...(next.zoneConfig || {}) },
    scriptedActions,
  };
  const normalized = normalizeStateForPlayerCount(
    merged,
    normalizePlayerCount(merged.playerCount)
  );
  return {
    ...normalized,
    steps: reconcileMovementAnnotations(
      ensureAnnotationsForMovement(
        normalized.steps,
        normalizePlayerCount(normalized.playerCount)
      )
    ),
  };
}

/** Reset complet → état initial. Le caller (hook) se charge de purger le
 *  localStorage avant. */
export function resetAll(): AppState {
  return makeInitialState();
}

/** F.4 — Toggle l'état "disqualifié" d'un joueur. Si déjà DQ, le
 *  libère. Si pas DQ, l'ajoute. */
export function togglePlayerDisqualified(s: AppState, playerId: PlayerId): AppState {
  const dq = s.disqualifiedPlayers ?? [];
  const idx = dq.indexOf(playerId);
  const nextDq =
    idx === -1 ? [...dq, playerId] : dq.filter((id) => id !== playerId);
  return { ...s, disqualifiedPlayers: nextDq.length > 0 ? nextDq : undefined };
}

/** F.4 — Réinitialise la liste des disqualifiés (= début de partie). */
export function clearDisqualified(s: AppState): AppState {
  return { ...s, disqualifiedPlayers: undefined };
}

/** Roster — Définit le nom personnalisé d'un joueur. */
export function setPlayerName(s: AppState, id: PlayerId, name: string): AppState {
  return {
    ...s,
    playerNames: { ...(s.playerNames ?? {}), [id]: name },
  };
}

/** Roster — Définit le numéro personnalisé d'un joueur. */
export function setPlayerNumber(s: AppState, id: PlayerId, num: string): AppState {
  return {
    ...s,
    playerNumbers: { ...(s.playerNumbers ?? {}), [id]: num },
  };
}
