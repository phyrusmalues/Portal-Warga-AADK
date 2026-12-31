/**
 * localStorage boleh disekat apabila halaman dibenamkan dalam iframe (contohnya Google Sites).
 * Jika disekat, nilai disimpan dalam ingatan sehingga halaman ditutup.
 */
const ingatan = new Map<string, string>()

export const storanKekal = (() => {
  try {
    localStorage.setItem('aadk_ujian', '1')
    localStorage.removeItem('aadk_ujian')
    return true
  } catch {
    return false
  }
})()

export function baca(kunci: string): string | null {
  return storanKekal ? localStorage.getItem(kunci) : (ingatan.get(kunci) ?? null)
}

export function simpan(kunci: string, nilai: string): void {
  ingatan.set(kunci, nilai)
  if (!storanKekal) return
  try {
    localStorage.setItem(kunci, nilai)
  } catch {
    // Storan penuh: pilihan masih berfungsi untuk sesi ini.
  }
}
