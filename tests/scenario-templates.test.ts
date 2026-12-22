import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect } from 'vitest';
import {
  SCENARIO_TEMPLATES,
  TEMPLATE_PARTY_CATEGORIES,
  getScenarioTemplateById
} from '../src/core/scenario-templates';

const PUBLIC_DIR = path.resolve(process.cwd(), 'public');

function assertPublicAssetExists(url: string | null | undefined) {
  if (!url || !url.startsWith('/')) return;
  const diskPath = path.join(PUBLIC_DIR, url.replace(/^\//, ''));
  expect(fs.existsSync(diskPath), `Asset público ausente: ${url}`).toBe(true);
}

describe('scenario-templates', () => {
  it('fornece 5 templates prontos com categorias de festa, miniLayers e ativos válidos em public/', () => {
    expect(SCENARIO_TEMPLATES).toHaveLength(5);

    const validCategories = new Set(TEMPLATE_PARTY_CATEGORIES.map((c) => c.id));
    const ids = new Set<string>();
    for (const tmpl of SCENARIO_TEMPLATES) {
      expect(tmpl.id).toBeTruthy();
      expect(ids.has(tmpl.id)).toBe(false);
      ids.add(tmpl.id);

      expect(tmpl.title.length).toBeGreaterThan(4);
      expect(tmpl.description.length).toBeGreaterThan(10);
      expect(validCategories.has(tmpl.partyCategory)).toBe(true);
      expect(tmpl.partyCategoryLabel.length).toBeGreaterThan(2);
      expect(tmpl.palette.length).toBeGreaterThanOrEqual(3);
      expect(tmpl.miniLayers.length).toBeGreaterThanOrEqual(3);
      for (const layer of tmpl.miniLayers) {
        assertPublicAssetExists(layer.src);
      }
      assertPublicAssetExists(tmpl.bgImageUrl);
      assertPublicAssetExists(tmpl.coverPreviewUrl);
      expect(getScenarioTemplateById(tmpl.id)).toBe(tmpl);
    }
  });

  it('monta todas as peças dos 5 templates com coordenadas coerentes no palco 1080x1920', () => {
    for (const tmpl of SCENARIO_TEMPLATES) {
      expect(tmpl.elements.length).toBeGreaterThanOrEqual(10);
      const instanceIds = new Set<string>();

      for (const el of tmpl.elements) {
        expect(el.id).toBeTruthy();
        expect(el.instanceId).toBeTruthy();
        expect(instanceIds.has(el.instanceId!)).toBe(false);
        instanceIds.add(el.instanceId!);

        expect(el.widthCm).toBeGreaterThan(0);
        expect(el.heightCm).toBeGreaterThan(0);
        expect(el.x).toBeGreaterThanOrEqual(-150);
        expect(el.x).toBeLessThanOrEqual(1080);
        expect(el.y).toBeGreaterThanOrEqual(0);
        expect(el.y).toBeLessThanOrEqual(1700);

        assertPublicAssetExists(el.previewUrl);
        assertPublicAssetExists(el.customCoverUrl);
      }
    }
  });
});
