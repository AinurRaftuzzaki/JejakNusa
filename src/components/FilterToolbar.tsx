import { RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { getIndicatorById } from '@/data';
import { formatNumber } from '@/lib/format';
import { useMapStore } from '@/store';

export interface FilterToolbarProps {
  domain: [number, number] | null;
  matchedCount: number;
  totalCount: number;
}

export function FilterToolbar({ domain, matchedCount, totalCount }: FilterToolbarProps) {
  const indicatorId = useMapStore((s) => s.indicatorId);
  const searchQuery = useMapStore((s) => s.searchQuery);
  const valueRange = useMapStore((s) => s.valueRange);
  const setSearchQuery = useMapStore((s) => s.setSearchQuery);
  const setValueRange = useMapStore((s) => s.setValueRange);
  const resetFilters = useMapStore((s) => s.resetFilters);

  const indicator = getIndicatorById(indicatorId);
  const domainMin = domain ? domain[0] : 0;
  const domainMax = domain ? domain[1] : 100;
  const step = indicator.decimals === 0 ? 1 : indicator.decimals === 1 ? 0.1 : 0.01;

  const activeMin = valueRange ? valueRange[0] : domainMin;
  const activeMax = valueRange ? valueRange[1] : domainMax;
  const hasActiveFilter = searchQuery.trim().length > 0 || valueRange !== null;

  const handleMinChange = (raw: string) => {
    const parsed = Number(raw);
    if (!Number.isFinite(parsed)) return;
    const clampedMin = Math.min(parsed, activeMax);
    setValueRange([clampedMin, activeMax]);
  };

  const handleMaxChange = (raw: string) => {
    const parsed = Number(raw);
    if (!Number.isFinite(parsed)) return;
    const clampedMax = Math.max(parsed, activeMin);
    setValueRange([activeMin, clampedMax]);
  };

  return (
    <section
      aria-label="Pencarian provinsi dan filter rentang nilai"
      className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-xs lg:flex-row lg:items-center lg:justify-between dark:border-slate-800 dark:bg-slate-900"
    >
      {/* Pencarian */}
      <div className="relative flex-1 lg:max-w-xs">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <input
          type="search"
          value={searchQuery}
          onChange={(event) => {
            setSearchQuery(event.target.value);
          }}
          placeholder="Cari provinsi atau wilayah (mis. Jawa)..."
          aria-label="Cari provinsi atau wilayah"
          className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pr-8 pl-9 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-slate-900"
        />
        {searchQuery.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
            }}
            aria-label="Hapus pencarian"
            className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Filter Rentang Nilai */}
      <div className="flex flex-wrap items-center gap-2.5 text-xs">
        <span className="inline-flex items-center gap-1 font-medium text-slate-600 dark:text-slate-300">
          <SlidersHorizontal className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
          Rentang ({indicator.unit}):
        </span>

        <label className="flex items-center gap-1.5">
          <span className="text-slate-500 dark:text-slate-400">Min</span>
          <input
            type="number"
            step={step}
            min={domainMin}
            max={activeMax}
            value={Number(activeMin.toFixed(indicator.decimals))}
            onChange={(event) => {
              handleMinChange(event.target.value);
            }}
            aria-label="Nilai minimum"
            className="w-22 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs text-slate-900 tabular-nums focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
        </label>

        <span className="text-slate-400">–</span>

        <label className="flex items-center gap-1.5">
          <span className="text-slate-500 dark:text-slate-400">Maks</span>
          <input
            type="number"
            step={step}
            min={activeMin}
            max={domainMax}
            value={Number(activeMax.toFixed(indicator.decimals))}
            onChange={(event) => {
              handleMaxChange(event.target.value);
            }}
            aria-label="Nilai maksimum"
            className="w-22 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs text-slate-900 tabular-nums focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
        </label>

        <span className="rounded-md bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-600 tabular-nums dark:bg-slate-800 dark:text-slate-300">
          {formatNumber(matchedCount, 0)} / {formatNumber(totalCount, 0)} provinsi
        </span>

        {hasActiveFilter && (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            Reset
          </button>
        )}
      </div>
    </section>
  );
}
