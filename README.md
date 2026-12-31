# Portal Warga AADK

Papan pemuka pautan untuk warga kerja Agensi Antidadah Kebangsaan: carian, kategori, pautan kegemaran dan mod gelap.

Hasil binaan ialah dua fail HTML yang berdiri sendiri: halaman utama `dist/index.html` dan papan pemuka `dist/warga/index.html`. Gaya, skrip, fon dan ikon ada di dalam setiap fail, jadi tiada apa-apa dimuat turun dari CDN.

Halaman utama mempunyai dua pilihan. **Login Pentadbir AADK** membuka `https://www.aadk.gov.my/wp-login.php` dalam tab yang sama. **Login Warga AADK** membuka papan pemuka. Pautan **Halaman Utama** pada papan pemuka kembali ke halaman utama.

## Menambah atau mengubah pautan

Semua pautan berada dalam satu fail: [`src/pautan.json`](src/pautan.json).

Untuk menambah pautan, salin satu blok ke dalam senarai `pautan` bagi kategori yang sesuai. Pastikan ada koma antara blok, tetapi tiada koma selepas blok terakhir.

```json
{
  "id": "contoh-sistem",
  "tajuk": "Contoh Sistem",
  "keterangan": "Satu ayat ringkas tentang kegunaan sistem.",
  "url": "https://contoh.aadk.gov.my/",
  "ikon": "file-text",
  "warna": "teal"
}
```

| Medan | Keterangan |
|---|---|
| `id` | Nama unik dengan huruf kecil dan tanda sempang. Jangan ubah selepas diterbitkan, kerana pautan kegemaran pengguna disimpan mengikut `id`. |
| `tajuk`, `keterangan` | Teks yang dipaparkan dan digunakan oleh carian. |
| `url` | Alamat penuh bermula dengan `https://`. |
| `ikon` | Nama ikon daripada [lucide.dev/icons](https://lucide.dev/icons). |
| `warna` | Warna ikon kad: `blue`, `indigo`, `sky`, `violet`, `emerald`, `cyan`, `teal`, `slate`, `rose` atau `amber`. |

Perkara lain dalam fail yang sama:

- `labelButang` menetapkan teks butang bagi setiap kategori, contohnya "Buka Sistem" atau "Lihat Dokumen".
- `pautanTetap` menyimpan pautan log masuk pentadbir, kepala halaman, kad PTKP dan kaki halaman.

Kad dipaparkan mengikut turutan dalam fail, tiga sebaris pada skrin lebar.

Jumlah pautan dikira secara automatik. Selepas mengubah fail, jalankan `npm run build`. Binaan akan berhenti dengan mesej ralat jika ada `id` berulang, medan kosong, `url` tidak sah, ikon yang tidak wujud atau warna yang tidak dikenali.

## Arahan

Memerlukan Node.js 22.12 atau lebih baharu.

```bash
npm install
npm run dev      # pelayan pembangunan
npm run build    # hasilkan dist/index.html dan dist/warga/index.html
npm run preview  # lihat hasil binaan
npm test         # bina dan uji dalam pelayar
```

Sebelum ujian pertama, jalankan `npx playwright install chromium`.

## Menggunakan dalam Google Sites

Terdapat dua cara:

1. Hoskan folder `dist` di pelayan web yang membenarkan iframe, kemudian benamkan alamat halaman utama melalui **Embed > By URL**.
2. Tampal kandungan fail HTML melalui **Embed > Embed code**. Halaman papan pemuka perlu dihoskan bersama halaman utama, kerana pilihan Login Warga AADK membuka `warga/`.

Aplikasi yang diterbitkan melalui Grok Build tidak boleh dipaparkan dalam iframe di laman lain. Untuk versi itu, letakkan pautan atau butang biasa di Google Sites.

Portal ini telah diuji dalam iframe terhad, tetapi belum diuji dalam Google Sites sendiri. Jika pelayar menyekat `localStorage` di dalam iframe, semua fungsi masih berjalan, tetapi pautan kegemaran dan pilihan tema hilang apabila halaman ditutup. Portal akan memaklumkan perkara ini di bahagian Akses Pantas.

## Imej pratonton pautan

`og:image` dalam `index.html` dan `warga/index.html` menggunakan alamat penuh `https://portal-warga-aadk.apps.grok.bot/og.jpg`. Tukar alamat ini jika portal dipindahkan ke domain lain.

## Struktur

| Fail | Kegunaan |
|---|---|
| `src/pautan.json` | Data pautan dan kategori |
| `index.html` | Halaman utama dengan dua pilihan log masuk |
| `warga/index.html` | Rangka papan pemuka dan teks tetap |
| `src/landing.ts` | Mod gelap pada halaman utama |
| `public/og.jpg` | Imej pratonton apabila pautan portal dikongsi |
| `src/gaya.css` | Reka bentuk, warna dan mod gelap |
| `src/inter-400.woff2` dan tiga fail Inter yang lain | Fon Inter, dihadkan kepada aksara yang portal guna |
| `src/main.ts` | Carian, tab, kegemaran, tema dan jam |
| `src/storan.ts` | `localStorage` dengan sandaran apabila disekat |
| `build/direktori.ts` | Menyemak data dan menjana senarai pautan semasa binaan |
| `tests/portal.spec.ts` | Ujian pelayar untuk desktop dan mudah alih |

Fon Inter dilesenkan di bawah SIL OFL 1.1 dan ikon Lucide di bawah ISC.
