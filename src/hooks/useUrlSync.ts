import { useEffect, useRef } from 'react';
import { buildUrlSearch, parseUrlState } from '@/lib/urlState';
import { useMapStore } from '@/store';

/**
 * Menyinkronkan state utama peta (indikator, tahun, provinsi terpilih, perbandingan)
 * dengan query string URL agar tampilan dapat dibagikan.
 */
export function useUrlSync(): void {
  const indicatorId = useMapStore((s) => s.indicatorId);
  const year = useMapStore((s) => s.year);
  const selectedProvinceId = useMapStore((s) => s.selectedProvinceId);
  const comparisonIds = useMapStore((s) => s.comparisonIds);
  const initializedRef = useRef(false);

  // Baca state dari URL saat mount pertama kali
  useEffect(() => {
    const applyFromUrl = () => {
      const parsed = parseUrlState(window.location.search);
      useMapStore.setState((prev) => ({
        indicatorId: parsed.indicatorId ?? prev.indicatorId,
        year: parsed.year ?? prev.year,
        selectedProvinceId:
          parsed.selectedProvinceId !== undefined
            ? parsed.selectedProvinceId
            : prev.selectedProvinceId,
        comparisonIds: parsed.comparisonIds ?? prev.comparisonIds,
      }));
    };

    applyFromUrl();
    initializedRef.current = true;

    window.addEventListener('popstate', applyFromUrl);
    return () => {
      window.removeEventListener('popstate', applyFromUrl);
    };
  }, []);

  // Perbarui URL saat state berubah
  useEffect(() => {
    if (!initializedRef.current) return;

    const nextSearch = buildUrlSearch({
      indicatorId,
      year,
      selectedProvinceId,
      comparisonIds,
    });

    if (window.location.search !== nextSearch) {
      const nextUrl = `${window.location.pathname}${nextSearch}${window.location.hash}`;
      window.history.replaceState(null, '', nextUrl);
    }
  }, [indicatorId, year, selectedProvinceId, comparisonIds]);
}
