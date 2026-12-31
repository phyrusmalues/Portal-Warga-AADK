import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import type { Plugin } from 'vite'
import { saizTajuk, susunLebar, susunSederhana } from '../src/susun.ts'

interface Pautan {
  id: string
  tajuk: string
  keterangan: string
  url: string
  ikon: string
}

interface Kategori {
  id: string
  tajuk: string
  keterangan: string
  ikon: string
  labelButang: string
  pautan: Pautan[]
}

interface Data {
  pautanTetap: Record<string, string>
  kategori: Kategori[]
}

const FAIL_DATA = resolve(import.meta.dirname, '../src/pautan.json')
const FOLDER_IKON = resolve(import.meta.dirname, '../node_modules/lucide-static/icons')

const esc = (teks: string) =>
  teks.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)

function ikon(nama: string): string {
  const fail = resolve(FOLDER_IKON, `${nama}.svg`)
  if (!/^[a-z0-9-]+$/.test(nama) || !existsSync(fail)) {
    throw new Error(`Ikon "${nama}" tidak wujud. Cari nama ikon di https://lucide.dev/icons`)
  }
  return readFileSync(fail, 'utf8')
    .replace(/<!--.*?-->\s*/s, '')
    .replace(/class="[^"]*"/, 'class="ikon" aria-hidden="true"')
    .replace(/\s+/g, ' ')
    .trim()
}

function semak(data: Data): void {
  const ralat: string[] = []
  const idDigunakan = new Set<string>()

  const semakUrl = (nama: string, url: string) => {
    if (!URL.canParse(url) || new URL(url).protocol !== 'https:') {
      ralat.push(`${nama}: url mesti alamat penuh bermula dengan https://`)
    }
  }

  const semakMedan = (nama: string, objek: object, medan: string[]) => {
    for (const m of medan) {
      const nilai = (objek as Record<string, unknown>)[m]
      if (typeof nilai !== 'string' || !nilai.trim()) ralat.push(`${nama}: medan "${m}" kosong atau tiada`)
    }
  }

  for (const [nama, url] of Object.entries(data.pautanTetap)) semakUrl(nama, url)

  for (const k of data.kategori) {
    semakMedan(`Kategori "${k.id}"`, k, ['id', 'tajuk', 'keterangan', 'ikon', 'labelButang'])
    for (const p of k.pautan) {
      const nama = `Pautan "${p.id ?? p.tajuk}"`
      semakMedan(nama, p, ['id', 'tajuk', 'keterangan', 'url', 'ikon'])
      semakUrl(nama, p.url)
      if (idDigunakan.has(p.id)) ralat.push(`${nama}: id digunakan lebih daripada sekali`)
      idDigunakan.add(p.id)
    }
  }

  if (ralat.length) throw new Error(`Ralat dalam src/pautan.json:\n- ${ralat.join('\n- ')}`)
}

const LUAR = 'target="_blank" rel="noopener noreferrer"'

const baris = (p: Pautan, k: Kategori, i: number, n: number) => {
  const [l, lb] = susunLebar(n)[i]
  const [s, sb] = susunSederhana(n)[i]
  return `
<li class="baris" data-pautan="${esc(p.id)}" data-lb="${lb}" data-sb="${sb}" style="--l:${l};--lb:${lb};--s:${s};--sb:${sb}">
  <div class="baris-kepala">
    ${ikon(p.ikon)}
    <h3><a href="${esc(p.url)}" ${LUAR}><span data-teks>${esc(p.tajuk)}</span><span class="sr">, ${esc(k.labelButang)} (tab baharu)</span></a></h3>
  </div>
  <p data-teks>${esc(p.keterangan)}</p>
  <div class="baris-kaki">
    <span class="tindakan" aria-hidden="true">${esc(k.labelButang)} ${ikon('arrow-up-right')}</span>
    <button class="bintang" type="button" aria-pressed="false" aria-label="Kegemaran: ${esc(p.tajuk)}" title="Simpan ke Akses Pantas">${ikon('star')}</button>
  </div>
</li>`
}

const bahagian = (k: Kategori) => `
<section class="kategori" data-kategori="${esc(k.id)}" aria-labelledby="tajuk-${esc(k.id)}">
  <header class="kategori-kepala" style="--lb:${saizTajuk(k.pautan.length)[1]}">
    ${ikon(k.ikon)}
    <div>
      <h2 id="tajuk-${esc(k.id)}">${esc(k.tajuk)}</h2>
      <p>${esc(k.keterangan)}</p>
    </div>
  </header>
  <ul class="senarai" role="list">${k.pautan.map((p, i) => baris(p, k, i, k.pautan.length)).join('')}</ul>
</section>`

const tab = (id: string, tajuk: string, bilangan: number, dipilih = false) => `
<button class="tab" type="button" role="tab" id="tab-${esc(id)}" data-tab="${esc(id)}" aria-controls="direktori" aria-selected="${dipilih}" tabindex="${dipilih ? 0 : -1}">${esc(tajuk)} <span class="bilangan">${bilangan}</span></button>`

function isi(html: string): string {
  const data: Data = JSON.parse(readFileSync(FAIL_DATA, 'utf8'))
  semak(data)

  const jumlah = data.kategori.reduce((n, k) => n + k.pautan.length, 0)
  const nilai: Record<string, string> = {
    jumlah: String(jumlah),
    tahun: String(new Date().getFullYear()),
    tab:
      tab('semua', 'Semua', jumlah, true) +
      data.kategori.map((k) => tab(k.id, k.tajuk, k.pautan.length)).join(''),
    direktori: data.kategori.map(bahagian).join(''),
  }

  return html.replace(/\{\{(\w+)(?::([\w-]+))?\}\}/g, (_, jenis: string, nama?: string) => {
    if (jenis === 'ikon' && nama) return ikon(nama)
    const hasil = jenis === 'url' && nama ? data.pautanTetap[nama] : nilai[jenis]
    if (hasil === undefined) throw new Error(`index.html: tiada nilai untuk {{${jenis}${nama ? `:${nama}` : ''}}}`)
    return jenis === 'url' ? esc(hasil) : hasil
  })
}

/** Menjana senarai pautan sebagai HTML statik semasa binaan, supaya pautan berfungsi walaupun tanpa JavaScript. */
export function direktori(): Plugin {
  return {
    name: 'direktori-pautan',
    transformIndexHtml: { order: 'pre', handler: isi },
    configureServer(server) {
      server.watcher.add(FAIL_DATA)
      server.watcher.on('change', (fail) => {
        if (resolve(fail) === FAIL_DATA) server.ws.send({ type: 'full-reload' })
      })
    },
  }
}
