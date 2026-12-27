import { memo } from 'react';
import { useMapStore } from '@/store';

export interface MapHighlightLayerProps {
  pathByCode: Record<string, string>;
}

function MapHighlightLayerComponent({ pathByCode }: MapHighlightLayerProps) {
  const hoveredProvinceId = useMapStore((s) => s.hoveredProvinceId);

  if (!hoveredProvinceId) {
    return null;
  }

  const d = pathByCode[hoveredProvinceId];
  if (!d) {
    return null;
  }

  return (
    <g className="pointer-events-none" aria-hidden="true">
      <path
        d={d}
        className="fill-white/15 stroke-slate-950 stroke-[2] dark:fill-white/10 dark:stroke-white"
      />
    </g>
  );
}

export const MapHighlightLayer = memo(MapHighlightLayerComponent);
