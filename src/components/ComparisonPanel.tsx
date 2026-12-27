import { useMemo } from 'react';
import { scaleLinear } from 'd3-scale';
import { GitCompareArrows, Plus, Trash2, X } from 'lucide-react';
import { dataset, getIndicatorById, getProvinceValue, PROVINCE_BY_ID } from '@/data';
import { formatNumber } from '@/lib/format';
import { useMapStore } from '@/store';

// Palet Okabe-Ito ramah buta warna
const SERIES_COLORS = ['#0284c7', '#ea580c', '#059669'] as const;

export function ComparisonPanel() {
  const indicatorId = useMapStore((s) => s.indicatorId);
  const year = useMapStore((s) => s.year);
  const comparisonIds = useMapStore((s) => s.comparisonIds);
  const toggleComparisonId = useMapStore((s) => s.toggleComparisonId);
  const clearComparison = useMapStore((s) => s.clearComparison);

  const indicator = getIndicatorById(indicatorId);
  const years = dataset.years;

  const selectedProvinces = useMemo(
    () =>
      comparisonIds
        .map((id) => PROVINCE_BY_ID[id])
        .filter((p): p is NonNullable<typeof p> => Boolean(p)),
    [comparisonIds],
  );

  const availableProvinces = useMemo(
    () =>
      [...dataset.provinces]
        .filter((p) => !comparisonIds.includes(p.id))
        .sort((a, b) => a.name.localeCompare(b.name, 'id-ID')),
    [comparisonIds],
  );

  const chartData = useMemo(() => {
    const allValues: number[] = [];

    const series = selectedProvinces.map((province, idx) => {
      const points = years.map((y) => {
        const val = getProvinceValue(province, indicatorId, y);
        if (val !== null) allValues.push(val);
        return { year: y, value: val };
      });
      return {
        province,
        color: SERIES_COLORS[idx % SERIES_COLORS.length] ?? '#0284c7',
        points,
      };
    });

    const nationalPoints = years.map((y) => {
      const val = dataset.nationalTotals[indicatorId][String(y)] ?? null;
      if (val !== null && indicator.id !== 'population') {
        allValues.push(val);
      }
      return { year: y, value: val };
    });

    const minVal = allValues.length > 0 ? Math.min(...allValues) : 0;
    const maxVal = allValues.length > 0 ? Math.max(...allValues) : 1;
    const pad = maxVal === minVal ? 1 : (maxVal - minVal) * 0.12;

    const width = 560;
    const height = 200;
    const margin = { top: 16, right: 24, bottom: 28, left: 54 };

    const xScale = scaleLinear()
      .domain([0, Math.max(1, years.length - 1)])
      .range([margin.left, width - margin.right]);

    const yScale = scaleLinear()
      .domain([Math.max(0, minVal - pad), maxVal + pad])
      .range([height - margin.bottom, margin.top])
      .nice();

    return {
      width,
      height,
      margin,
      xScale,
      yScale,
      ticks: yScale.ticks(4),
      series,
      nationalPoints,
    };
  }, [selectedProvinces, years, indicatorId, indicator.id]);

  return (
    <section
      aria-label="Mode perbandingan provinsi"
      className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <GitCompareArrows
            className="h-4 w-4 text-teal-600 dark:text-teal-400"
            aria-hidden="true"
          />
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Perbandingan Provinsi — {indicator.shortName}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Pilih 2–3 provinsi untuk membandingkan tren antar tahun ({years[0]}–
              {years[years.length - 1]})
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {comparisonIds.length < 3 && (
            <div className="relative flex items-center">
              <Plus
                className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-slate-400"
                aria-hidden="true"
              />
              <select
                aria-label="Tambah provinsi untuk dibandingkan"
                value=""
                onChange={(event) => {
                  const id = event.target.value;
                  if (id) toggleComparisonId(id);
                }}
                className="rounded-lg border border-slate-200 bg-slate-50 py-1.5 pr-3 pl-8 text-xs font-medium text-slate-700 transition hover:border-slate-300 focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <option value="" disabled>
                  Tambah provinsi ({comparisonIds.length}/3)...
                </option>
                {availableProvinces.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {comparisonIds.length > 0 && (
            <button
              type="button"
              onClick={clearComparison}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Bersihkan
            </button>
          )}
        </div>
      </div>

      {/* Chips Provinsi Terpilih */}
      {selectedProvinces.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {chartData.series.map(({ province, color }) => (
            <span
              key={province.id}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: color }}
                aria-hidden="true"
              />
              <span>{province.name}</span>
              <button
                type="button"
                onClick={() => {
                  toggleComparisonId(province.id);
                }}
                aria-label={`Hapus ${province.name} dari perbandingan`}
                className="ml-0.5 rounded-full p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-white"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            </span>
          ))}

          {indicator.id !== 'population' && (
            <span className="inline-flex items-center gap-1.5 px-2 text-xs text-slate-500 dark:text-slate-400">
              <span
                className="inline-block w-4 border-t-2 border-dashed border-slate-400"
                aria-hidden="true"
              />
              Nasional
            </span>
          )}
        </div>
      )}

      {/* Grafik Garis atau Empty State */}
      {selectedProvinces.length < 2 ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-4 py-6 text-center dark:border-slate-700 dark:bg-slate-950/30">
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {selectedProvinces.length === 0
              ? 'Belum ada provinsi yang dipilih. Pilih minimal 2 provinsi (maksimal 3) melalui dropdown di atas atau tombol "Bandingkan" pada panel detail.'
              : 'Pilih 1 provinsi lagi untuk mulai membandingkan grafik garis.'}
          </p>
          {selectedProvinces.length === 0 && (
            <button
              type="button"
              onClick={() => {
                toggleComparisonId('31'); // DKI Jakarta
                toggleComparisonId('32'); // Jawa Barat
                toggleComparisonId('91'); // Papua
              }}
              className="mt-1 rounded-lg bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-800 transition hover:bg-teal-100 dark:bg-teal-950 dark:text-teal-300 dark:hover:bg-teal-900"
            >
              Coba Contoh: DKI Jakarta vs Jawa Barat vs Papua
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="overflow-x-auto">
            <svg
              viewBox={`0 0 ${String(chartData.width)} ${String(chartData.height)}`}
              role="img"
              aria-label={`Grafik garis perbandingan ${indicator.shortName}`}
              className="h-auto w-full min-w-[420px]"
            >
              {/* Grid Y */}
              {chartData.ticks.map((tick) => {
                const yPos = chartData.yScale(tick);
                return (
                  <g key={tick}>
                    <line
                      x1={chartData.margin.left}
                      x2={chartData.width - chartData.margin.right}
                      y1={yPos}
                      y2={yPos}
                      className="stroke-slate-200 dark:stroke-slate-800"
                      strokeDasharray="3 3"
                    />
                    <text
                      x={chartData.margin.left - 8}
                      y={yPos + 4}
                      textAnchor="end"
                      className="fill-slate-500 text-[10px] tabular-nums dark:fill-slate-400"
                    >
                      {formatNumber(tick, indicator.decimals)}
                    </text>
                  </g>
                );
              })}

              {/* Label Tahun X */}
              {years.map((y, idx) => {
                const xPos = chartData.xScale(idx);
                return (
                  <text
                    key={y}
                    x={xPos}
                    y={chartData.height - 6}
                    textAnchor="middle"
                    className={`text-[11px] tabular-nums ${
                      y === year
                        ? 'fill-teal-700 font-bold dark:fill-teal-300'
                        : 'fill-slate-500 dark:fill-slate-400'
                    }`}
                  >
                    {y}
                  </text>
                );
              })}

              {/* Garis Nasional (kecuali populasi karena skala total berbeda) */}
              {indicator.id !== 'population' && (
                <polyline
                  fill="none"
                  stroke="#94a3b8"
                  strokeWidth={1.75}
                  strokeDasharray="5 4"
                  points={chartData.nationalPoints
                    .map((pt, idx) =>
                      pt.value !== null
                        ? `${String(chartData.xScale(idx))},${String(chartData.yScale(pt.value))}`
                        : null,
                    )
                    .filter((s): s is string => s !== null)
                    .join(' ')}
                />
              )}

              {/* Garis Seri Provinsi */}
              {chartData.series.map(({ province, color, points }) => {
                const validCoords = points
                  .map((pt, idx) =>
                    pt.value !== null
                      ? {
                          year: pt.year,
                          value: pt.value,
                          x: chartData.xScale(idx),
                          y: chartData.yScale(pt.value),
                        }
                      : null,
                  )
                  .filter(
                    (pt): pt is { year: number; value: number; x: number; y: number } =>
                      pt !== null,
                  );

                return (
                  <g key={province.id}>
                    {validCoords.length >= 2 && (
                      <polyline
                        fill="none"
                        stroke={color}
                        strokeWidth={2.5}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        points={validCoords
                          .map((pt) => `${String(pt.x)},${String(pt.y)}`)
                          .join(' ')}
                      />
                    )}
                    {validCoords.map((pt) => (
                      <circle
                        key={pt.year}
                        cx={pt.x}
                        cy={pt.y}
                        r={pt.year === year ? 5 : 3.5}
                        fill={color}
                        className="stroke-white stroke-[1.5] dark:stroke-slate-900"
                      >
                        <title>
                          {province.name} ({pt.year}): {formatNumber(pt.value, indicator.decimals)}{' '}
                          {indicator.unit}
                        </title>
                      </circle>
                    ))}
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Tabel Ringkas Perbandingan */}
          <div className="overflow-x-auto rounded-lg border border-slate-100 dark:border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 dark:bg-slate-800/70 dark:text-slate-300">
                <tr>
                  <th className="px-2.5 py-2 font-semibold">Provinsi</th>
                  {years.map((y) => (
                    <th key={y} className="px-2 py-2 text-right font-semibold tabular-nums">
                      {y}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {chartData.series.map(({ province, color, points }) => (
                  <tr key={province.id}>
                    <td className="px-2.5 py-2 font-medium text-slate-800 dark:text-slate-100">
                      <span className="inline-flex items-center gap-1.5">
                        <span
                          className="h-2 w-2 shrink-0 rounded-full"
                          style={{ backgroundColor: color }}
                          aria-hidden="true"
                        />
                        <span className="max-w-[110px] truncate">{province.name}</span>
                      </span>
                    </td>
                    {points.map((pt) => (
                      <td
                        key={pt.year}
                        className="px-2 py-2 text-right text-slate-700 tabular-nums dark:text-slate-300"
                      >
                        {pt.value !== null ? formatNumber(pt.value, indicator.decimals) : '—'}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
