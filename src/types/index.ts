export type IndicatorId = 'ipm' | 'poverty' | 'unemployment' | 'population';

export type RegionGroup =
  'Sumatera' | 'Jawa' | 'Bali & Nusa Tenggara' | 'Kalimantan' | 'Sulawesi' | 'Maluku' | 'Papua';

export type ColorSchemeId = 'viridis' | 'ylgnbu' | 'oranges' | 'reds' | 'blues';

export interface DataSourceMetadata {
  sourceName: string;
  sourceUrl: string;
  publication: string;
  license: string;
  fetchedAt: string;
  isSample: boolean;
  notes?: string;
}

export interface IndicatorDefinition {
  id: IndicatorId;
  name: string;
  shortName: string;
  description: string;
  unit: string;
  decimals: number;
  higherIsBetter: boolean | null;
  colorScheme: ColorSchemeId;
  years: number[];
  metadata: DataSourceMetadata;
}

export type YearlyValues = Record<string, number | null>;

export interface ProvinceRecord {
  /** Kode provinsi resmi BPS (2 digit, mis. "11" untuk Aceh, "31" untuk DKI Jakarta) */
  id: string;
  /** Nama resmi provinsi */
  name: string;
  /** Pengelompokan wilayah geografis */
  region: RegionGroup;
  /** Nilai indikator per tahun */
  values: Record<IndicatorId, YearlyValues>;
}

export interface JejakNusaDataset {
  schemaVersion: string;
  generatedAt: string;
  years: number[];
  indicators: IndicatorDefinition[];
  provinces: ProvinceRecord[];
  nationalTotals: Record<IndicatorId, YearlyValues>;
}
