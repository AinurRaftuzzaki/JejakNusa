# JejakNusa — Peta Data Interaktif Indonesia

**JejakNusa** adalah aplikasi web visualisasi data geospasial berbentuk peta choropleth interaktif untuk menjelajahi indikator statistik resmi **38 provinsi di Indonesia** (2022–2024).

## Fitur Utama

1. **Peta Choropleth 38 Provinsi** — Pewarnaan dinamis berbasis `d3-scale` dan palet ramah buta warna (`d3-scale-chromatic`) dengan legenda rentang nilai otomatis.
2. **Pemilih Indikator & Time Slider** — Beralih antar 4 indikator BPS (`IPM`, `Kemiskinan`, `Pengangguran`, `Penduduk`), lengkap dengan slider tahun (`2022`–`2024`), animasi putar tahun, dan ringkasan angka nasional.
3. **Tooltip Hover & Panel Detail** — Tooltip mengambang saat hover/fokus keyboard dan panel detail provinsi (peringkat nasional, selisih terhadap rata-rata nasional, grafik tren multi-tahun, serta ringkasan semua indikator).
4. **Zoom, Pan, & Reset** — Navigasi peta interaktif (`d3-zoom`) dengan kontrol tombol `+`, `−`, dan `Reset` serta `vector-effect="non-scaling-stroke"`.
5. **Bar Chart Peringkat Tersinkron** — Grafik batang horizontal yang tersinkron dua arah dengan peta (hover/klik di satu sisi langsung menyorot sisi lainnya).
6. **Mode Perbandingan Provinsi** — Pilih 2–3 provinsi untuk membandingkan tren indikator dalam grafik garis multi-seri beserta garis referensi nasional.
7. **Pencarian & Filter Rentang Nilai** — Cari provinsi/wilayah/kode BPS dan saring provinsi berdasarkan rentang nilai minimum–maksimum.
8. **State di URL & Ekspor Data** — Parameter indikator, tahun, provinsi terpilih, dan perbandingan tersimpan di URL agar bisa dibagikan, serta ekspor peta ke **PNG (2×)** dan data ke **CSV**.
9. **Dark Mode, Responsif, & Aksesibel** — Mendukung mode gelap/terang, navigasi keyboard, skip link, live region, dan tabel data alternatif untuk pembaca layar.

## Tech Stack

- **Framework**: React 18, TypeScript (strict), Vite 6
- **Visualisasi & Geo**: D3 (`d3-geo`, `d3-scale`, `d3-scale-chromatic`, `d3-zoom`, `d3-selection`)
- **State & Animasi**: Zustand, Framer Motion
- **Styling & Ikon**: Tailwind CSS v4, Lucide React
- **Kualitas Kode & Testing**: ESLint, Prettier, Vitest

## Arsitektur Folder

```text
src/
├── components/   # Komponen UI & visualisasi (IndonesiaMap, MapTooltip, RankingBarChart, dll.)
├── data/         # Dataset statis JSON BPS & metadata sumber/lisensi GeoJSON
├── hooks/        # Custom hooks (useProvincesGeoJson, useUrlSync, useTheme)
├── lib/          # Logika murni (geo, choropleth, ranking, filter, urlState, exportCsv/Png) + unit tests
├── store/        # State management Zustand (useMapStore)
└── types/        # Skema tipe TypeScript domain
```

## Sumber Data Resmi & Lisensi

Seluruh data statistik pada JejakNusa berasal dari publikasi resmi **Badan Pusat Statistik (BPS)** (`isSample: false`, diambil pada `2026-12-27`):

| Indikator                              | Satuan      | Periode           | Sumber Resmi                                           |
| :------------------------------------- | :---------- | :---------------- | :----------------------------------------------------- |
| **Indeks Pembangunan Manusia (IPM)**   | `poin`      | 2022–2024         | BPS — _IPM Menurut Provinsi (Metode LF SP2020)_        |
| **Persentase Penduduk Miskin (P0)**    | `%`         | Maret 2022–2024   | BPS — _Profil Kemiskinan di Indonesia_                 |
| **Tingkat Pengangguran Terbuka (TPT)** | `%`         | Agustus 2022–2024 | BPS — _Sakernas Agustus_                               |
| **Jumlah Penduduk**                    | `ribu jiwa` | 2022–2024         | BPS — _Proyeksi Penduduk Indonesia 2020–2050 (SP2020)_ |

- **Catatan Transparansi Data**: Empat Daerah Otonom Baru (DOB) di Papua (_Papua Selatan, Papua Tengah, Papua Pegunungan, Papua Barat Daya_) baru tercatat terpisah pada rilis BPS tahun 2024 (dan 2023 untuk proyeksi penduduk). Nilai tahun sebelumnya yang belum tersedia secara terpisah ditandai sebagai `null` (_Data tidak tersedia_) tanpa rekayasa angka.
- **Peta Batas Provinsi (GeoJSON)**: [mikysetiawan/indonesia-geojson-maps-38-province-514-cities](https://github.com/mikysetiawan/indonesia-geojson-maps-38-province-514-cities) (bersumber dari BIG & Kemendagri, lisensi **CC BY 4.0** untuk dataset dan **MIT** untuk kode).

## Tantangan Teknis & Solusi

1. **Menghindari Re-render Peta saat Hover, Zoom, dan Pan**:
   - `IndonesiaMap` dibungkus `React.memo` dan **tidak** berlangganan `hoveredProvinceId`. Sorotan batas provinsi ditangani oleh komponen overlay terpisah (`MapHighlightLayer`), posisi tooltip diperbarui langsung lewat `transform: translate3d(...)` pada DOM ref, dan `d3-zoom` memutasi atribut `transform` pada `<g>` secara langsung sehingga interaksi tetap 60fps.
2. **Normalisasi Kode Wilayah 38 Provinsi**:
   - Berbagai sumber GeoJSON memakai skema ID berbeda. `normalizeProvinceGeoJson` memetakan properti `kemdagri_code` (`11`–`96`) ke skema kode BPS 2 digit yang konsisten untuk seluruh 38 provinsi, termasuk 4 DOB Papua.
3. **Proyeksi Geografis Kepulauan Indonesia**:
   - Menggunakan `geoMercator().fitExtent(...)` dari `d3-geo` karena bentang Indonesia berada di sekitar garis khatulistiwa (~6°LU sampai ~11°LS) sehingga distorsi luas dan bentuk tetap minimal dari Sabang hingga Merauke.
4. **Aksesibilitas & Warna Ramah Buta Warna**:
   - Menggunakan skema ColorBrewer & Viridis (`d3-scale-chromatic`), navigasi keyboard penuh (`tabIndex`, `Enter`/`Space`/`Escape`), serta `AccessibleDataTable` yang menyediakan tabel HTML semantik bagi pembaca layar.

## Menjalankan Secara Lokal

```bash
# 1. Instal dependensi
npm install

# 2. Jalankan server pengembangan
npm run dev

# 3. Jalankan unit test
npm test

# 4. Cek tipe, build produksi, dan linter
npm run build
npm run lint
```

## Panduan Deploy

- **Vercel**: Impor repository ini ke Vercel. Konfigurasi SPA rewrite sudah tersedia di `vercel.json` dengan build command `npm run build` dan output directory `dist`.
- **GitHub Pages**: Sesuaikan `base` pada `vite.config.ts` dengan nama repository, lalu publish isi folder `dist/` setelah menjalankan `npm run build`.
