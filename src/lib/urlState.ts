import { dataset, INDICATOR_MAP, PROVINCE_BY_ID } from '@/data';
import type { IndicatorId } from '@/types';

export interface UrlMapState {
  indicatorId?: IndicatorId;
  year?: number;
  selectedProvinceId?: string | null;
  comparisonIds?: string[];
}

function isValidIndicator(value: string | null): value is IndicatorId {
  return value !== null && value in INDICATOR_MAP;
}

/**
 * Mem-parsing query string URL menjadi state peta yang tervalidasi.
 */
export function parseUrlState(search: string): UrlMapState {
  const params = new URLSearchParams(search);
  const result: UrlMapState = {};

  const ind = params.get('ind');
  if (isValidIndicator(ind)) {
    result.indicatorId = ind;
  }

  const rawYear = params.get('year');
  if (rawYear !== null) {
    const parsedYear = Number(rawYear);
    if (Number.isInteger(parsedYear) && dataset.years.includes(parsedYear)) {
      result.year = parsedYear;
    }
  }

  const prov = params.get('prov');
  if (prov !== null && prov in PROVINCE_BY_ID) {
    result.selectedProvinceId = prov;
  }

  const cmp = params.get('cmp');
  if (cmp !== null && cmp.trim().length > 0) {
    const validIds = Array.from(
      new Set(
        cmp
          .split(',')
          .map((id) => id.trim())
          .filter((id) => id in PROVINCE_BY_ID),
      ),
    ).slice(0, 3);
    if (validIds.length > 0) {
      result.comparisonIds = validIds;
    }
  }

  return result;
}

/**
 * Membangun query string URL dari state peta saat ini.
 */
export function buildUrlSearch(state: {
  indicatorId: IndicatorId;
  year: number;
  selectedProvinceId: string | null;
  comparisonIds: string[];
}): string {
  const params = new URLSearchParams();
  params.set('ind', state.indicatorId);
  params.set('year', String(state.year));

  if (state.selectedProvinceId) {
    params.set('prov', state.selectedProvinceId);
  }
  if (state.comparisonIds.length > 0) {
    params.set('cmp', state.comparisonIds.join(','));
  }

  const query = params.toString();
  return query.length > 0 ? `?${query}` : '';
}
