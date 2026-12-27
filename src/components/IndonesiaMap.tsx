import {
  memo,
  useCallback,
  useMemo,
  useRef,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from 'react';
import type { IndonesiaGeoJson } from '@/data/geo-metadata';
import { formatNumber } from '@/lib/format';
import { createIndonesiaProjection, getFeaturePath } from '@/lib/geo';
import type { ProvinceRankInfo } from '@/lib/ranking';
import { useMapStore } from '@/store';
import type { IndicatorId } from '@/types';
import { MapHighlightLayer } from './MapHighlightLayer';
import { MapTooltip } from './MapTooltip';

export interface IndonesiaMapProps {
  geojson: IndonesiaGeoJson;
  colorByCode: Record<string, string>;
  valueByCode: Record<string, number | null>;
  ranksByCode: Record<string, ProvinceRankInfo>;
  indicatorId: IndicatorId;
  indicatorName: string;
  unit: string;
  decimals: number;
  year: number;
  width?: number;
  height?: number;
}

const DEFAULT_WIDTH = 960;
const DEFAULT_HEIGHT = 400;

function extractProvinceCode(target: EventTarget | null): string | null {
  if (!(target instanceof Element)) return null;
  const code = target.getAttribute('data-province-code');
  return code && code.length > 0 ? code : null;
}

function IndonesiaMapComponent({
  geojson,
  colorByCode,
  valueByCode,
  ranksByCode,
  indicatorId,
  indicatorName,
  unit,
  decimals,
  year,
  width = DEFAULT_WIDTH,
  height = DEFAULT_HEIGHT,
}: IndonesiaMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const setHoveredProvinceId = useMapStore((s) => s.setHoveredProvinceId);
  const setSelectedProvinceId = useMapStore((s) => s.setSelectedProvinceId);

  const { projectedPaths, pathByCode } = useMemo(() => {
    const { pathGenerator } = createIndonesiaProjection(geojson, width, height, 18);
    const paths: { code: string; name: string; d: string }[] = [];
    const lookup: Record<string, string> = {};

    for (const feature of geojson.features) {
      const d = getFeaturePath(pathGenerator, feature);
      paths.push({
        code: feature.properties.code,
        name: feature.properties.name,
        d,
      });
      lookup[feature.properties.code] = d;
    }

    return { projectedPaths: paths, pathByCode: lookup };
  }, [geojson, width, height]);

  const handlePointerOver = useCallback(
    (event: PointerEvent<SVGGElement>) => {
      const code = extractProvinceCode(event.target);
      if (code) {
        setHoveredProvinceId(code);
      }
    },
    [setHoveredProvinceId],
  );

  const handlePointerLeave = useCallback(() => {
    setHoveredProvinceId(null);
  }, [setHoveredProvinceId]);

  const handleFocus = useCallback(
    (event: FocusEvent<SVGGElement>) => {
      const code = extractProvinceCode(event.target);
      if (code) {
        setHoveredProvinceId(code);
      }
    },
    [setHoveredProvinceId],
  );

  const handleBlur = useCallback(() => {
    setHoveredProvinceId(null);
  }, [setHoveredProvinceId]);

  const handleClick = useCallback(
    (event: MouseEvent<SVGGElement>) => {
      const code = extractProvinceCode(event.target);
      if (code) {
        const current = useMapStore.getState().selectedProvinceId;
        setSelectedProvinceId(current === code ? null : code);
      }
    },
    [setSelectedProvinceId],
  );

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<SVGGElement>) => {
      if (event.key === 'Enter' || event.key === ' ') {
        const code = extractProvinceCode(event.target);
        if (code) {
          event.preventDefault();
          const current = useMapStore.getState().selectedProvinceId;
          setSelectedProvinceId(current === code ? null : code);
        }
      } else if (event.key === 'Escape') {
        setSelectedProvinceId(null);
      }
    },
    [setSelectedProvinceId],
  );

  return (
    <div
      ref={containerRef}
      className="relative w-full overflow-hidden rounded-xl border border-slate-200 bg-sky-50/50 dark:border-slate-800 dark:bg-slate-900/60"
    >
      <svg
        viewBox={`0 0 ${String(width)} ${String(height)}`}
        role="img"
        aria-label={`Peta choropleth ${indicatorName} tahun ${String(year)} per provinsi di Indonesia`}
        className="h-auto w-full select-none"
      >
        <g
          onPointerOver={handlePointerOver}
          onPointerLeave={handlePointerLeave}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onClick={handleClick}
          onKeyDown={handleKeyDown}
        >
          {projectedPaths.map((province) => {
            const fillColor = colorByCode[province.code] ?? '#e2e8f0';
            const value = valueByCode[province.code];
            const formattedValue =
              typeof value === 'number'
                ? `${formatNumber(value, decimals)} ${unit}`
                : 'Data tidak tersedia';

            return (
              <path
                key={province.code}
                d={province.d}
                fill={fillColor}
                tabIndex={0}
                role="button"
                aria-label={`${province.name}: ${formattedValue}`}
                data-province-code={province.code}
                data-province-name={province.name}
                className="cursor-pointer stroke-white stroke-[0.75] transition-[fill] duration-200 focus:outline-none dark:stroke-slate-900"
              />
            );
          })}
        </g>
        <MapHighlightLayer pathByCode={pathByCode} />
      </svg>

      <MapTooltip
        containerRef={containerRef}
        indicatorId={indicatorId}
        indicatorName={indicatorName}
        unit={unit}
        decimals={decimals}
        year={year}
        ranksByCode={ranksByCode}
      />
    </div>
  );
}

export const IndonesiaMap = memo(IndonesiaMapComponent);
