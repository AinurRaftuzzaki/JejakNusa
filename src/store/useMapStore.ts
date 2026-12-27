import { create } from 'zustand';
import type { IndicatorId } from '@/types';

interface MapStoreState {
  indicatorId: IndicatorId;
  year: number;
  setIndicatorId: (indicatorId: IndicatorId) => void;
  setYear: (year: number) => void;
}

export const useMapStore = create<MapStoreState>((set) => ({
  indicatorId: 'ipm',
  year: 2024,
  setIndicatorId: (indicatorId) => {
    set({ indicatorId });
  },
  setYear: (year) => {
    set({ year });
  },
}));
