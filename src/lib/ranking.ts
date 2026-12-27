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

export interface RankedProvinceItem {
  province: ProvinceRecord;
  value: number | null;
  rank: number | null;
}

/**
 * Mengembalikan daftar provinsi terurut beserta peringkat dan nilainya untuk bar chart.
 * Provinsi dengan nilai null ditempatkan di bagian akhir daftar.
 */
export function getRankedProvinces(
  provinces: readonly ProvinceRecord[],
  indicatorId: IndicatorId,
  year: number,
  ascending = false,
  reverseOrder = false,
): RankedProvinceItem[] {
  const ranks = computeProvinceRanks(provinces, indicatorId, year, ascending);

  const withValue: RankedProvinceItem[] = [];
  const withoutValue: RankedProvinceItem[] = [];

  for (const province of provinces) {
    const val = getProvinceValue(province, indicatorId, year);
    const rankInfo = ranks[province.id];
    if (val !== null && rankInfo) {
      withValue.push({ province, value: val, rank: rankInfo.rank });
    } else {
      withoutValue.push({ province, value: null, rank: null });
    }
  }

  withValue.sort((a, b) => {
    const rankA = a.rank ?? Number.MAX_SAFE_INTEGER;
    const rankB = b.rank ?? Number.MAX_SAFE_INTEGER;
    return reverseOrder ? rankB - rankA : rankA - rankB;
  });

  return [...withValue, ...withoutValue];
}
