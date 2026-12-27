import { dataset } from '@/data';
import { formatNumber } from '@/lib/format';

export function App() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <main className="max-w-xl text-center">
        <span className="inline-block rounded-full bg-teal-100 px-3 py-1 text-xs font-semibold tracking-wide text-teal-800 uppercase dark:bg-teal-950 dark:text-teal-300">
          Fase 2 · Dataset &amp; Metadata BPS
        </span>
        <h1 className="mt-4 text-4xl font-bold tracking-tight">JejakNusa</h1>
        <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
          Peta data interaktif Indonesia berbentuk choropleth untuk menjelajahi indikator statistik
          per provinsi.
        </p>
        <div className="mt-6 grid grid-cols-3 gap-3 rounded-xl border border-slate-200 bg-white p-4 text-left shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Provinsi</p>
            <p className="text-lg font-semibold">{formatNumber(dataset.provinces.length)}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Indikator</p>
            <p className="text-lg font-semibold">{formatNumber(dataset.indicators.length)}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Tahun</p>
            <p className="text-lg font-semibold">
              {dataset.years[0]}–{dataset.years[dataset.years.length - 1]}
            </p>
          </div>
        </div>
        <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
          Sumber: Badan Pusat Statistik (BPS) · Diambil {dataset.generatedAt}
        </p>
      </main>
    </div>
  );
}

export default App;
