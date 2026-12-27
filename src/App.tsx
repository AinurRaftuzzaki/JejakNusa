import { useMemo, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import {
  AlertCircle,
  Check,
  Download,
  ImageDown,
  MapPin,
  Moon,
  RefreshCw,
  Share2,
  Sun,
} from 'lucide-react';
import {
  AccessibleDataTable,
  ChoroplethLegend,
  ComparisonPanel,
  FilterToolbar,
  IndicatorSelector,
  IndonesiaMap,
  ProvinceDetailPanel,
  RankingBarChart,
  YearSlider,
} from '@/components';
import { dataset, getIndicatorById, getProvinceValue } from '@/data';
import { GEO_SOURCE_METADATA } from '@/data/geo-metadata';
import { useProvincesGeoJson, useTheme, useUrlSync } from '@/hooks';
import { computeIndicatorDomain, createChoroplethScale } from '@/lib/choropleth';
import { buildIndicatorCsv, downloadCsvFile } from '@/lib/exportCsv';
import { exportMapToPng } from '@/lib/exportPng';
import { getMatchedProvinceIds } from '@/lib/filter';
import { formatNumber } from '@/lib/format';
import { computeProvinceRanks } from '@/lib/ranking';
import { useMapStore } from '@/store';

export function App() {
  useUrlSync();
  const { isDark, toggleTheme } = useTheme();
  const { data: geojson, loading, error, retry } = useProvincesGeoJson();
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [exportingPng, setExportingPng] = useState(false);
  const indicatorId = useMapStore((s) => s.indicatorId);
  const year = useMapStore((s) => s.year);
  const selectedProvinceId = useMapStore((s) => s.selectedProvinceId);
  const searchQuery = useMapStore((s) => s.searchQuery);
  const valueRange = useMapStore((s) => s.valueRange);

  const indicator = getIndicatorById(indicatorId);

  const { domain, bins, colorByCode, valueByCode, ranksByCode, hasMissingData } = useMemo(() => {
    const computedDomain = computeIndicatorDomain(dataset.provinces, indicatorId, year);
    const scale = createChoroplethScale(
      computedDomain,
      indicator.colorScheme,
      indicator.decimals,
      5,
    );
    const ascending = indicator.higherIsBetter === false;
    const ranks = computeProvinceRanks(dataset.provinces, indicatorId, year, ascending);

    const colors: Record<string, string> = {};
    const values: Record<string, number | null> = {};
    let missing = false;

    for (const province of dataset.provinces) {
      const val = getProvinceValue(province, indicatorId, year);
      values[province.id] = val;
      colors[province.id] = scale.getColor(val, isDark);
      if (val === null) {
        missing = true;
      }
    }

    return {
      domain: computedDomain,
      bins: scale.bins,
      colorByCode: colors,
      valueByCode: values,
      ranksByCode: ranks,
      hasMissingData: missing,
    };
  }, [
    indicatorId,
    year,
    indicator.colorScheme,
    indicator.decimals,
    indicator.higherIsBetter,
    isDark,
  ]);

  const matchedProvinceIds = useMemo(
    () => getMatchedProvinceIds(dataset.provinces, indicatorId, year, searchQuery, valueRange),
    [indicatorId, year, searchQuery, valueRange],
  );

  const handleShareUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedUrl(true);
      window.setTimeout(() => {
        setCopiedUrl(false);
      }, 2000);
    } catch {
      // Abaikan jika clipboard diblokir browser
    }
  };

  const handleExportCsv = () => {
    const csv = buildIndicatorCsv(dataset.provinces, indicator, year);
    downloadCsvFile(`jejaknusa-${indicator.id}-${String(year)}.csv`, csv);
  };

  const handleExportPng = async () => {
    const svgEl = document.getElementById('jejaknusa-map-svg');
    if (!(svgEl instanceof SVGSVGElement)) return;
    setExportingPng(true);
    try {
      await exportMapToPng({
        svgElement: svgEl,
        filename: `jejaknusa-${indicator.id}-${String(year)}.png`,
        title: `JejakNusa — ${indicator.name} (${String(year)})`,
        subtitle: `Satuan: ${indicator.unit} · Cakupan: 38 Provinsi Indonesia`,
        isDark,
      });
    } finally {
      setExportingPng(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-teal-600 focus:px-3 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
      >
        Lewati ke konten utama
      </a>

      <div role="status" aria-live="polite" className="sr-only">
        Menampilkan {indicator.name} tahun {year} untuk {matchedProvinceIds.size} provinsi.
      </div>
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/80">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-600 text-white">
              <MapPin className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-lg font-bold tracking-tight">JejakNusa</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Peta Data Interaktif Indonesia · {formatNumber(dataset.provinces.length)} Provinsi (
                {year})
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                void handleShareUrl();
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              {copiedUrl ? (
                <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              ) : (
                <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{copiedUrl ? 'Tautan Tersalin' : 'Bagikan'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                void handleExportPng();
              }}
              disabled={!geojson || exportingPng}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <ImageDown className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{exportingPng ? 'Menyimpan...' : 'PNG'}</span>
            </button>

            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>CSV</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
              aria-pressed={isDark}
              title={isDark ? 'Mode Terang' : 'Mode Gelap'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              {isDark ? (
                <Sun className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
              ) : (
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>

            <span className="hidden rounded-full bg-teal-100 px-3 py-1 text-xs font-medium text-teal-800 md:inline-block dark:bg-teal-950 dark:text-teal-300">
              BPS · 38 Provinsi
            </span>
          </div>
        </div>
      </header>

      <main
        id="main-content"
        className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-4 px-4 py-6 sm:px-6"
      >
        <IndicatorSelector />
        <YearSlider />
        <FilterToolbar
          domain={domain}
          matchedCount={matchedProvinceIds.size}
          totalCount={dataset.provinces.length}
        />

        {loading && (
          <div
            role="status"
            aria-live="polite"
            className="flex h-[360px] flex-col items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="h-8 w-8 animate-spin rounded-full border-3 border-teal-600 border-t-transparent" />
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Memuat peta 38 provinsi Indonesia...
            </p>
          </div>
        )}

        {!loading && error && (
          <div
            role="alert"
            className="flex h-[360px] flex-col items-center justify-center gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 text-center dark:border-rose-900/50 dark:bg-rose-950/30"
          >
            <AlertCircle className="h-8 w-8 text-rose-600 dark:text-rose-400" aria-hidden="true" />
            <p className="text-sm font-medium text-rose-800 dark:text-rose-200">{error}</p>
            <button
              type="button"
              onClick={retry}
              className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-rose-700"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Coba Lagi
            </button>
          </div>
        )}

        {!loading && !error && geojson && (
          <>
            <div
              className={`grid grid-cols-1 items-start gap-4 ${
                selectedProvinceId ? 'lg:grid-cols-[minmax(0,1fr)_360px]' : ''
              }`}
            >
              <div className="flex flex-col gap-4">
                <IndonesiaMap
                  geojson={geojson}
                  colorByCode={colorByCode}
                  valueByCode={valueByCode}
                  ranksByCode={ranksByCode}
                  matchedProvinceIds={matchedProvinceIds}
                  indicatorId={indicatorId}
                  indicatorName={indicator.shortName}
                  unit={indicator.unit}
                  decimals={indicator.decimals}
                  year={year}
                />
                <ChoroplethLegend
                  title={indicator.shortName}
                  unit={indicator.unit}
                  bins={bins}
                  hasMissingData={hasMissingData}
                />
              </div>

              <AnimatePresence>
                {selectedProvinceId && <ProvinceDetailPanel ranksByCode={ranksByCode} />}
              </AnimatePresence>
            </div>

            <RankingBarChart colorByCode={colorByCode} matchedProvinceIds={matchedProvinceIds} />
            <ComparisonPanel />
            <AccessibleDataTable
              ranksByCode={ranksByCode}
              matchedProvinceIds={matchedProvinceIds}
            />
          </>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-4 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
        <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>
            Data Statistik:{' '}
            <a
              href={indicator.metadata.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="font-semibold underline hover:text-slate-700 dark:hover:text-slate-200"
            >
              {indicator.metadata.sourceName}
            </a>{' '}
            · {indicator.metadata.publication}
          </p>
          <p>
            Peta GeoJSON:{' '}
            <a
              href={GEO_SOURCE_METADATA.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="underline hover:text-slate-700 dark:hover:text-slate-200"
            >
              {GEO_SOURCE_METADATA.sourceName}
            </a>{' '}
            ({GEO_SOURCE_METADATA.license})
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
