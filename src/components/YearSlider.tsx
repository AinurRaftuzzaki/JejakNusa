import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, Pause, Play } from 'lucide-react';
import { dataset, getIndicatorById } from '@/data';
import { formatNumber } from '@/lib/format';
import { useMapStore } from '@/store';

const PLAY_INTERVAL_MS = 1400;

export function YearSlider() {
  const year = useMapStore((s) => s.year);
  const setYear = useMapStore((s) => s.setYear);
  const indicatorId = useMapStore((s) => s.indicatorId);
  const [isPlaying, setIsPlaying] = useState(false);

  const years = dataset.years;
  const currentIndex = Math.max(0, years.indexOf(year));
  const indicator = getIndicatorById(indicatorId);
  const nationalValue = dataset.nationalTotals[indicatorId][String(year)] ?? null;

  useEffect(() => {
    if (!isPlaying || years.length <= 1) {
      return;
    }

    const timer = window.setInterval(() => {
      const idx = years.indexOf(useMapStore.getState().year);
      const nextIdx = (idx + 1) % years.length;
      const nextYear = years[nextIdx];
      if (nextYear !== undefined) {
        setYear(nextYear);
      }
    }, PLAY_INTERVAL_MS);

    return () => {
      window.clearInterval(timer);
    };
  }, [isPlaying, years, setYear]);

  const handleSelectYear = (targetYear: number) => {
    setIsPlaying(false);
    setYear(targetYear);
  };

  return (
    <section
      aria-label="Pemilih tahun dan animasi tren"
      className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-xs sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => {
            setIsPlaying((prev) => !prev);
          }}
          aria-label={isPlaying ? 'Jeda animasi tahun' : 'Putar animasi tahun'}
          aria-pressed={isPlaying}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal-600 text-white transition hover:bg-teal-700 focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2 focus-visible:outline-none dark:bg-teal-500 dark:hover:bg-teal-600"
        >
          {isPlaying ? (
            <Pause className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Play className="h-4 w-4 translate-x-0.5" aria-hidden="true" />
          )}
        </button>

        <div>
          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Tahun Data</span>
          </div>
          <div className="flex items-baseline gap-2">
            <AnimatePresence mode="wait">
              <motion.span
                key={year}
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                transition={{ duration: 0.18 }}
                className="text-lg font-bold text-slate-900 tabular-nums dark:text-white"
              >
                {year}
              </motion.span>
            </AnimatePresence>
            {nationalValue !== null && (
              <span className="text-xs text-slate-600 tabular-nums dark:text-slate-300">
                · Nasional:{' '}
                <strong className="font-semibold text-slate-900 dark:text-slate-100">
                  {formatNumber(nationalValue, indicator.decimals)} {indicator.unit}
                </strong>
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-1.5 sm:max-w-md">
        <input
          type="range"
          min={0}
          max={Math.max(0, years.length - 1)}
          step={1}
          value={currentIndex}
          aria-label="Slider pilih tahun"
          aria-valuetext={`Tahun ${String(year)}`}
          onChange={(event) => {
            const idx = Number(event.target.value);
            const target = years[idx];
            if (target !== undefined) {
              handleSelectYear(target);
            }
          }}
          className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-teal-600 dark:bg-slate-700 dark:accent-teal-500"
        />
        <div className="flex justify-between text-xs">
          {years.map((itemYear) => {
            const active = itemYear === year;
            return (
              <button
                key={itemYear}
                type="button"
                onClick={() => {
                  handleSelectYear(itemYear);
                }}
                className={`rounded px-1.5 py-0.5 tabular-nums transition ${
                  active
                    ? 'font-bold text-teal-700 dark:text-teal-300'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {itemYear}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
