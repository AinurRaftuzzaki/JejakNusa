import { getProvinceValue } from '@/data';
import type { IndicatorDefinition, ProvinceRecord } from '@/types';

function escapeCsvCell(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

/**
 * Menghasilkan konten CSV (RFC 4180) untuk indikator dan tahun aktif.
 */
export function buildIndicatorCsv(
  provinces: readonly ProvinceRecord[],
  indicator: IndicatorDefinition,
  year: number,
): string {
  const headers = [
    'kode_bps',
    'provinsi',
    'wilayah',
    'indikator',
    'tahun',
    'nilai',
    'satuan',
    'sumber',
  ];
  const rows: string[] = [headers.join(',')];

  for (const province of provinces) {
    const val = getProvinceValue(province, indicator.id, year);
    const cells = [
      province.id,
      province.name,
      province.region,
      indicator.name,
      String(year),
      val !== null ? String(val) : '',
      indicator.unit,
      indicator.metadata.sourceName,
    ];
    rows.push(cells.map(escapeCsvCell).join(','));
  }

  return rows.join('\r\n');
}

export function downloadCsvFile(filename: string, csvContent: string): void {
  const blob = new Blob([`\uFEFF${csvContent}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
