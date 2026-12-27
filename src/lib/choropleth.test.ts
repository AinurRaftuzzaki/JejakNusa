import { describe, expect, it } from 'vitest';
import { dataset } from '@/data';
import { computeIndicatorDomain, createChoroplethScale, getColorPalette } from './choropleth';

describe('choropleth utilities', () => {
  it('computes valid min/max domain for IPM 2024 across all 38 provinces', () => {
    const domain = computeIndicatorDomain(dataset.provinces, 'ipm', 2024);
    expect(domain).not.toBeNull();
    if (domain) {
      expect(domain[0]).toBe(53.42); // Papua Pegunungan
      expect(domain[1]).toBe(83.08); // DKI Jakarta
    }
  });

  it('creates 5 discrete legend bins and maps null values to neutral color', () => {
    const palette = getColorPalette('viridis', 5);
    expect(palette).toHaveLength(5);

    const scale = createChoroplethScale([53.42, 83.08], 'viridis', 2, 5);
    expect(scale.bins).toHaveLength(5);
    expect(scale.getColor(null, false)).toBe('#e2e8f0');
    expect(scale.getColor(null, true)).toBe('#334155');
    expect(scale.getColor(83.08)).toBe(palette[4]);
    expect(scale.getColor(53.42)).toBe(palette[0]);
  });

  it('handles empty or constant domains gracefully', () => {
    const emptyScale = createChoroplethScale(null, 'oranges');
    expect(emptyScale.bins).toHaveLength(0);
    expect(emptyScale.getColor(50)).toBe('#e2e8f0');

    const constantScale = createChoroplethScale([10, 10], 'reds', 1, 5);
    expect(constantScale.bins).toHaveLength(5);
    expect(constantScale.getColor(10)).toBeTruthy();
  });
});
