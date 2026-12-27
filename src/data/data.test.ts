import { describe, expect, it } from 'vitest';
import { dataset, getIndicatorById, getProvinceValue, PROVINCE_BY_ID } from './index';

describe('bps-indicators dataset', () => {
  it('contains all 38 Indonesian provinces with unique IDs and names', () => {
    expect(dataset.provinces).toHaveLength(38);
    const ids = new Set(dataset.provinces.map((p) => p.id));
    const names = new Set(dataset.provinces.map((p) => p.name));
    expect(ids.size).toBe(38);
    expect(names.size).toBe(38);
    expect(PROVINCE_BY_ID['31']?.name).toBe('DKI Jakarta');
  });

  it('includes 4 indicators with complete BPS source metadata', () => {
    expect(dataset.indicators).toHaveLength(4);
    for (const indicator of dataset.indicators) {
      expect(indicator.metadata.sourceName).toContain('BPS');
      expect(indicator.metadata.sourceUrl).toMatch(/^https:\/\//);
      expect(indicator.metadata.license.length).toBeGreaterThan(10);
      expect(indicator.metadata.fetchedAt).toBe('2026-12-27');
      expect(indicator.metadata.isSample).toBe(false);
    }
    expect(getIndicatorById('ipm').unit).toBe('poin');
  });

  it('has valid numeric or null values for all provinces across 2022–2024', () => {
    for (const province of dataset.provinces) {
      for (const indicator of dataset.indicators) {
        for (const year of dataset.years) {
          const val = getProvinceValue(province, indicator.id, year);
          if (val !== null) {
            expect(Number.isFinite(val)).toBe(true);
            expect(val).toBeGreaterThanOrEqual(0);
          }
        }
      }
    }
  });
});
