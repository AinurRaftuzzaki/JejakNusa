import { create } from 'zustand';
import type { IndicatorId } from '@/types';

const MAX_COMPARISON_PROVINCES = 3;

interface MapStoreState {
  indicatorId: IndicatorId;
  year: number;
  hoveredProvinceId: string | null;
  selectedProvinceId: string | null;
  comparisonIds: string[];
  searchQuery: string;
  valueRange: [number, number] | null;
  setIndicatorId: (indicatorId: IndicatorId) => void;
  setYear: (year: number) => void;
  setHoveredProvinceId: (provinceId: string | null) => void;
  setSelectedProvinceId: (provinceId: string | null) => void;
  toggleComparisonId: (provinceId: string) => void;
  clearComparison: () => void;
  setSearchQuery: (query: string) => void;
  setValueRange: (range: [number, number] | null) => void;
  resetFilters: () => void;
}

export const useMapStore = create<MapStoreState>((set) => ({
  indicatorId: 'ipm',
  year: 2024,
  hoveredProvinceId: null,
  selectedProvinceId: null,
  comparisonIds: [],
  searchQuery: '',
  valueRange: null,
  setIndicatorId: (indicatorId) => {
    set({ indicatorId, valueRange: null });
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
  setSearchQuery: (searchQuery) => {
    set({ searchQuery });
  },
  setValueRange: (valueRange) => {
    set({ valueRange });
  },
  resetFilters: () => {
    set({ searchQuery: '', valueRange: null });
  },
}));
