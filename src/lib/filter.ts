import { getProvinceValue } from '@/data';
import type { IndicatorId, ProvinceRecord } from '@/types';

export type ValueRange = readonly [number, number];

/**
 * Mengembalikan himpunan ID provinsi yang lolos pencarian teks dan filter rentang nilai.
 */
export function getMatchedProvinceIds(
  provinces: readonly ProvinceRecord[],
  indicatorId: IndicatorId,
  year: number,
  searchQuery: string,
  valueRange: ValueRange | null,
): Set<string> {
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const matched = new Set<string>();

  for (const province of provinces) {
    if (normalizedQuery.length > 0) {
      const haystack = `${province.name} ${province.region} ${province.id}`.toLowerCase();
      if (!haystack.includes(normalizedQuery)) {
        continue;
      }
    }

    if (valueRange !== null) {
      const value = getProvinceValue(province, indicatorId, year);
      if (value === null || value < valueRange[0] || value > valueRange[1]) {
        continue;
      }
    }

    matched.add(province.id);
  }

  return matched;
}
