import { readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { LAJUR_LEBAR, LAJUR_SEDERHANA, saizTajuk, susunLebar, susunSederhana, type Saiz } from '../src/susun.ts'

interface Pautan {
  id: string
  tajuk: string
  keterangan: string
  url: string
}
const data = JSON.parse(readFileSync(new URL('../src/pautan.json', import.meta.url), 'utf8')) as {
  pautanTetap: Record<string, string>
  kategori: { id: string; tajuk: string; labelButang: string; pautan: Pautan[] }[]
}
const semua = data.kategori.flatMap((k) => k.pautan)
const [pertama, kedua] = semua

const baris = (page: Page) => page.locator('[data-pautan]:visible')
const status = (page: Page) => page.locator('#status')
const bintang = (page: Page, p: Pautan) =>
  page.locator(`[data-pautan="${p.id}"]`).getByRole('button', { name: `Kegemaran: ${p.tajuk}` })

test.beforeEach(async ({ page }) => {
  const ralat: string[] = []
  page.on('pageerror', (e) => ralat.push(e.message))
  page.on('request', (r) => {
    if (!/^(http:\/\/localhost|data:|about:|blob:)/.test(r.url())) ralat.push(`Permintaan luar: ${r.url()}`)
  })
  await page.goto('/')
  await expect(page.locator('#masa')).not.toBeEmpty()
  expect(ralat).toEqual([])
})

test('semua pautan dipaparkan dengan url, label dan atribut yang betul', async ({ page }) => {
  await expect(baris(page)).toHaveCount(semua.length)
  for (const k of data.kategori) {
    for (const p of k.pautan) {
      const b = page.locator(`[data-pautan="${p.id}"]`)
      await expect(b.getByRole('link')).toHaveAttribute('href', p.url)
      await expect(b.locator('.tindakan')).toContainText(k.labelButang)
      await expect(b).toContainText(p.keterangan)
    }
  }
  await expect(page.locator('.fakta')).toContainText(`${semua.length} Pautan Aktif`)
  for (const a of await page.locator('a[href^="http"]').all()) {
    await expect(a).toHaveAttribute('target', '_blank')
    await expect(a).toHaveAttribute('rel', 'noopener noreferrer')
  }
})

test('carian menapis, menyerlah dan boleh dipadam', async ({ page }) => {
  const carian = page.getByRole('searchbox')
  await carian.fill('  TEMPAHAN  ')
  const jangkaan = semua.filter((p) => /tempahan/i.test(`${p.tajuk} ${p.keterangan}`)).length
  await expect(baris(page)).toHaveCount(jangkaan)
  await expect(status(page)).toHaveText(`Menjumpai ${jangkaan} pautan untuk "TEMPAHAN"`)
  await expect(page.locator('mark').first()).toHaveText(/tempahan/i)
  await expect(page.locator('[data-tab="semua"] .bilangan')).toHaveText(String(jangkaan))

  await page.getByRole('button', { name: 'Padam carian' }).click()
  await expect(carian).toBeFocused()
  await expect(baris(page)).toHaveCount(semua.length)
  await expect(page.locator('mark')).toHaveCount(0)

  await carian.fill('<img src=x> (.*')
  await expect(page.locator('#direktori img')).toHaveCount(0)
  await expect(status(page)).toHaveText('0 pautan ditemui')
  await carian.press('Escape')
  await expect(baris(page)).toHaveCount(semua.length)
})

test('tab menapis dan boleh dikawal dengan papan kekunci', async ({ page }) => {
  await page.getByRole('tab', { name: /Semua/ }).focus()
  for (const k of data.kategori) {
    await page.keyboard.press('ArrowRight')
    const tab = page.locator(`[data-tab="${k.id}"]`)
    await expect(tab).toBeFocused()
    await expect(tab).toHaveAttribute('aria-selected', 'true')
    await expect(page.getByRole('tabpanel')).toHaveAttribute('aria-labelledby', `tab-${k.id}`)
    await expect(baris(page)).toHaveCount(k.pautan.length)
    await expect(status(page)).toHaveText(`Memaparkan ${k.pautan.length} pautan`)
  }
  await page.keyboard.press('Home')
  await expect(baris(page)).toHaveCount(semua.length)
})

test('keadaan kosong menetapkan semula tab dan carian', async ({ page }) => {
  await page.locator(`[data-tab="${data.kategori[1].id}"]`).click()
  await page.getByRole('searchbox').fill('zzzz')
  await expect(page.getByRole('heading', { name: 'Tiada pautan ditemui' })).toBeVisible()
  await page.getByRole('button', { name: 'Tunjukkan Semua Pautan' }).click()
  await expect(page.locator('[data-tab="semua"]')).toHaveAttribute('aria-selected', 'true')
  await expect(page.getByRole('searchbox')).toHaveValue('')
  await expect(baris(page)).toHaveCount(semua.length)
})

test('kegemaran disimpan, kekal, dan boleh dibuat asal', async ({ page }) => {
  const pantas = page.getByRole('region', { name: 'Akses Pantas Saya' })
  await expect(pantas).toBeHidden()

  await bintang(page, pertama).click()
  await expect(page.locator('#makluman')).toContainText(`"${pertama.tajuk}" disimpan ke Akses Pantas!`)
  await bintang(page, kedua).click()
  await expect(bintang(page, kedua)).toHaveAttribute('aria-pressed', 'true')
  await page.reload()
  await expect(pantas.getByRole('link')).toHaveCount(2)
  await expect(pantas.getByRole('link').first()).toHaveAttribute('href', pertama.url)

  await page.getByRole('searchbox').fill('a')
  await expect(pantas).toBeHidden()
  await page.getByRole('searchbox').fill('')

  await pantas.getByRole('button', { name: 'Padam Semua' }).press('Enter')
  await expect(pantas).toBeHidden()
  await expect(page.locator('#makluman')).toContainText('Semua pautan kegemaran telah dipadam.')
  await expect(page.getByRole('button', { name: 'Buat Asal' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(pantas.getByRole('link')).toHaveCount(2)

  await pantas.getByRole('button', { name: `Buang dari Akses Pantas: ${pertama.tajuk}` }).click()
  await expect(pantas.getByRole('link')).toHaveCount(1)
  await expect(bintang(page, pertama)).toHaveAttribute('aria-pressed', 'false')
})

test('menyimpan kegemaran tidak mengalihkan baris yang diklik', async ({ page }) => {
  const b = bintang(page, semua[8])
  await b.scrollIntoViewIfNeeded()
  const sebelum = (await b.boundingBox())!.y
  await b.click()
  await expect(b).toHaveAttribute('aria-pressed', 'true')
  expect(Math.abs((await b.boundingBox())!.y - sebelum)).toBeLessThan(2)
})

test('mod gelap ditukar dan diingati', async ({ page }) => {
  const html = page.locator('html')
  await expect(html).toHaveAttribute('data-tema', 'light')
  await page.getByRole('button', { name: 'Tukar ke mod gelap' }).click()
  await expect(page.locator('#makluman')).toContainText('Mod Gelap diaktifkan')
  await page.reload()
  await expect(html).toHaveAttribute('data-tema', 'dark')
  await page.getByRole('button', { name: 'Tukar ke mod terang' }).click()
  await expect(html).toHaveAttribute('data-tema', 'light')
})

test('papan kekunci: langkau, kekunci / dan pautan', async ({ page, isMobile }) => {
  test.skip(isMobile)
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Langkau ke senarai pautan' })).toBeFocused()
  await page.keyboard.press('Enter')
  await page.keyboard.press('Tab')
  await expect(page.locator(`[data-pautan="${pertama.id}"] a`)).toBeFocused()
  await page.keyboard.press('/')
  await expect(page.getByRole('searchbox')).toBeFocused()
  await expect(page.getByRole('searchbox')).toHaveValue('')
})

test('jam menggunakan format 12 jam dan nama Melayu', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-31T00:05:09+08:00'))
  await expect(page.locator('#masa')).toHaveText('12:05:09 PG')
  await expect(page.locator('#tarikh')).toHaveText('Khamis, 31 Disember 2026')
  await page.clock.setFixedTime(new Date('2027-03-07T12:00:00+08:00'))
  await expect(page.locator('#masa')).toHaveText('12:00:00 PTG')
  await expect(page.locator('#tarikh')).toHaveText('Ahad, 7 Mac 2027')
  await expect(page.locator('#tahun')).toHaveText('2027')
})

test('berfungsi dalam iframe dengan localStorage disekat', async ({ page }) => {
  await page.setContent(
    '<iframe sandbox="allow-scripts allow-popups" src="http://localhost:4173/" style="width:100%;height:700px;border:0"></iframe>',
  )
  const bingkai = page.frameLocator('iframe')
  await expect(bingkai.locator('#masa')).not.toBeEmpty()
  await expect(bingkai.locator('#nota-pantas')).toContainText('Pelayar menyekat storan')
  await bingkai.locator(`[data-pautan="${pertama.id}"] .bintang`).click()
  await expect(bingkai.locator('#senarai-pantas a')).toHaveCount(1)
  await bingkai.locator('#tema').click()
  await expect(bingkai.locator('html')).toHaveAttribute('data-tema', 'dark')
  await bingkai.getByRole('searchbox').fill('hrmis')
  await expect(bingkai.locator('[data-pautan]:visible')).toHaveCount(1)
})

test('tiada limpahan mendatar', async ({ page }) => {
  for (const width of [320, 390, 699, 700, 768, 1000, 1079, 1080, 1366, 1920]) {
    await page.setViewportSize({ width, height: 800 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  }
})

/** Letak jubin seperti grid CSS tanpa "dense", kemudian kira sel yang kosong. */
function lubang(jubin: Saiz[], lajur: number): number {
  const sel = new Set<string>()
  let [x, y] = [0, 0]
  for (const [l, b] of jubin) {
    const muat = () => {
      if (x + l > lajur) return false
      for (let i = 0; i < l; i++) for (let j = 0; j < b; j++) if (sel.has(`${x + i},${y + j}`)) return false
      return true
    }
    while (!muat()) if (++x >= lajur) [x, y] = [0, y + 1]
    for (let i = 0; i < l; i++) for (let j = 0; j < b; j++) sel.add(`${x + i},${y + j}`)
  }
  const tinggi = Math.max(...[...sel].map((s) => Number(s.split(',')[1]))) + 1
  return lajur * tinggi - sel.size
}

test('susunan bento mengisi grid bagi sebarang bilangan pautan', () => {
  for (let n = 1; n <= 40; n++) {
    expect(susunLebar(n)).toHaveLength(n)
    expect(susunSederhana(n)).toHaveLength(n)
    expect(lubang([saizTajuk(n), ...susunLebar(n)], LAJUR_LEBAR), `lebar, ${n} pautan`).toBe(0)
    expect(lubang(susunSederhana(n), LAJUR_SEDERHANA), `sederhana, ${n} pautan`).toBe(0)
  }
})

test('jubin kekal bercampur saiz dan tanpa lubang semasa menapis', async ({ page }) => {
  const kosong = () =>
    page.locator('.kategori:visible').evaluateAll((semuaKategori) =>
      semuaKategori.map((k) => {
        const jurang = parseFloat(getComputedStyle(k).rowGap)
        const luas = (e: Element) => {
          const r = e.getBoundingClientRect()
          return (r.width + jurang) * (r.height + jurang)
        }
        const jubin = [...k.querySelectorAll('.kategori-kepala, .baris:not([hidden])')]
        return Math.abs(1 - jubin.reduce((n, j) => n + luas(j), 0) / luas(k))
      }),
    )
  for (const width of [390, 820, 1100, 1366]) {
    await page.setViewportSize({ width, height: 900 })
    for (const kata of ['', 'sistem', 'aadk', 'aduan', 'dokumen', 'pengurusan', 'hrmis', 'kelab', 'a']) {
      await page.getByRole('searchbox').fill(kata)
      for (const beza of await kosong()) expect(beza, `${width}px, "${kata}"`).toBeLessThan(0.005)
    }
    await page.getByRole('searchbox').fill('')
  }
  const lebar = await page.locator('.baris:visible').evaluateAll((b) => new Set(b.map((x) => Math.round(x.clientWidth))).size)
  expect(lebar).toBeGreaterThanOrEqual(4)
})

test('permukaan legap apabila pengguna meminta kontras lebih tinggi', async ({ page }) => {
  await page.emulateMedia({ contrast: 'more', reducedMotion: 'reduce' })
  for (const pemilih of ['.aluan', '.ptkp', '.palang', '.baris', '.kategori-kepala']) {
    const gaya = await page.locator(pemilih).first().evaluate((e) => {
      const g = getComputedStyle(e)
      return [g.backgroundColor, g.backdropFilter]
    })
    expect(gaya[0], pemilih).toMatch(/^rgb\(/)
    expect(gaya[1], pemilih).toBe('none')
  }
})
