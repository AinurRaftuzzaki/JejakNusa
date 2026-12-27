import { formatNumber } from '@/lib/format';

export function App() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <main className="max-w-xl text-center">
        <span className="inline-block rounded-full bg-teal-100 px-3 py-1 text-xs font-semibold tracking-wide text-teal-800 uppercase dark:bg-teal-950 dark:text-teal-300">
          Fase 1 · Setup Project
        </span>
        <h1 className="mt-4 text-4xl font-bold tracking-tight">JejakNusa</h1>
        <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
          Peta data interaktif Indonesia berbentuk choropleth untuk menjelajahi indikator statistik
          per provinsi.
        </p>
        <p className="mt-4 text-sm text-slate-500 dark:text-slate-500">
          Target cakupan: {formatNumber(38)} provinsi di Indonesia.
        </p>
      </main>
    </div>
  );
}

export default App;
