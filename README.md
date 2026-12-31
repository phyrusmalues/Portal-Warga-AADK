# Portal Warga AADK

Papan pemuka pautan untuk warga kerja Agensi Antidadah Kebangsaan: carian, kategori, pautan kegemaran dan mod gelap.

Hasil binaan ialah **satu fail HTML** (`dist/index.html`). Gaya, skrip, fon dan ikon semuanya ada di dalam fail itu, jadi tiada apa-apa dimuat turun dari CDN.

## Menambah atau mengubah pautan

Semua pautan berada dalam satu fail: [`src/pautan.json`](src/pautan.json).

Untuk menambah pautan, salin satu blok ke dalam senarai `pautan` bagi kategori yang sesuai. Pastikan ada koma antara blok, tetapi tiada koma selepas blok terakhir.

```json
{
  "id": "contoh-sistem",
  "tajuk": "Contoh Sistem",
  "keterangan": "Satu ayat ringkas tentang kegunaan sistem.",
  "url": "https://contoh.aadk.gov.my/",
  "ikon": "file-text"
}
```

| Medan | Keterangan |
|---|---|
| `id` | Nama unik dengan huruf kecil dan tanda sempang. Jangan ubah selepas diterbitkan, kerana pautan kegemaran pengguna disimpan mengikut `id`. |
| `tajuk`, `keterangan` | Teks yang dipaparkan dan digunakan oleh carian. |
| `url` | Alamat penuh bermula dengan `https://`. |
| `ikon` | Nama ikon daripada [lucide.dev/icons](https://lucide.dev/icons). |

Perkara lain dalam fail yang sama:

- `labelButang` menetapkan teks butang bagi setiap kategori, contohnya "Buka Sistem" atau "Lihat Dokumen".
- `pautanTetap` menyimpan pautan di kepala halaman, kad PTKP dan kaki halaman.

Saiz jubin mengikut turutan dalam fail. Pautan pertama bagi setiap kategori mendapat jubin paling besar, jadi letakkan pautan yang paling kerap digunakan di atas. Susunan jubin sentiasa penuh tanpa ruang kosong, tidak kira berapa banyak pautan yang ada.

Jumlah pautan dikira secara automatik. Selepas mengubah fail, jalankan `npm run build`. Binaan akan berhenti dengan mesej ralat jika ada `id` berulang, medan kosong, `url` tidak sah atau ikon yang tidak wujud.

## Arahan

Memerlukan Node.js 22.12 atau lebih baharu.

```bash
npm install
npm run dev      # pelayan pembangunan
npm run build    # hasilkan dist/index.html
npm run preview  # lihat hasil binaan
npm test         # bina dan uji dalam pelayar
```

Sebelum ujian pertama, jalankan `npx playwright install chromium`.

## Menggunakan dalam Google Sites

Terdapat dua cara:

1. Hoskan `dist/index.html` di pelayan web yang membenarkan iframe, kemudian benamkan alamatnya melalui **Embed > By URL**.
2. Tampal kandungan `dist/index.html` melalui **Embed > Embed code**.

Aplikasi yang diterbitkan melalui Grok Build tidak boleh dipaparkan dalam iframe di laman lain. Untuk versi itu, letakkan pautan atau butang biasa di Google Sites.

Portal ini telah diuji dalam iframe terhad, tetapi belum diuji dalam Google Sites sendiri. Jika pelayar menyekat `localStorage` di dalam iframe, semua fungsi masih berjalan, tetapi pautan kegemaran dan pilihan tema hilang apabila halaman ditutup. Portal akan memaklumkan perkara ini di bahagian Akses Pantas.

## Imej pratonton pautan

`og:image` dalam `index.html` menggunakan alamat penuh `https://portal-warga-aadk.apps.grok.bot/og.jpg`. Tukar alamat ini jika portal dipindahkan ke domain lain.

## Struktur

| Fail | Kegunaan |
|---|---|
| `src/pautan.json` | Data pautan dan kategori |
| `index.html` | Rangka halaman dan teks tetap |
| `public/og.jpg` | Imej pratonton apabila pautan portal dikongsi |
| `src/gaya.css` | Reka bentuk, warna dan mod gelap |
| `src/susun.ts` | Saiz jubin bento, digunakan semasa binaan dan semasa menapis |
| `src/songket.svg` | Jalur songket pada jubin alu-aluan |
| `src/archivo-portal.woff2` | Fon Archivo, dihadkan kepada aksara yang portal guna |
| `src/main.ts` | Carian, tab, kegemaran, tema dan jam |
| `src/storan.ts` | `localStorage` dengan sandaran apabila disekat |
| `build/direktori.ts` | Menyemak data dan menjana senarai pautan semasa binaan |
| `tests/portal.spec.ts` | Ujian pelayar untuk desktop dan mudah alih |

Fon Archivo dilesenkan di bawah SIL OFL 1.1 dan ikon Lucide di bawah ISC.
