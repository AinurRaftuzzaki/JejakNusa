import { create } from 'zustand';
import type { IndicatorId } from '@/types';

interface MapStoreState {
  indicatorId: IndicatorId;
  year: number;
  hoveredProvinceId: string | null;
  setIndicatorId: (indicatorId: IndicatorId) => void;
  setYear: (year: number) => void;
  setHoveredProvinceId: (provinceId: string | null) => void;
}

export const useMapStore = create<MapStoreState>((set) => ({
  indicatorId: 'ipm',
  year: 2024,
  hoveredProvinceId: null,
  setIndicatorId: (indicatorId) => {
    set({ indicatorId });
  },
  setYear: (year) => {
    set({ year });
  },
  setHoveredProvinceId: (hoveredProvinceId) => {
    set({ hoveredProvinceId });
  },
}));
