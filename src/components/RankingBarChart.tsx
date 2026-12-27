import { useMemo, useState } from 'react';
import { scaleLinear } from 'd3-scale';
import { ArrowDownUp, BarChart3 } from 'lucide-react';
import { dataset, getIndicatorById } from '@/data';
import { formatNumber } from '@/lib/format';
import { getRankedProvinces } from '@/lib/ranking';
import { useMapStore } from '@/store';

export interface RankingBarChartProps {
  colorByCode: Record<string, string>;
  matchedProvinceIds: Set<string>;
}

export function RankingBarChart({ colorByCode, matchedProvinceIds }: RankingBarChartProps) {
  const indicatorId = useMapStore((s) => s.indicatorId);
  const year = useMapStore((s) => s.year);
  const hoveredProvinceId = useMapStore((s) => s.hoveredProvinceId);
  const selectedProvinceId = useMapStore((s) => s.selectedProvinceId);
  const setHoveredProvinceId = useMapStore((s) => s.setHoveredProvinceId);
  const setSelectedProvinceId = useMapStore((s) => s.setSelectedProvinceId);

  const [reverseOrder, setReverseOrder] = useState(false);
  const [showAll, setShowAll] = useState(false);

  const indicator = getIndicatorById(indicatorId);
  const ascending = indicator.higherIsBetter === false;

  const { items, barScale } = useMemo(() => {
    const ranked = getRankedProvinces(
      dataset.provinces,
      indicatorId,
      year,
      ascending,
      reverseOrder,
    );

    let maxVal = 0;
    for (const item of ranked) {
      if (item.value !== null && item.value > maxVal) {
        maxVal = item.value;
      }
    }

    const scale = scaleLinear()
      .domain([0, maxVal > 0 ? maxVal : 1])
      .range([0, 100])
      .clamp(true);

    return { items: ranked, barScale: scale };
  }, [indicatorId, year, ascending, reverseOrder]);

  const filteredItems = useMemo(
    () => items.filter((item) => matchedProvinceIds.has(item.province.id)),
    [items, matchedProvinceIds],
  );

  const visibleItems = showAll ? filteredItems : filteredItems.slice(0, 10);

  return (
    <section
      aria-label={`Peringkat provinsi untuk ${indicator.shortName} tahun ${String(year)}`}
      className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-teal-600 dark:text-teal-400" aria-hidden="true" />
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Peringkat Provinsi — {indicator.shortName} ({year})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Arahkan kursor atau klik baris untuk menyorot di peta
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setReverseOrder((prev) => !prev);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <ArrowDownUp className="h-3.5 w-3.5" aria-hidden="true" />
            {reverseOrder ? 'Urutan: Terbawah' : 'Urutan: Terbaik (#1)'}
          </button>

          <button
            type="button"
            onClick={() => {
              setShowAll((prev) => !prev);
            }}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {showAll ? 'Tampilkan 10' : `Semua (${String(filteredItems.length)})`}
          </button>
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <p className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
          Tidak ada provinsi yang cocok dengan pencarian atau rentang nilai saat ini.
        </p>
      ) : (
        <ul className="grid grid-cols-1 gap-1.5 md:grid-cols-2">
          {visibleItems.map(({ province, value, rank }) => {
            const isHovered = hoveredProvinceId === province.id;
            const isSelected = selectedProvinceId === province.id;
            const widthPct = value !== null ? barScale(value) : 0;
            const barColor = colorByCode[province.id] ?? '#94a3b8';

            return (
              <li key={province.id}>
                <button
                  type="button"
                  onMouseEnter={() => {
                    setHoveredProvinceId(province.id);
                  }}
                  onMouseLeave={() => {
                    setHoveredProvinceId(null);
                  }}
                  onFocus={() => {
                    setHoveredProvinceId(province.id);
                  }}
                  onBlur={() => {
                    setHoveredProvinceId(null);
                  }}
                  onClick={() => {
                    setSelectedProvinceId(isSelected ? null : province.id);
                  }}
                  aria-pressed={isSelected}
                  aria-label={`${rank !== null ? `Peringkat ${String(rank)} ` : ''}${province.name}: ${
                    value !== null
                      ? `${formatNumber(value, indicator.decimals)} ${indicator.unit}`
                      : 'Data tidak tersedia'
                  }`}
                  className={`flex w-full items-center gap-3 rounded-lg border px-3 py-2 text-left text-xs transition ${
                    isSelected
                      ? 'border-teal-600 bg-teal-50/90 dark:border-teal-500 dark:bg-teal-950/60'
                      : isHovered
                        ? 'border-slate-300 bg-slate-100/90 dark:border-slate-600 dark:bg-slate-800'
                        : 'border-transparent bg-slate-50/60 hover:bg-slate-100/70 dark:bg-slate-800/40 dark:hover:bg-slate-800/80'
                  }`}
                >
                  <span className="w-7 shrink-0 font-mono text-[11px] font-semibold text-slate-500 tabular-nums dark:text-slate-400">
                    {rank !== null ? `#${String(rank)}` : '—'}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate font-medium text-slate-800 dark:text-slate-100">
                        {province.name}
                      </span>
                      <span className="shrink-0 font-semibold text-slate-900 tabular-nums dark:text-white">
                        {value !== null ? formatNumber(value, indicator.decimals) : '—'}
                      </span>
                    </div>

                    <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-700/70">
                      <div
                        className="h-full rounded-full transition-[width,background-color] duration-300"
                        style={{
                          width: `${String(Math.max(value !== null ? 4 : 0, widthPct))}%`,
                          backgroundColor: barColor,
                        }}
                      />
                    </div>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
