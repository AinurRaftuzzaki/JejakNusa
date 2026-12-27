import { motion } from 'framer-motion';
import { Award, GitCompareArrows, TrendingDown, TrendingUp, X } from 'lucide-react';
import { dataset, getIndicatorById, getProvinceValue, PROVINCE_BY_ID } from '@/data';
import { formatNumber } from '@/lib/format';
import type { ProvinceRankInfo } from '@/lib/ranking';
import { useMapStore } from '@/store';

export interface ProvinceDetailPanelProps {
  ranksByCode: Record<string, ProvinceRankInfo>;
}

export function ProvinceDetailPanel({ ranksByCode }: ProvinceDetailPanelProps) {
  const selectedProvinceId = useMapStore((s) => s.selectedProvinceId);
  const setSelectedProvinceId = useMapStore((s) => s.setSelectedProvinceId);
  const indicatorId = useMapStore((s) => s.indicatorId);
  const setIndicatorId = useMapStore((s) => s.setIndicatorId);
  const year = useMapStore((s) => s.year);
  const comparisonIds = useMapStore((s) => s.comparisonIds);
  const toggleComparisonId = useMapStore((s) => s.toggleComparisonId);

  if (!selectedProvinceId) {
    return null;
  }

  const province = PROVINCE_BY_ID[selectedProvinceId];
  if (!province) {
    return null;
  }

  const indicator = getIndicatorById(indicatorId);
  const activeValue = getProvinceValue(province, indicatorId, year);
  const nationalValue = dataset.nationalTotals[indicatorId][String(year)] ?? null;
  const rankInfo = ranksByCode[province.id];

  const diffFromNational =
    activeValue !== null && nationalValue !== null ? activeValue - nationalValue : null;

  const series = dataset.years.map((y) => ({
    year: y,
    value: getProvinceValue(province, indicatorId, y),
  }));

  const validPoints = series.filter(
    (point): point is { year: number; value: number } => point.value !== null,
  );

  // Hitung koordinat SVG mini sparkline (280 x 72)
  const chartWidth = 280;
  const chartHeight = 72;
  const padX = 20;
  const padY = 12;

  const valuesOnly = validPoints.map((p) => p.value);
  const minVal = valuesOnly.length > 0 ? Math.min(...valuesOnly) : 0;
  const maxVal = valuesOnly.length > 0 ? Math.max(...valuesOnly) : 1;
  const range = maxVal === minVal ? 1 : maxVal - minVal;

  const svgPoints = series.map((point, index) => {
    const x =
      series.length <= 1
        ? chartWidth / 2
        : padX + (index / (series.length - 1)) * (chartWidth - padX * 2);
    const y =
      point.value === null
        ? null
        : chartHeight - padY - ((point.value - minVal) / range) * (chartHeight - padY * 2);
    return { ...point, x, y };
  });

  const polylineCoords = svgPoints
    .filter((p): p is { year: number; value: number; x: number; y: number } => p.y !== null)
    .map((p) => `${String(p.x)},${String(p.y)}`)
    .join(' ');

  return (
    <motion.aside
      key={province.id}
      initial={{ opacity: 0, x: 16 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 16 }}
      transition={{ duration: 0.2 }}
      aria-label={`Detail statistik Provinsi ${province.name}`}
      className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              BPS {province.id}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">{province.region}</span>
          </div>
          <h2 className="mt-1 text-lg font-bold text-slate-900 dark:text-white">{province.name}</h2>
        </div>

        <button
          type="button"
          onClick={() => {
            setSelectedProvinceId(null);
          }}
          aria-label="Tutup panel detail provinsi"
          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <button
        type="button"
        onClick={() => {
          toggleComparisonId(province.id);
        }}
        disabled={!comparisonIds.includes(province.id) && comparisonIds.length >= 3}
        className={`inline-flex w-full items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
          comparisonIds.includes(province.id)
            ? 'border-teal-600 bg-teal-600 text-white hover:bg-teal-700 dark:border-teal-500 dark:bg-teal-500'
            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
        }`}
      >
        <GitCompareArrows className="h-3.5 w-3.5" aria-hidden="true" />
        {comparisonIds.includes(province.id)
          ? 'Hapus dari Perbandingan'
          : comparisonIds.length >= 3
            ? 'Maksimal 3 Provinsi Terpilih'
            : 'Bandingkan Provinsi Ini'}
      </button>

        <button
          type="button"
          onClick={() => {
            toggleComparisonId(province.id);
          }}
          disabled={!comparisonIds.includes(province.id) && comparisonIds.length >= 3}
          className={`inline-flex w-full items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
            comparisonIds.includes(province.id)
              ? 'border-teal-600 bg-teal-600 text-white hover:bg-teal-700 dark:border-teal-500 dark:bg-teal-500'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
          }`}
        >
          <GitCompareArrows className="h-3.5 w-3.5" aria-hidden="true" />
          {comparisonIds.includes(province.id)
            ? 'Hapus dari Perbandingan'
            : comparisonIds.length >= 3
              ? 'Maksimal 3 Provinsi Terpilih'
              : 'Bandingkan Provinsi Ini'}
        </button>

        {/* Nilai Utama & Peringkat */}
      <div className="rounded-xl bg-slate-50 p-3.5 dark:bg-slate-800/60">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          {indicator.name} ({year})
        </p>
        <div className="mt-1 flex items-baseline justify-between gap-2">
          <p className="text-2xl font-bold text-slate-900 tabular-nums dark:text-white">
            {activeValue !== null
              ? `${formatNumber(activeValue, indicator.decimals)} ${indicator.unit}`
              : 'Tidak tersedia'}
          </p>
          {rankInfo && (
            <span className="inline-flex items-center gap-1 rounded-full bg-teal-100 px-2.5 py-0.5 text-xs font-semibold text-teal-800 tabular-nums dark:bg-teal-950 dark:text-teal-300">
              <Award className="h-3.5 w-3.5" aria-hidden="true" />#{rankInfo.rank} /{' '}
              {rankInfo.total}
            </span>
          )}
        </div>

        {diffFromNational !== null && indicator.id !== 'population' && (
          <p className="mt-1.5 flex items-center gap-1 text-xs text-slate-600 tabular-nums dark:text-slate-300">
            {diffFromNational >= 0 ? (
              <TrendingUp className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
            ) : (
              <TrendingDown className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
            )}
            <span>
              {diffFromNational >= 0 ? '+' : ''}
              {formatNumber(diffFromNational, indicator.decimals)} {indicator.unit} terhadap
              rata-rata nasional
            </span>
          </p>
        )}
      </div>

      {/* Tren Multi-Tahun */}
      <div>
        <h3 className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
          Tren {dataset.years[0]}–{dataset.years[dataset.years.length - 1]}
        </h3>

        <div className="mt-2 rounded-lg border border-slate-100 bg-slate-50/70 p-2 dark:border-slate-800 dark:bg-slate-950/40">
          <svg
            viewBox={`0 0 ${String(chartWidth)} ${String(chartHeight)}`}
            className="h-18 w-full overflow-visible"
            role="img"
            aria-label={`Grafik tren ${indicator.shortName} Provinsi ${province.name}`}
          >
            {validPoints.length >= 2 && (
              <polyline
                fill="none"
                stroke="currentColor"
                strokeWidth={2.25}
                strokeLinecap="round"
                strokeLinejoin="round"
                points={polylineCoords}
                className="text-teal-600 dark:text-teal-400"
              />
            )}
            {svgPoints.map((pt) =>
              pt.y !== null ? (
                <g key={pt.year}>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={pt.year === year ? 4.5 : 3}
                    className={
                      pt.year === year
                        ? 'fill-teal-600 stroke-white stroke-2 dark:fill-teal-400 dark:stroke-slate-900'
                        : 'fill-slate-400 dark:fill-slate-500'
                    }
                  />
                </g>
              ) : null,
            )}
          </svg>

          <div className="mt-1 grid grid-cols-3 gap-1 text-center text-[11px] tabular-nums">
            {series.map((pt) => (
              <div
                key={pt.year}
                className={`rounded px-1 py-0.5 ${
                  pt.year === year
                    ? 'bg-teal-100/80 font-semibold text-teal-900 dark:bg-teal-950 dark:text-teal-200'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <span className="block text-[10px] opacity-75">{pt.year}</span>
                <span>{pt.value !== null ? formatNumber(pt.value, indicator.decimals) : '—'}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Ringkasan Semua Indikator Provinsi */}
      <div>
        <h3 className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
          Semua Indikator ({year})
        </h3>
        <ul className="mt-2 flex flex-col gap-1.5">
          {dataset.indicators.map((ind) => {
            const val = getProvinceValue(province, ind.id, year);
            const isActive = ind.id === indicatorId;
            return (
              <li key={ind.id}>
                <button
                  type="button"
                  onClick={() => {
                    setIndicatorId(ind.id);
                  }}
                  className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-xs transition ${
                    isActive
                      ? 'border-teal-500 bg-teal-50/70 font-semibold text-teal-950 dark:border-teal-500 dark:bg-teal-950/50 dark:text-teal-100'
                      : 'border-slate-200/80 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/70'
                  }`}
                >
                  <span>{ind.shortName}</span>
                  <span className="tabular-nums">
                    {val !== null ? `${formatNumber(val, ind.decimals)} ${ind.unit}` : '—'}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </motion.aside>
  );
}
