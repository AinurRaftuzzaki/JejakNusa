import { describe, expect, it } from 'vitest';
import { dataset, getIndicatorById } from '@/data';
import { buildIndicatorCsv } from './exportCsv';

describe('buildIndicatorCsv', () => {
  it('generates header and 38 province rows for the active indicator and year', () => {
    const indicator = getIndicatorById('ipm');
    const csv = buildIndicatorCsv(dataset.provinces, indicator, 2024);
    const lines = csv.split('\r\n');

    expect(lines).toHaveLength(39); // 1 header + 38 provinces
    expect(lines[0]).toBe('kode_bps,provinsi,wilayah,indikator,tahun,nilai,satuan,sumber');
    expect(lines.some((line) => line.startsWith('31,DKI Jakarta,Jawa,'))).toBe(true);
  });
});
