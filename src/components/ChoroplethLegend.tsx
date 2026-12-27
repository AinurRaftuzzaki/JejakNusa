import type { LegendBin } from '@/lib/choropleth';

export interface ChoroplethLegendProps {
  title: string;
  unit: string;
  bins: LegendBin[];
  hasMissingData?: boolean;
}

export function ChoroplethLegend({
  title,
  unit,
  bins,
  hasMissingData = false,
}: ChoroplethLegendProps) {
  if (bins.length === 0) {
    return null;
  }

  return (
    <div
      aria-label={`Legenda ${title}`}
      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex items-center gap-2">
        <span className="font-semibold text-slate-800 dark:text-slate-100">{title}</span>
        <span className="text-slate-500 dark:text-slate-400">({unit})</span>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <ul className="flex flex-wrap items-center gap-2.5">
          {bins.map((bin) => (
            <li key={bin.label} className="flex items-center gap-1.5">
              <span
                className="h-3.5 w-5 rounded-xs border border-slate-300/60 dark:border-slate-700"
                style={{ backgroundColor: bin.color }}
                aria-hidden="true"
              />
              <span className="text-slate-700 tabular-nums dark:text-slate-300">{bin.label}</span>
            </li>
          ))}
        </ul>

        {hasMissingData && (
          <div className="flex items-center gap-1.5 border-l border-slate-200 pl-3 dark:border-slate-700">
            <span
              className="h-3.5 w-5 rounded-xs border border-slate-300 bg-slate-200 dark:border-slate-600 dark:bg-slate-700"
              aria-hidden="true"
            />
            <span className="text-slate-500 dark:text-slate-400">Data tidak tersedia</span>
          </div>
        )}
      </div>
    </div>
  );
}
