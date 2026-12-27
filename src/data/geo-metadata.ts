import type { Feature, FeatureCollection, Geometry } from 'geojson';
import type { DataSourceMetadata } from '@/types';

export interface RawProvinceGeoProperties {
  NAME_1?: string;
  LUAS?: number;
  id?: number | string;
  region_id?: number;
  province_name?: string;
  kemdagri_code?: string;
  kemdagri_name?: string;
  iso_code?: string;
  bappenas_code?: string | null;
}

export interface NormalizedProvinceProperties {
  /** Kode provinsi BPS/Kemendagri 2 digit (mis. "11".."96") */
  code: string;
  /** Nama provinsi sesuai dataset BPS */
  name: string;
  /** Kode ISO 3166-2:ID (mis. "ID-JK") */
  isoCode: string;
  /** Luas wilayah (km²) dari properti GeoJSON */
  areaKm2: number | null;
}

export type ProvinceFeature = Feature<Geometry, NormalizedProvinceProperties>;
export type IndonesiaGeoJson = FeatureCollection<Geometry, NormalizedProvinceProperties>;

export const GEO_SOURCE_METADATA: DataSourceMetadata = {
  sourceName: 'mikysetiawan / BIG & Kemendagri (38 Provinsi)',
  sourceUrl: 'https://github.com/mikysetiawan/indonesia-geojson-maps-38-province-514-cities',
  publication:
    'indonesia_province_38.geojson (batas administrasi 38 provinsi hasil pemekaran Papua)',
  license: 'CC BY 4.0 (Dataset) / MIT (Repository)',
  fetchedAt: '2026-12-27',
  isSample: false,
  notes: 'Batas wilayah 38 provinsi Indonesia termasuk 4 Daerah Otonom Baru (DOB) Papua.',
};
