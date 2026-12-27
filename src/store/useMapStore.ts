import { create } from 'zustand';
import type { IndicatorId } from '@/types';

const MAX_COMPARISON_PROVINCES = 3;

interface MapStoreState {
  indicatorId: IndicatorId;
  year: number;
  hoveredProvinceId: string | null;
  selectedProvinceId: string | null;
  comparisonIds: string[];
  setIndicatorId: (indicatorId: IndicatorId) => void;
  setYear: (year: number) => void;
  setHoveredProvinceId: (provinceId: string | null) => void;
  setSelectedProvinceId: (provinceId: string | null) => void;
  toggleComparisonId: (provinceId: string) => void;
  clearComparison: () => void;
}

export const useMapStore = create<MapStoreState>((set) => ({
  indicatorId: 'ipm',
  year: 2024,
  hoveredProvinceId: null,
  selectedProvinceId: null,
  comparisonIds: [],
  setIndicatorId: (indicatorId) => {
    set({ indicatorId });
  },
  setYear: (year) => {
    set({ year });
  },
  setHoveredProvinceId: (hoveredProvinceId) => {
    set({ hoveredProvinceId });
  },
  setSelectedProvinceId: (selectedProvinceId) => {
    set({ selectedProvinceId });
  },
  toggleComparisonId: (provinceId) => {
    set((state) => {
      if (state.comparisonIds.includes(provinceId)) {
        return { comparisonIds: state.comparisonIds.filter((id) => id !== provinceId) };
      }
      if (state.comparisonIds.length >= MAX_COMPARISON_PROVINCES) {
        return state;
      }
      return { comparisonIds: [...state.comparisonIds, provinceId] };
    });
  },
  clearComparison: () => {
    set({ comparisonIds: [] });
  },
}));
