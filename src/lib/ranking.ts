import { getProvinceValue } from '@/data';
import type { IndicatorId, ProvinceRecord } from '@/types';

export interface ProvinceRankInfo {
  rank: number;
  total: number;
  value: number;
}

/**
 * Menghitung peringkat setiap provinsi untuk indikator dan tahun tertentu.
 * Nilai tertinggi mendapat peringkat #1 (kecuali jika ascending=true, nilai terendah #1).
 * Provinsi dengan nilai null tidak masuk peringkat.
 */
export function computeProvinceRanks(
  provinces: readonly ProvinceRecord[],
  indicatorId: IndicatorId,
  year: number,
  ascending = false,
): Record<string, ProvinceRankInfo> {
  const validEntries: { id: string; name: string; value: number }[] = [];

  for (const province of provinces) {
    const val = getProvinceValue(province, indicatorId, year);
    if (val !== null) {
      validEntries.push({ id: province.id, name: province.name, value: val });
    }
  }

  validEntries.sort((a, b) => {
    const diff = ascending ? a.value - b.value : b.value - a.value;
    if (diff !== 0) return diff;
    return a.name.localeCompare(b.name, 'id-ID');
  });

  const total = validEntries.length;
  const result: Record<string, ProvinceRankInfo> = {};

  validEntries.forEach((entry, index) => {
    result[entry.id] = {
      rank: index + 1,
      total,
      value: entry.value,
    };
  });

  return result;
}
