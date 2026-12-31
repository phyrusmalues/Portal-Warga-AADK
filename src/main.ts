import './gaya.css'
import { baca, simpan, storanKekal } from './storan.ts'
import { saizTajuk, susunLebar, susunSederhana } from './susun.ts'

const KUNCI_KEGEMARAN = 'aadk_portal_favorites'
const KUNCI_TEMA = 'aadk_theme'

const el = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T

const carian = el<HTMLInputElement>('carian')
const padamCarian = el('padam-carian')
const palang = el('palang')
const direktori = el('direktori')
const pantas = el('pantas')
const senaraiPantas = el('senarai-pantas')
const padamSemua = el('padam-semua')
const buatAsal = el('buat-asal')
const makluman = el('makluman')
const butangTema = el('tema')
const tab = [...document.querySelectorAll<HTMLButtonElement>('[data-tab]')]
const bahagian = [...document.querySelectorAll<HTMLElement>('[data-kategori]')]

const baris = [...document.querySelectorAll<HTMLElement>('[data-pautan]')].map((elemen) => {
  const teks = [...elemen.querySelectorAll<HTMLElement>('[data-teks]')].map((e) => ({
    elemen: e,
    asal: e.textContent ?? '',
  }))
  return {
    elemen,
    id: elemen.dataset.pautan!,
    kategori: elemen.closest<HTMLElement>('[data-kategori]')!.dataset.kategori!,
    tajuk: teks[0].asal,
    teks,
    indeks: teks.map((t) => t.asal).join('\n').toLowerCase(),
    pautan: elemen.querySelector('a')!,
    bintang: elemen.querySelector<HTMLButtonElement>('.bintang')!,
  }
})

let tabAktif = 'semua'

/* Carian dan tab */

function serlah(elemen: HTMLElement, asal: string, kata: string[]): void {
  if (!kata.length) {
    if (elemen.childNodes.length !== 1 || elemen.textContent !== asal) elemen.textContent = asal
    return
  }
  const corak = kata.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')
  elemen.replaceChildren(
    ...asal.split(new RegExp(`(${corak})`, 'gi')).map((bahagianTeks, i) => {
      if (i % 2 === 0) return bahagianTeks
      const tanda = document.createElement('mark')
      tanda.textContent = bahagianTeks
      return tanda
    }),
  )
}

/** Susun semula jubin yang masih kelihatan supaya setiap kategori kekal segi empat penuh. */
function susun(kategori: HTMLElement): void {
  const jubin = [...kategori.querySelectorAll<HTMLElement>('.baris:not([hidden])')]
  const lebar = susunLebar(jubin.length)
  const sederhana = susunSederhana(jubin.length)
  kategori.querySelector<HTMLElement>('.kategori-kepala')!.style.setProperty('--lb', String(saizTajuk(jubin.length)[1]))
  jubin.forEach((j, i) => {
    const nilai = { '--l': lebar[i][0], '--lb': lebar[i][1], '--s': sederhana[i][0], '--sb': sederhana[i][1] }
    for (const [nama, n] of Object.entries(nilai)) j.style.setProperty(nama, String(n))
    j.dataset.lb = String(lebar[i][1])
    j.dataset.sb = String(sederhana[i][1])
  })
}

function papar(): void {
  const pertanyaan = carian.value.trim()
  const kata = pertanyaan.toLowerCase().split(/\s+/).filter(Boolean)
  const bilangan: Record<string, number> = { semua: 0 }

  for (const b of baris) {
    const padan = kata.every((k) => b.indeks.includes(k))
    bilangan[b.kategori] ??= 0
    if (padan) {
      bilangan.semua++
      bilangan[b.kategori]++
    }
    b.elemen.hidden = !padan
    for (const t of b.teks) serlah(t.elemen, t.asal, padan ? kata : [])
  }

  for (const b of bahagian) {
    const id = b.dataset.kategori!
    b.hidden = !bilangan[id] || (tabAktif !== 'semua' && tabAktif !== id)
    if (!b.hidden) susun(b)
  }

  for (const t of tab) {
    const dipilih = t.dataset.tab === tabAktif
    t.setAttribute('aria-selected', String(dipilih))
    t.tabIndex = dipilih ? 0 : -1
    t.querySelector('.bilangan')!.textContent = String(bilangan[t.dataset.tab!])
  }

  const jumlah = bilangan[tabAktif]
  el('status').textContent = !pertanyaan
    ? `Memaparkan ${jumlah} pautan`
    : jumlah
      ? `Menjumpai ${jumlah} pautan untuk "${pertanyaan}"`
      : '0 pautan ditemui'
  el('kosong').hidden = jumlah > 0
  padamCarian.hidden = !carian.value
  direktori.setAttribute('aria-labelledby', `tab-${tabAktif}`)
  pantas.hidden = tabAktif !== 'semua' || !!pertanyaan || !senaraiPantas.childElementCount
}

function keAtasSenarai(): void {
  const atas = direktori.offsetTop - palang.offsetHeight - parseFloat(getComputedStyle(palang).top)
  if (scrollY > atas) scrollTo({ top: atas, behavior: 'instant' })
}

function pilihTab(id: string): void {
  tabAktif = id
  papar()
  keAtasSenarai()
  const senarai = tab[0].parentElement!
  const dipilih = tab.find((t) => t.dataset.tab === id)!
  senarai.scrollLeft = dipilih.offsetLeft - (senarai.clientWidth - dipilih.offsetWidth) / 2
}

function kosongkanCarian(): void {
  carian.value = ''
  papar()
}

for (const t of tab) t.addEventListener('click', () => pilihTab(t.dataset.tab!))

tab[0].parentElement!.addEventListener('keydown', (e) => {
  const kini = tab.findIndex((t) => t.dataset.tab === tabAktif)
  const sasaran = {
    ArrowRight: (kini + 1) % tab.length,
    ArrowLeft: (kini - 1 + tab.length) % tab.length,
    Home: 0,
    End: tab.length - 1,
  }[e.key]
  if (sasaran === undefined) return
  e.preventDefault()
  tab[sasaran].focus({ preventScroll: true })
  pilihTab(tab[sasaran].dataset.tab!)
})

carian.addEventListener('input', () => {
  papar()
  keAtasSenarai()
})
carian.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && carian.value) {
    e.preventDefault()
    kosongkanCarian()
  }
})
padamCarian.addEventListener('click', () => {
  kosongkanCarian()
  carian.focus()
})
el('tunjuk-semua').addEventListener('click', () => {
  carian.value = ''
  pilihTab('semua')
  tab[0].focus({ preventScroll: true })
})

document.addEventListener('keydown', (e) => {
  const menaip = (e.target as HTMLElement).closest('input, textarea, select, [contenteditable]')
  if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || menaip) return
  e.preventDefault()
  carian.focus()
  carian.select()
})

/* Makluman */

let pemasa = 0
let tindakanBuatAsal: (() => void) | undefined

function tutupMakluman(): void {
  clearTimeout(pemasa)
  if (makluman.contains(document.activeElement)) {
    tab.find((t) => t.dataset.tab === tabAktif)!.focus({ preventScroll: true })
  }
  makluman.classList.remove('tunjuk')
  buatAsal.hidden = true
}

function mulaPemasa(): void {
  clearTimeout(pemasa)
  pemasa = window.setTimeout(tutupMakluman, tindakanBuatAsal ? 8000 : 2500)
}

function maklum(teks: string, asal?: () => void): void {
  tindakanBuatAsal = asal
  el('makluman-teks').textContent = teks
  buatAsal.hidden = !asal
  makluman.classList.add('tunjuk')
  mulaPemasa()
}

for (const jenis of ['pointerenter', 'focusin']) makluman.addEventListener(jenis, () => clearTimeout(pemasa))
for (const jenis of ['pointerleave', 'focusout']) {
  makluman.addEventListener(jenis, () => makluman.classList.contains('tunjuk') && mulaPemasa())
}
makluman.addEventListener('keydown', (e) => e.key === 'Escape' && tutupMakluman())
buatAsal.addEventListener('click', () => {
  tindakanBuatAsal?.()
  padamSemua.focus({ preventScroll: true })
  tutupMakluman()
})

/* Kegemaran */

function bacaKegemaran(): string[] {
  try {
    const nilai: unknown = JSON.parse(baca(KUNCI_KEGEMARAN) ?? '[]')
    return Array.isArray(nilai) ? nilai.filter((v) => typeof v === 'string') : []
  } catch {
    return []
  }
}

function paparKegemaran(): void {
  const kegemaran = bacaKegemaran()
  for (const b of baris) {
    const disimpan = kegemaran.includes(b.id)
    b.bintang.setAttribute('aria-pressed', String(disimpan))
    b.bintang.title = disimpan ? 'Buang dari Akses Pantas' : 'Simpan ke Akses Pantas'
  }

  senaraiPantas.replaceChildren(
    ...kegemaran.flatMap((id) => {
      const b = baris.find((x) => x.id === id)
      if (!b) return []
      const item = document.createElement('li')
      item.dataset.kegemaran = id
      const pautan = document.createElement('a')
      pautan.href = b.pautan.href
      pautan.target = '_blank'
      pautan.rel = 'noopener noreferrer'
      const tajuk = document.createElement('span')
      tajuk.textContent = b.tajuk
      const nota = document.createElement('span')
      nota.className = 'sr'
      nota.textContent = ' (tab baharu)'
      pautan.append(b.elemen.querySelector('.ikon')!.cloneNode(true), tajuk, nota)
      const buang = document.createElement('button')
      buang.type = 'button'
      buang.className = 'bintang'
      buang.setAttribute('aria-label', `Buang dari Akses Pantas: ${b.tajuk}`)
      buang.title = 'Buang dari Akses Pantas'
      buang.append(b.bintang.querySelector('.ikon')!.cloneNode(true))
      buang.addEventListener('click', () => {
        const kedudukan = [...senaraiPantas.children].indexOf(item)
        tukarKegemaran(id)
        const seterusnya = senaraiPantas.children[Math.min(kedudukan, senaraiPantas.childElementCount - 1)]
        ;(seterusnya?.querySelector('button') ?? tab[0]).focus({ preventScroll: true })
      })
      item.append(pautan, buang)
      return [item]
    }),
  )
  papar()
}

function tukarKegemaran(id: string): void {
  const { tajuk } = baris.find((b) => b.id === id)!
  const kegemaran = bacaKegemaran()
  const disimpan = kegemaran.includes(id)
  simpan(KUNCI_KEGEMARAN, JSON.stringify(disimpan ? kegemaran.filter((x) => x !== id) : [...kegemaran, id]))
  paparKegemaran()
  maklum(disimpan ? `"${tajuk}" dibuang dari Akses Pantas.` : `"${tajuk}" disimpan ke Akses Pantas!`)
}

for (const b of baris) {
  b.bintang.addEventListener('click', () => {
    // Akses Pantas muncul di atas senarai; kekalkan kedudukan baris yang diklik.
    const sebelum = b.elemen.getBoundingClientRect().top
    tukarKegemaran(b.id)
    scrollBy({ top: b.elemen.getBoundingClientRect().top - sebelum, behavior: 'instant' })
  })
}

padamSemua.addEventListener('click', (e) => {
  const sebelum = baca(KUNCI_KEGEMARAN) ?? '[]'
  simpan(KUNCI_KEGEMARAN, '[]')
  paparKegemaran()
  maklum('Semua pautan kegemaran telah dipadam.', () => {
    simpan(KUNCI_KEGEMARAN, sebelum)
    paparKegemaran()
  })
  // detail 0 = diaktifkan dengan papan kekunci; butang asal sudah hilang, jadi pindahkan fokus.
  if (e.detail === 0) buatAsal.focus({ preventScroll: true })
})

if (!storanKekal) {
  el('nota-pantas').textContent =
    'Pelayar menyekat storan, jadi pautan kegemaran akan hilang apabila halaman ini ditutup'
}

/* Tema */

const temaGelap = matchMedia('(prefers-color-scheme: dark)')

function guna(tema: string): void {
  document.documentElement.dataset.tema = tema
  butangTema.setAttribute('aria-label', tema === 'dark' ? 'Tukar ke mod terang' : 'Tukar ke mod gelap')
  butangTema.title = butangTema.getAttribute('aria-label')!
}

butangTema.addEventListener('click', () => {
  const tema = document.documentElement.dataset.tema === 'dark' ? 'light' : 'dark'
  guna(tema)
  simpan(KUNCI_TEMA, tema)
  maklum(tema === 'dark' ? 'Mod Gelap diaktifkan' : 'Mod Terang diaktifkan')
})
temaGelap.addEventListener('change', () => {
  if (!baca(KUNCI_TEMA)) guna(temaGelap.matches ? 'dark' : 'light')
})

addEventListener('storage', (e) => {
  if (e.key === KUNCI_KEGEMARAN) paparKegemaran()
  if (e.key === KUNCI_TEMA && e.newValue) guna(e.newValue)
})

/* Jam */

const HARI = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu']
const BULAN = [
  'Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun',
  'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember',
]

function detik(): void {
  const kini = new Date()
  const dua = (n: number) => String(n).padStart(2, '0')
  const jam = kini.getHours()
  el('masa').textContent =
    `${dua(jam % 12 || 12)}:${dua(kini.getMinutes())}:${dua(kini.getSeconds())} ${jam < 12 ? 'PG' : 'PTG'}`
  el('tarikh').textContent =
    `${HARI[kini.getDay()]}, ${kini.getDate()} ${BULAN[kini.getMonth()]} ${kini.getFullYear()}`
  el('tahun').textContent = String(kini.getFullYear())
}

guna(document.documentElement.dataset.tema!)
paparKegemaran()
detik()
setInterval(detik, 1000)
