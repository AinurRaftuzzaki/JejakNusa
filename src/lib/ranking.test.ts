import { describe, expect, it } from 'vitest';
import { dataset } from '@/data';
import { computeProvinceRanks } from './ranking';

describe('computeProvinceRanks', () => {
  it('ranks DKI Jakarta #1 for IPM 2024 (descending)', () => {
    const ranks = computeProvinceRanks(dataset.provinces, 'ipm', 2024, false);
    expect(ranks['31']?.rank).toBe(1);
    expect(ranks['31']?.total).toBe(38);
    expect(ranks['95']?.rank).toBe(38); // Papua Pegunungan
  });

  it('excludes null values from ranking total (e.g. IPM 2022 has 34 provinces)', () => {
    const ranks = computeProvinceRanks(dataset.provinces, 'ipm', 2022, false);
    expect(ranks['31']?.total).toBe(34);
    expect(ranks['93']).toBeUndefined(); // Papua Selatan null in 2022
  });

  it('supports ascending ranking (lowest value = #1, e.g. lowest poverty)', () => {
    const ranks = computeProvinceRanks(dataset.provinces, 'poverty', 2024, true);
    expect(ranks['51']?.rank).toBe(1); // Bali 4.00%
  });
});
