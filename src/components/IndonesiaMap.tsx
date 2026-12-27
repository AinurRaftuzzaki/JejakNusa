import { memo, useMemo } from 'react';
import type { IndonesiaGeoJson } from '@/data/geo-metadata';
import { formatNumber } from '@/lib/format';
import { createIndonesiaProjection, getFeaturePath } from '@/lib/geo';

export interface IndonesiaMapProps {
  geojson: IndonesiaGeoJson;
  colorByCode: Record<string, string>;
  valueByCode: Record<string, number | null>;
  indicatorName: string;
  unit: string;
  decimals: number;
  width?: number;
  height?: number;
}

const DEFAULT_WIDTH = 960;
const DEFAULT_HEIGHT = 400;

function IndonesiaMapComponent({
  geojson,
  colorByCode,
  valueByCode,
  indicatorName,
  unit,
  decimals,
  width = DEFAULT_WIDTH,
  height = DEFAULT_HEIGHT,
}: IndonesiaMapProps) {
  const projectedPaths = useMemo(() => {
    const { pathGenerator } = createIndonesiaProjection(geojson, width, height, 18);
    return geojson.features.map((feature) => ({
      code: feature.properties.code,
      name: feature.properties.name,
      d: getFeaturePath(pathGenerator, feature),
    }));
  }, [geojson, width, height]);

  return (
    <div className="relative w-full overflow-hidden rounded-xl border border-slate-200 bg-sky-50/50 dark:border-slate-800 dark:bg-slate-900/60">
      <svg
        viewBox={`0 0 ${String(width)} ${String(height)}`}
        role="img"
        aria-label={`Peta choropleth ${indicatorName} per provinsi di Indonesia`}
        className="h-auto w-full select-none"
      >
        <g>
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
                data-province-code={province.code}
                data-province-name={province.name}
                className="stroke-white stroke-[0.75] transition-[fill,opacity] duration-200 hover:opacity-85 dark:stroke-slate-900"
              >
                <title>
                  {province.name}: {formattedValue}
                </title>
              </path>
            );
          })}
        </g>
      </svg>
    </div>
  );
}

export const IndonesiaMap = memo(IndonesiaMapComponent);
