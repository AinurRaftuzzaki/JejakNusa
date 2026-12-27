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

  it('leaves null values as empty cells for pre-2024 Papua DOB provinces', () => {
    const indicator = getIndicatorById('ipm');
    const csv = buildIndicatorCsv(dataset.provinces, indicator, 2022);
    const lines = csv.split('\r\n');
    const papuaSelatanRow = lines.find((line) => line.startsWith('93,Papua Selatan,'));
    expect(papuaSelatanRow).toBe(
      '93,Papua Selatan,Papua,Indeks Pembangunan Manusia (IPM),2022,,poin,Badan Pusat Statistik (BPS)',
    );
  });
});
