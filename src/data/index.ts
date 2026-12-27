import rawDataset from './bps-indicators.json';
import type { IndicatorDefinition, IndicatorId, JejakNusaDataset, ProvinceRecord } from '@/types';

export const dataset: JejakNusaDataset = rawDataset as JejakNusaDataset;

export const INDICATOR_MAP: Record<IndicatorId, IndicatorDefinition> = Object.fromEntries(
  dataset.indicators.map((indicator) => [indicator.id, indicator]),
) as Record<IndicatorId, IndicatorDefinition>;

export const PROVINCE_BY_ID: Record<string, ProvinceRecord> = Object.fromEntries(
  dataset.provinces.map((province) => [province.id, province]),
);

export function getIndicatorById(id: IndicatorId): IndicatorDefinition {
  return INDICATOR_MAP[id];
}

export function getProvinceValue(
  province: ProvinceRecord,
  indicatorId: IndicatorId,
  year: number,
): number | null {
  const val = province.values[indicatorId][String(year)];
  return val ?? null;
}
