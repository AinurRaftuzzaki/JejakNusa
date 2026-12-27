import { describe, expect, it } from 'vitest';
import { dataset } from '@/data';
import { getMatchedProvinceIds } from './filter';

describe('getMatchedProvinceIds', () => {
  it('matches all 38 provinces when search and valueRange are empty', () => {
    const matched = getMatchedProvinceIds(dataset.provinces, 'ipm', 2024, '', null);
    expect(matched.size).toBe(38);
  });

  it('filters by province name, region, or BPS code case-insensitively', () => {
    const byName = getMatchedProvinceIds(dataset.provinces, 'ipm', 2024, 'jakarta', null);
    expect(byName.has('31')).toBe(true);
    expect(byName.size).toBe(1);

    const byRegion = getMatchedProvinceIds(dataset.provinces, 'ipm', 2024, 'kalimantan', null);
    expect(byRegion.size).toBe(5);
  });

  it('filters by numeric valueRange and excludes null values', () => {
    const highIpm = getMatchedProvinceIds(dataset.provinces, 'ipm', 2024, '', [80, 90]);
    expect(highIpm.has('31')).toBe(true); // DKI Jakarta 83.08
    expect(highIpm.has('34')).toBe(true); // DI Yogyakarta 81.55
    expect(highIpm.size).toBe(2);

    const ipm2022Range = getMatchedProvinceIds(dataset.provinces, 'ipm', 2022, '', [50, 90]);
    expect(ipm2022Range.has('93')).toBe(false); // Papua Selatan null in 2022
  });
});
