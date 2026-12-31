import { describe, expect, it } from 'vitest';
import {
  CLASSIC_TEMPLATES,
  LAB_TEMPLATES,
  TEMPLATE_CATEGORY_GROUPS,
  TEMPLATES,
} from '../templates';
import { MODERN_SET_TEMPLATES } from '../modernSetsTemplates';
import { EUROLEAGUE_SET_TEMPLATES } from '../euroleagueSetsTemplates';
import { NBA_SET_TEMPLATES } from '../nbaSetsTemplates';
import { NCAA_CLASSIC_TEMPLATES } from '../ncaaClassicTemplates';
import { ATO_SPECIAL_TEMPLATES } from '../atoSpecialTemplates';
import { MOTION_TEMPLATES } from '../motionTemplates';
import { DRILL_SCENARIOS } from '../drillScenarios';
import { DEFENSE_PRESETS } from '../defensePresets';
import { STARTING_FORMATIONS } from '../startingFormations';
import { applyDefensePreset } from '@/lib/state/transforms/defenseTransforms';
import { COURT, PLAYER_MIN_CLEARANCE_PX, PX_PER_M } from '../court';
import { makeInitialState } from '../initial';
import { loadTemplate } from '@/lib/state/transforms/coreTransforms';
import type { AttackerId } from '@/lib/types';

const ATT_IDS: AttackerId[] = ['O1', 'O2', 'O3', 'O4', 'O5'];

describe('Catalogue étendu de systèmes connus — intégrité', () => {
  it('tous les IDs de TEMPLATES sont uniques', () => {
    const ids = TEMPLATES.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('TEMPLATE_CATEGORY_GROUPS partitionne exactement CLASSIC_TEMPLATES sans doublon ni oubli', () => {
    const groupedIds = TEMPLATE_CATEGORY_GROUPS.flatMap((g) => g.templates.map((t) => t.id));
    expect(new Set(groupedIds).size).toBe(groupedIds.length);
    expect(new Set(groupedIds)).toEqual(new Set(CLASSIC_TEMPLATES.map((t) => t.id)));
    expect(LAB_TEMPLATES.every((lab) => !groupedIds.includes(lab.id))).toBe(true);
  });

  it('les nouveaux packs (modernes, Euroleague, NBA, NCAA, ATO, motion, drills) ont des tags, descriptions et positions dans le terrain', () => {
    const added = [
      ...MODERN_SET_TEMPLATES,
      ...EUROLEAGUE_SET_TEMPLATES,
      ...NBA_SET_TEMPLATES,
      ...NCAA_CLASSIC_TEMPLATES,
      ...ATO_SPECIAL_TEMPLATES,
      ...MOTION_TEMPLATES,
      ...DRILL_SCENARIOS,
    ];
    expect(MODERN_SET_TEMPLATES).toHaveLength(12);
    expect(EUROLEAGUE_SET_TEMPLATES).toHaveLength(16);
    expect(NBA_SET_TEMPLATES).toHaveLength(16);
    expect(NCAA_CLASSIC_TEMPLATES).toHaveLength(12);
    expect(ATO_SPECIAL_TEMPLATES).toHaveLength(12);
    expect(MOTION_TEMPLATES).toHaveLength(8);
    expect(DRILL_SCENARIOS).toHaveLength(6);
    expect(CLASSIC_TEMPLATES).toHaveLength(125);

    for (const tpl of added) {
      expect(tpl.name.trim().length, tpl.id).toBeGreaterThan(2);
      expect(tpl.description.trim().length, tpl.id).toBeGreaterThan(20);
      expect((tpl.tags ?? []).length, `${tpl.id} tags`).toBeGreaterThanOrEqual(2);
      expect(tpl.steps.length, `${tpl.id} steps`).toBeGreaterThanOrEqual(3);

      tpl.steps.forEach((step, idx) => {
        for (const id of ATT_IDS) {
          const p = step.off[id];
          expect(p.x, `${tpl.id} step ${idx} ${id}.x`).toBeGreaterThanOrEqual(COURT.marginX);
          expect(p.x, `${tpl.id} step ${idx} ${id}.x`).toBeLessThanOrEqual(COURT.innerMaxX);
          expect(p.y, `${tpl.id} step ${idx} ${id}.y`).toBeGreaterThanOrEqual(COURT.marginY);
          expect(p.y, `${tpl.id} step ${idx} ${id}.y`).toBeLessThanOrEqual(COURT.innerMaxY);
        }
        // Règle 1 : clearance ≥ 34 px entre tous les attaquants
        for (let i = 0; i < ATT_IDS.length; i++) {
          for (let j = i + 1; j < ATT_IDS.length; j++) {
            const a = step.off[ATT_IDS[i]];
            const b = step.off[ATT_IDS[j]];
            const d = Math.hypot(a.x - b.x, a.y - b.y);
            expect(d, `${tpl.id} step ${idx} ${ATT_IDS[i]}/${ATT_IDS[j]}`).toBeGreaterThanOrEqual(
              PLAYER_MIN_CLEARANCE_PX,
            );
          }
        }
        // Distance par étape ≤ 5.5 m
        if (idx > 0) {
          const prev = tpl.steps[idx - 1].off;
          for (const id of ATT_IDS) {
            const d = Math.hypot(step.off[id].x - prev[id].x, step.off[id].y - prev[id].y);
            expect(d, `${tpl.id} ${id} step ${idx - 1}→${idx}`).toBeLessThanOrEqual(5.5 * PX_PER_M);
          }
        }
      });
    }
  });

  it('Shell Drill conserve (ou réaffiche) la défense visible alors que les drills offensifs la masquent', () => {
    const base = makeInitialState();
    const shell = DRILL_SCENARIOS.find((d) => d.id === 'drill-shell-4v4')!;
    const weave = DRILL_SCENARIOS.find((d) => d.id === 'drill-3man-weave')!;

    const afterWeave = loadTemplate(base, weave);
    expect(afterWeave.showDefenders).toBe(false);
    expect(loadTemplate(afterWeave, shell).showDefenders).toBe(true);
  });

  it('les 12 presets défensifs (homme + zone) et 10 formations de départ sont valides et sans chevauchement', () => {
    expect(DEFENSE_PRESETS).toHaveLength(12);
    expect(new Set(DEFENSE_PRESETS.map((p) => p.id)).size).toBe(DEFENSE_PRESETS.length);
    const base = makeInitialState();
    for (const preset of DEFENSE_PRESETS) {
      const next = applyDefensePreset(base, preset);
      expect(next.defenseSystem).toBe(preset.patch.defenseSystem);
      if (preset.patch.defenseSystem === 'zone' && preset.patch.zoneConfig?.type) {
        expect(next.zoneConfig.type).toBe(preset.patch.zoneConfig.type);
      }
    }

    expect(STARTING_FORMATIONS).toHaveLength(10);
    expect(new Set(STARTING_FORMATIONS.map((f) => f.id)).size).toBe(STARTING_FORMATIONS.length);
    for (const formation of STARTING_FORMATIONS) {
      for (let i = 0; i < ATT_IDS.length; i++) {
        const p = formation.positions[ATT_IDS[i]];
        expect(p.x, `${formation.id} ${ATT_IDS[i]}.x`).toBeGreaterThanOrEqual(COURT.marginX);
        expect(p.x, `${formation.id} ${ATT_IDS[i]}.x`).toBeLessThanOrEqual(COURT.innerMaxX);
        expect(p.y, `${formation.id} ${ATT_IDS[i]}.y`).toBeGreaterThanOrEqual(COURT.marginY);
        expect(p.y, `${formation.id} ${ATT_IDS[i]}.y`).toBeLessThanOrEqual(COURT.innerMaxY);
        for (let j = i + 1; j < ATT_IDS.length; j++) {
          const q = formation.positions[ATT_IDS[j]];
          expect(Math.hypot(p.x - q.x, p.y - q.y), `${formation.id} ${ATT_IDS[i]}/${ATT_IDS[j]}`)
            .toBeGreaterThanOrEqual(PLAYER_MIN_CLEARANCE_PX);
        }
      }
    }
  });
});
