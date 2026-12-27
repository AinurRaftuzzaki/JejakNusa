import { memo } from 'react';
import { useMapStore } from '@/store';

export interface MapHighlightLayerProps {
  pathByCode: Record<string, string>;
}

function MapHighlightLayerComponent({ pathByCode }: MapHighlightLayerProps) {
  const hoveredProvinceId = useMapStore((s) => s.hoveredProvinceId);
  const selectedProvinceId = useMapStore((s) => s.selectedProvinceId);

  const hoveredPath = hoveredProvinceId ? pathByCode[hoveredProvinceId] : undefined;
  const selectedPath = selectedProvinceId ? pathByCode[selectedProvinceId] : undefined;

  if (!hoveredPath && !selectedPath) {
    return null;
  }

  return (
    <g className="pointer-events-none" aria-hidden="true">
      {selectedPath && (
        <path
          d={selectedPath}
          vectorEffect="non-scaling-stroke"
          className="fill-teal-400/20 stroke-teal-900 stroke-[2.25] dark:fill-teal-300/15 dark:stroke-amber-300"
        />
      )}
      {hoveredPath && hoveredProvinceId !== selectedProvinceId && (
        <path
          d={hoveredPath}
          vectorEffect="non-scaling-stroke"
          className="fill-white/15 stroke-slate-950 stroke-[1.75] dark:fill-white/10 dark:stroke-white"
        />
      )}
    </g>
  );
}

export const MapHighlightLayer = memo(MapHighlightLayerComponent);
