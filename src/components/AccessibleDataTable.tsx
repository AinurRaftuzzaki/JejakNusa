import { useState } from 'react';
import { ChevronDown, ChevronUp, Table } from 'lucide-react';
import { dataset, getIndicatorById, getProvinceValue } from '@/data';
import { formatNumber } from '@/lib/format';
import type { ProvinceRankInfo } from '@/lib/ranking';
import { useMapStore } from '@/store';

export interface AccessibleDataTableProps {
  ranksByCode: Record<string, ProvinceRankInfo>;
  matchedProvinceIds: Set<string>;
}

/**
 * Tabel data alternatif yang aksesibel untuk pembaca layar dan pengguna keyboard,
 * menampilkan seluruh data provinsi sesuai indikator dan tahun aktif.
 */
export function AccessibleDataTable({ ranksByCode, matchedProvinceIds }: AccessibleDataTableProps) {
  const [expanded, setExpanded] = useState(false);
  const indicatorId = useMapStore((s) => s.indicatorId);
  const year = useMapStore((s) => s.year);
  const setSelectedProvinceId = useMapStore((s) => s.setSelectedProvinceId);

  const indicator = getIndicatorById(indicatorId);
  const filteredProvinces = dataset.provinces.filter((p) => matchedProvinceIds.has(p.id));

  return (
    <section
      aria-label="Tabel data alternatif untuk aksesibilitas"
      className="rounded-xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2">
          <Table className="h-4 w-4 text-teal-600 dark:text-teal-400" aria-hidden="true" />
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Tabel Data Provinsi (Aksesibilitas)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Alternatif terstruktur untuk pembaca layar dan navigasi keyboard (
              {filteredProvinces.length} provinsi)
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setExpanded((prev) => !prev);
          }}
          aria-expanded={expanded}
          aria-controls="accessible-province-table"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          <span>{expanded ? 'Sembunyikan Tabel' : 'Lihat Tabel Data'}</span>
          {expanded ? (
            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Tabel tetap tersedia untuk pembaca layar meski collapsed, atau tampil penuh saat expanded */}
      <div
        id="accessible-province-table"
        className={
          expanded
            ? 'max-h-96 overflow-auto border-t border-slate-100 dark:border-slate-800'
            : 'sr-only'
        }
      >
        <table className="w-full text-left text-xs">
          <caption className="sr-only">
            Data {indicator.name} tahun {year} per provinsi di Indonesia dalam satuan{' '}
            {indicator.unit}
          </caption>
          <thead className="sticky top-0 bg-slate-50 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            <tr>
              <th scope="col" className="px-4 py-2.5 font-semibold">
                Kode BPS
              </th>
              <th scope="col" className="px-4 py-2.5 font-semibold">
                Provinsi
              </th>
              <th scope="col" className="px-4 py-2.5 font-semibold">
                Wilayah
              </th>
              <th scope="col" className="px-4 py-2.5 text-right font-semibold">
                Peringkat
              </th>
              <th scope="col" className="px-4 py-2.5 text-right font-semibold">
                {indicator.shortName} ({indicator.unit})
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredProvinces.map((province) => {
              const value = getProvinceValue(province, indicatorId, year);
              const rankInfo = ranksByCode[province.id];
              return (
                <tr key={province.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                  <td className="px-4 py-2 font-mono text-slate-500 dark:text-slate-400">
                    {province.id}
                  </td>
                  <th scope="row" className="px-4 py-2 font-medium text-slate-900 dark:text-white">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedProvinceId(province.id);
                      }}
                      className="text-left underline-offset-2 hover:underline focus-visible:underline"
                    >
                      {province.name}
                    </button>
                  </th>
                  <td className="px-4 py-2 text-slate-600 dark:text-slate-300">
                    {province.region}
                  </td>
                  <td className="px-4 py-2 text-right text-slate-600 tabular-nums dark:text-slate-300">
                    {rankInfo ? `#${String(rankInfo.rank)}` : '—'}
                  </td>
                  <td className="px-4 py-2 text-right font-semibold text-slate-900 tabular-nums dark:text-white">
                    {value !== null ? formatNumber(value, indicator.decimals) : 'Tidak tersedia'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
