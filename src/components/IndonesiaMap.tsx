import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from 'react';
import { select } from 'd3-selection';
import { zoom, zoomIdentity, type ZoomBehavior } from 'd3-zoom';
import { Minus, Plus, RotateCcw } from 'lucide-react';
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
  matchedProvinceIds: Set<string>;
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
  matchedProvinceIds,
  indicatorId,
  indicatorName,
  unit,
  decimals,
  year,
  width = DEFAULT_WIDTH,
  height = DEFAULT_HEIGHT,
}: IndonesiaMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const zoomGroupRef = useRef<SVGGElement>(null);
  const zoomBehaviorRef = useRef<ZoomBehavior<SVGSVGElement, unknown> | null>(null);
  const [zoomScale, setZoomScale] = useState(1);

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

  useEffect(() => {
    const svgEl = svgRef.current;
    const groupEl = zoomGroupRef.current;
    if (!svgEl || !groupEl) return;

    const behavior = zoom<SVGSVGElement, unknown>()
      .scaleExtent([1, 8])
      .translateExtent([
        [0, 0],
        [width, height],
      ])
      .on('zoom', (event: { transform: { k: number; toString: () => string } }) => {
        groupEl.setAttribute('transform', event.transform.toString());
        const rounded = Math.round(event.transform.k * 10) / 10;
        setZoomScale((prev) => (prev === rounded ? prev : rounded));
      });

    zoomBehaviorRef.current = behavior;
    const selection = select(svgEl);
    selection.call(behavior);

    return () => {
      selection.on('.zoom', null);
      zoomBehaviorRef.current = null;
    };
  }, [width, height]);

  const handleZoomIn = useCallback(() => {
    const svgEl = svgRef.current;
    const behavior = zoomBehaviorRef.current;
    if (!svgEl || !behavior) return;
    behavior.scaleBy(select(svgEl), 1.5);
  }, []);

  const handleZoomOut = useCallback(() => {
    const svgEl = svgRef.current;
    const behavior = zoomBehaviorRef.current;
    if (!svgEl || !behavior) return;
    behavior.scaleBy(select(svgEl), 1 / 1.5);
  }, []);

  const handleZoomReset = useCallback(() => {
    const svgEl = svgRef.current;
    const behavior = zoomBehaviorRef.current;
    if (!svgEl || !behavior) return;
    behavior.transform(select(svgEl), zoomIdentity);
  }, []);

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
      {/* Kontrol Zoom & Reset */}
      <div
        role="group"
        aria-label="Kontrol zoom dan reset peta"
        className="absolute top-3 right-3 z-10 flex flex-col gap-1 rounded-xl border border-slate-200/90 bg-white/90 p-1 shadow-sm backdrop-blur-sm dark:border-slate-700 dark:bg-slate-900/90"
      >
        <button
          type="button"
          onClick={handleZoomIn}
          aria-label="Perbesar peta"
          title="Perbesar (+)"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={handleZoomOut}
          disabled={zoomScale <= 1}
          aria-label="Perkecil peta"
          title="Perkecil (-)"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <Minus className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={handleZoomReset}
          disabled={zoomScale <= 1}
          aria-label="Reset posisi dan zoom peta"
          title="Reset tampilan"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      {zoomScale > 1 && (
        <span className="pointer-events-none absolute right-3 bottom-3 z-10 rounded-md bg-slate-900/75 px-2 py-0.5 text-[11px] font-medium text-white tabular-nums dark:bg-slate-800/90">
          {zoomScale.toFixed(1)}×
        </span>
      )}

      <svg
        id="jejaknusa-map-svg"
        ref={svgRef}
        viewBox={`0 0 ${String(width)} ${String(height)}`}
        role="img"
        aria-label={`Peta choropleth ${indicatorName} tahun ${String(year)} per provinsi di Indonesia`}
        className="h-auto w-full cursor-grab touch-none select-none active:cursor-grabbing"
      >
        <g ref={zoomGroupRef}>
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
              const isMatched = matchedProvinceIds.has(province.code);
              const formattedValue =
                typeof value === 'number'
                  ? `${formatNumber(value, decimals)} ${unit}`
                  : 'Data tidak tersedia';

              return (
                <path
                  key={province.code}
                  d={province.d}
                  fill={fillColor}
                  fillOpacity={isMatched ? 1 : 0.18}
                  vectorEffect="non-scaling-stroke"
                  tabIndex={0}
                  role="button"
                  aria-label={`${province.name}: ${formattedValue}`}
                  data-province-code={province.code}
                  data-province-name={province.name}
                  className="cursor-pointer stroke-white stroke-[0.75] transition-[fill,fill-opacity] duration-200 focus:outline-none dark:stroke-slate-900"
                />
              );
            })}
          </g>
          <MapHighlightLayer pathByCode={pathByCode} />
        </g>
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
