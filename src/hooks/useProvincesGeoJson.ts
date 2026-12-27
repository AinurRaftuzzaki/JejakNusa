import { useCallback, useEffect, useState } from 'react';
import type { FeatureCollection, Geometry } from 'geojson';
import type { IndonesiaGeoJson, RawProvinceGeoProperties } from '@/data/geo-metadata';
import { normalizeProvinceGeoJson } from '@/lib/geo';

interface UseProvincesGeoJsonState {
  data: IndonesiaGeoJson | null;
  loading: boolean;
  error: string | null;
  retry: () => void;
}

const GEOJSON_URL = '/data/indonesia-provinces.geojson';

export function useProvincesGeoJson(): UseProvincesGeoJsonState {
  const [data, setData] = useState<IndonesiaGeoJson | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState<number>(0);

  const retry = useCallback(() => {
    setAttempt((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadGeoJson() {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch(GEOJSON_URL, { signal: controller.signal });
        if (!response.ok) {
          throw new Error(`Gagal memuat peta (HTTP ${String(response.status)})`);
        }
        const raw = (await response.json()) as FeatureCollection<
          Geometry,
          RawProvinceGeoProperties
        >;
        const normalized = normalizeProvinceGeoJson(raw);
        setData(normalized);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        const message =
          err instanceof Error ? err.message : 'Terjadi kesalahan saat memuat data peta GeoJSON.';
        setError(message);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadGeoJson();

    return () => {
      controller.abort();
    };
  }, [attempt]);

  return { data, loading, error, retry };
}
