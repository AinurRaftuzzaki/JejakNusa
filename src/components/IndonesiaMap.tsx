import { memo, useMemo } from 'react';
import type { IndonesiaGeoJson } from '@/data/geo-metadata';
import { createIndonesiaProjection, getFeaturePath } from '@/lib/geo';

export interface IndonesiaMapProps {
  geojson: IndonesiaGeoJson;
  width?: number;
  height?: number;
}

const DEFAULT_WIDTH = 960;
const DEFAULT_HEIGHT = 400;

function IndonesiaMapComponent({
  geojson,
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
        aria-label="Peta batas 38 provinsi di Indonesia"
        className="h-auto w-full select-none"
      >
        <g>
          {projectedPaths.map((province) => (
            <path
              key={province.code}
              d={province.d}
              data-province-code={province.code}
              data-province-name={province.name}
              className="fill-teal-600/80 stroke-white stroke-[0.75] transition-colors duration-150 hover:fill-teal-500 dark:fill-teal-500/75 dark:stroke-slate-900 dark:hover:fill-teal-400"
            >
              <title>{province.name}</title>
            </path>
          ))}
        </g>
      </svg>
    </div>
  );
}

export const IndonesiaMap = memo(IndonesiaMapComponent);
