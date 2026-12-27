import { scaleQuantize } from 'd3-scale';
import {
  interpolateViridis,
  schemeBlues,
  schemeOranges,
  schemeReds,
  schemeYlGnBu,
} from 'd3-scale-chromatic';
import { formatNumber } from '@/lib/format';
import type { ColorSchemeId, IndicatorId, ProvinceRecord } from '@/types';

export interface LegendBin {
  color: string;
  min: number;
  max: number;
  label: string;
}

export interface ChoroplethScaleResult {
  domain: [number, number];
  palette: readonly string[];
  bins: LegendBin[];
  getColor: (value: number | null | undefined, isDark?: boolean) => string;
}

const LIGHT_NULL_COLOR = '#e2e8f0'; // slate-200
const DARK_NULL_COLOR = '#334155'; // slate-700

const SCHEME_PALETTES: Record<
  Exclude<ColorSchemeId, 'viridis'>,
  readonly (readonly string[] | undefined)[]
> = {
  ylgnbu: schemeYlGnBu,
  oranges: schemeOranges,
  reds: schemeReds,
  blues: schemeBlues,
};

/**
 * Mengambil palet warna diskrit ramah buta warna dari d3-scale-chromatic.
 */
export function getColorPalette(scheme: ColorSchemeId, steps = 5): readonly string[] {
  const clampedSteps = Math.max(3, Math.min(9, steps));
  if (scheme === 'viridis') {
    return Array.from({ length: clampedSteps }, (_, idx) =>
      interpolateViridis(clampedSteps === 1 ? 0.5 : idx / (clampedSteps - 1)),
    );
  }

  const schemeArray = SCHEME_PALETTES[scheme];
  const exact = schemeArray[clampedSteps];
  if (exact && exact.length > 0) {
    return exact;
  }
  // Fallback ke jumlah kelas terdekat yang tersedia
  for (let i = clampedSteps; i >= 3; i -= 1) {
    const candidate = schemeArray[i];
    if (candidate && candidate.length > 0) {
      return candidate;
    }
  }
  return ['#edf8fb', '#b2e2e2', '#66c2a4', '#2ca25f', '#006d2c'];
}

/**
 * Menghitung rentang [min, max] nilai indikator yang valid (non-null) pada tahun tertentu.
 */
export function computeIndicatorDomain(
  provinces: readonly ProvinceRecord[],
  indicatorId: IndicatorId,
  year: number,
): [number, number] | null {
  const yearKey = String(year);
  let min = Infinity;
  let max = -Infinity;

  for (const province of provinces) {
    const val = province.values[indicatorId][yearKey];
    if (typeof val === 'number' && Number.isFinite(val)) {
      if (val < min) min = val;
      if (val > max) max = val;
    }
  }

  if (!Number.isFinite(min) || !Number.isFinite(max)) {
    return null;
  }

  return [min, max];
}

/**
 * Membuat skala warna quantize beserta daftar bin legenda untuk indikator aktif.
 */
export function createChoroplethScale(
  domain: [number, number] | null,
  colorScheme: ColorSchemeId,
  decimals = 2,
  steps = 5,
): ChoroplethScaleResult {
  const palette = getColorPalette(colorScheme, steps);

  if (!domain) {
    return {
      domain: [0, 0],
      palette,
      bins: [],
      getColor: (_value, isDark = false) => (isDark ? DARK_NULL_COLOR : LIGHT_NULL_COLOR),
    };
  }

  const [rawMin, rawMax] = domain;
  const safeMax = rawMax === rawMin ? rawMin + 1 : rawMax;
  const scale = scaleQuantize<string>().domain([rawMin, safeMax]).range(palette);

  const bins: LegendBin[] = palette.map((color) => {
    const [binMin, binMax] = scale.invertExtent(color);
    return {
      color,
      min: binMin,
      max: binMax,
      label: `${formatNumber(binMin, decimals)} – ${formatNumber(binMax, decimals)}`,
    };
  });

  const getColor = (value: number | null | undefined, isDark = false): string => {
    if (typeof value !== 'number' || !Number.isFinite(value)) {
      return isDark ? DARK_NULL_COLOR : LIGHT_NULL_COLOR;
    }
    return scale(value);
  };

  return {
    domain: [rawMin, safeMax],
    palette,
    bins,
    getColor,
  };
}
