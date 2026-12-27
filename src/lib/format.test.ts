import { describe, expect, it } from 'vitest';
import { formatNumber } from './format';

describe('formatNumber', () => {
  it('formats integers with Indonesian thousands separator', () => {
    expect(formatNumber(1250000)).toBe('1.250.000');
  });

  it('formats decimals with comma separator and default max fraction digits', () => {
    expect(formatNumber(72.456)).toBe('72,46');
  });
});
