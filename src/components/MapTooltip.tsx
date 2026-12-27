import { useEffect, useRef, type RefObject } from 'react';
import { PROVINCE_BY_ID, getProvinceValue } from '@/data';
import { formatNumber } from '@/lib/format';
import type { ProvinceRankInfo } from '@/lib/ranking';
import { useMapStore } from '@/store';
import type { IndicatorId } from '@/types';

export interface MapTooltipProps {
  containerRef: RefObject<HTMLDivElement | null>;
  indicatorId: IndicatorId;
  indicatorName: string;
  unit: string;
  decimals: number;
  year: number;
  ranksByCode: Record<string, ProvinceRankInfo>;
}

export function MapTooltip({
  containerRef,
  indicatorId,
  indicatorName,
  unit,
  decimals,
  year,
  ranksByCode,
}: MapTooltipProps) {
  const hoveredProvinceId = useMapStore((s) => s.hoveredProvinceId);
  const tooltipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handlePointerMove = (event: PointerEvent) => {
      const tooltip = tooltipRef.current;
      if (!tooltip) return;

      const rect = container.getBoundingClientRect();
      const tooltipWidth = tooltip.offsetWidth || 210;
      const tooltipHeight = tooltip.offsetHeight || 90;
      const offset = 14;

      let x = event.clientX - rect.left + offset;
      let y = event.clientY - rect.top + offset;

      if (x + tooltipWidth > rect.width - 8) {
        x = Math.max(8, event.clientX - rect.left - tooltipWidth - offset);
      }
      if (y + tooltipHeight > rect.height - 8) {
        y = Math.max(8, event.clientY - rect.top - tooltipHeight - offset);
      }

      tooltip.style.transform = `translate3d(${String(Math.round(x))}px, ${String(Math.round(y))}px, 0)`;
    };

    container.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => {
      container.removeEventListener('pointermove', handlePointerMove);
    };
  }, [containerRef]);

  if (!hoveredProvinceId) {
    return null;
  }

  const province = PROVINCE_BY_ID[hoveredProvinceId];
  if (!province) {
    return null;
  }

  const value = getProvinceValue(province, indicatorId, year);
  const rankInfo = ranksByCode[province.id];

  return (
    <div
      ref={tooltipRef}
      role="status"
      aria-live="polite"
      style={{ transform: 'translate3d(16px, 16px, 0)' }}
      className="pointer-events-none absolute top-0 left-0 z-20 w-56 rounded-xl border border-slate-200/90 bg-white/95 p-3 text-xs shadow-lg backdrop-blur-sm dark:border-slate-700 dark:bg-slate-900/95"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-bold text-slate-900 dark:text-slate-100">{province.name}</p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">{province.region}</p>
        </div>
        {rankInfo && (
          <span className="shrink-0 rounded-md bg-teal-100 px-1.5 py-0.5 text-[11px] font-semibold text-teal-800 tabular-nums dark:bg-teal-950 dark:text-teal-300">
            #{rankInfo.rank}/{rankInfo.total}
          </span>
        )}
      </div>

      <div className="mt-2 border-t border-slate-100 pt-2 dark:border-slate-800">
        <p className="text-[11px] text-slate-500 dark:text-slate-400">
          {indicatorName} ({year})
        </p>
        <p className="mt-0.5 text-sm font-bold text-slate-900 tabular-nums dark:text-white">
          {value !== null ? `${formatNumber(value, decimals)} ${unit}` : 'Data tidak tersedia'}
        </p>
      </div>
    </div>
  );
}
