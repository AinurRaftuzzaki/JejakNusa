import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { FeatureCollection, Geometry } from 'geojson';
import { PROVINCE_BY_ID } from '@/data';
import type { RawProvinceGeoProperties } from '@/data/geo-metadata';
import { createIndonesiaProjection, getFeaturePath, normalizeProvinceGeoJson } from './geo';

function loadRawGeoJson(): FeatureCollection<Geometry, RawProvinceGeoProperties> {
  const filePath = path.resolve(process.cwd(), 'public/data/indonesia-provinces.geojson');
  const rawText = fs.readFileSync(filePath, 'utf8');
  return JSON.parse(rawText) as FeatureCollection<Geometry, RawProvinceGeoProperties>;
}

describe('geo utilities', () => {
  it('normalizes all 38 GeoJSON features to matching BPS province IDs', () => {
    const raw = loadRawGeoJson();
    const normalized = normalizeProvinceGeoJson(raw);

    expect(normalized.features).toHaveLength(38);

    const codes = new Set<string>();
    for (const feature of normalized.features) {
      const { code, name } = feature.properties;
      expect(PROVINCE_BY_ID[code]).toBeDefined();
      expect(name).toBe(PROVINCE_BY_ID[code]?.name);
      codes.add(code);
    }
    expect(codes.size).toBe(38);
  });

  it('generates valid non-empty SVG paths using Mercator projection', () => {
    const raw = loadRawGeoJson();
    const normalized = normalizeProvinceGeoJson(raw);
    const { pathGenerator } = createIndonesiaProjection(normalized, 960, 400, 16);

    for (const feature of normalized.features) {
      const d = getFeaturePath(pathGenerator, feature);
      expect(d.length).toBeGreaterThan(10);
      expect(d.startsWith('M')).toBe(true);
    }
  });
});
