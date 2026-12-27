import { geoMercator, geoPath, type GeoPath, type GeoProjection } from 'd3-geo';
import type { FeatureCollection, Geometry } from 'geojson';
import { PROVINCE_BY_ID } from '@/data';
import type {
  IndonesiaGeoJson,
  ProvinceFeature,
  RawProvinceGeoProperties,
} from '@/data/geo-metadata';

export interface MapProjectionResult {
  projection: GeoProjection;
  pathGenerator: GeoPath<unknown, ProvinceFeature>;
}

/**
 * Menormalisasi GeoJSON mentah agar setiap feature memiliki kode provinsi BPS 2 digit (`code`)
 * dan nama resmi yang konsisten dengan dataset statistik.
 */
export function normalizeProvinceGeoJson(
  raw: FeatureCollection<Geometry, RawProvinceGeoProperties>,
): IndonesiaGeoJson {
  const features: ProvinceFeature[] = [];

  for (const feature of raw.features) {
    const props = feature.properties;
    const rawCode = props.kemdagri_code ?? (props.id !== undefined ? String(props.id) : '');
    const code = rawCode.trim().padStart(2, '0');
    const matchedProvince = PROVINCE_BY_ID[code];

    const fallbackName = props.NAME_1 ?? props.kemdagri_name ?? props.province_name ?? code;

    const normalizedFeature: ProvinceFeature = {
      type: 'Feature',
      id: code,
      geometry: feature.geometry,
      properties: {
        code,
        name: matchedProvince?.name ?? fallbackName,
        isoCode: props.iso_code ?? '',
        areaKm2: typeof props.LUAS === 'number' && Number.isFinite(props.LUAS) ? props.LUAS : null,
      },
    };

    features.push(normalizedFeature);
  }

  return {
    type: 'FeatureCollection',
    features,
  };
}

/**
 * Membuat proyeksi Mercator yang disesuaikan (fitExtent) untuk kepulauan Indonesia
 * sehingga seluruh 38 provinsi dari Sabang sampai Merauke tampil proporsional.
 */
export function createIndonesiaProjection(
  geojson: IndonesiaGeoJson,
  width: number,
  height: number,
  padding = 20,
): MapProjectionResult {
  const safePadding = Math.max(0, Math.min(padding, Math.min(width, height) / 4));
  const projection = geoMercator().fitExtent(
    [
      [safePadding, safePadding],
      [width - safePadding, height - safePadding],
    ],
    geojson,
  );

  const pathGenerator = geoPath<unknown, ProvinceFeature>(projection);

  return { projection, pathGenerator };
}

export function getFeaturePath(
  pathGenerator: GeoPath<unknown, ProvinceFeature>,
  feature: ProvinceFeature,
): string {
  return pathGenerator(feature) ?? '';
}
