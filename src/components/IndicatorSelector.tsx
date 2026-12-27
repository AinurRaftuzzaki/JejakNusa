import { Activity, TrendingDown, Users, Wallet } from 'lucide-react';
import { dataset } from '@/data';
import { useMapStore } from '@/store';
import type { IndicatorId } from '@/types';

const INDICATOR_ICONS: Record<IndicatorId, typeof Activity> = {
  ipm: Activity,
  poverty: Wallet,
  unemployment: TrendingDown,
  population: Users,
};

export function IndicatorSelector() {
  const indicatorId = useMapStore((s) => s.indicatorId);
  const setIndicatorId = useMapStore((s) => s.setIndicatorId);
  const activeIndicator = dataset.indicators.find((item) => item.id === indicatorId);

  return (
    <section aria-label="Pemilih indikator statistik" className="flex flex-col gap-3">
      <div
        role="tablist"
        aria-label="Indikator statistik provinsi"
        className="grid grid-cols-2 gap-2 sm:grid-cols-4"
      >
        {dataset.indicators.map((indicator) => {
          const Icon = INDICATOR_ICONS[indicator.id];
          const isSelected = indicator.id === indicatorId;
          return (
            <button
              key={indicator.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => {
                setIndicatorId(indicator.id);
              }}
              className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left transition ${
                isSelected
                  ? 'border-teal-600 bg-teal-50/80 text-teal-950 shadow-xs dark:border-teal-500 dark:bg-teal-950/60 dark:text-teal-100'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-slate-800/70'
              }`}
            >
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                  isSelected
                    ? 'bg-teal-600 text-white dark:bg-teal-500'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold">{indicator.shortName}</span>
                <span className="block truncate text-[11px] text-slate-500 dark:text-slate-400">
                  Satuan: {indicator.unit}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {activeIndicator && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200/80 bg-white px-3.5 py-2 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
          <p className="max-w-3xl">
            <strong className="font-semibold text-slate-900 dark:text-slate-100">
              {activeIndicator.name}:
            </strong>{' '}
            {activeIndicator.description}
          </p>
          <span
            className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
              activeIndicator.metadata.isSample
                ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
            }`}
          >
            {activeIndicator.metadata.isSample ? 'Data Contoh' : 'Data Resmi BPS'}
          </span>
        </div>
      )}
    </section>
  );
}
