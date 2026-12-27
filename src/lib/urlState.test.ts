import { describe, expect, it } from 'vitest';
import { buildUrlSearch, parseUrlState } from './urlState';

describe('urlState utilities', () => {
  it('parses valid URL parameters and ignores invalid ones', () => {
    const parsed = parseUrlState('?ind=poverty&year=2023&prov=31&cmp=31,32,999,31');
    expect(parsed.indicatorId).toBe('poverty');
    expect(parsed.year).toBe(2023);
    expect(parsed.selectedProvinceId).toBe('31');
    expect(parsed.comparisonIds).toEqual(['31', '32']);

    const invalid = parseUrlState('?ind=unknown&year=1999&prov=00');
    expect(invalid.indicatorId).toBeUndefined();
    expect(invalid.year).toBeUndefined();
    expect(invalid.selectedProvinceId).toBeUndefined();
  });

  it('builds clean query strings from map state', () => {
    const query = buildUrlSearch({
      indicatorId: 'ipm',
      year: 2024,
      selectedProvinceId: '34',
      comparisonIds: ['31', '34'],
    });
    expect(query).toBe('?ind=ipm&year=2024&prov=34&cmp=31%2C34');
  });
});
