/** [lajur, baris] yang diliputi oleh satu jubin. */
export type Saiz = [lajur: number, baris: number]

/*
 * Setiap blok ialah segi empat penuh, jadi mana-mana bilangan pautan mengisi grid tanpa lubang
 * walaupun selepas ditapis. Jubin disusun mengikut turutan tanpa "dense", supaya turutan papan
 * kekunci sama dengan turutan pada skrin.
 */

export const LAJUR_LEBAR = 12
export const LAJUR_SEDERHANA = 6

/** Jubin tajuk kategori pada grid lebar: 3 lajur; 1 baris jika pautan sedikit. */
export const saizTajuk = (n: number): Saiz => [3, n <= 2 ? 1 : 2]

/** 9 lajur di sebelah jubin tajuk. */
const MULA: Record<number, Saiz[]> = {
  1: [[9, 1]],
  2: [[5, 1], [4, 1]],
  3: [[5, 2], [4, 1], [4, 1]],
  4: [[5, 1], [4, 1], [4, 1], [5, 1]],
  5: [[3, 2], [3, 1], [3, 1], [3, 1], [3, 1]],
}

const TENGAH_TINGGI: Saiz[] = [[4, 1], [4, 2], [4, 1], [4, 1], [4, 1]]
const KIRI_TINGGI: Saiz[] = [[3, 2], [5, 1], [4, 1], [4, 1], [5, 1]]

const BAKI: Record<number, Saiz[]> = {
  0: [],
  1: [[12, 1]],
  2: [[7, 1], [5, 1]],
  3: [[5, 1], [4, 1], [3, 1]],
  4: [[5, 2], [7, 1], [4, 1], [3, 1]],
}

export function susunLebar(n: number): Saiz[] {
  if (n <= 5) return [...(MULA[n] ?? [])]
  const hasil = [...MULA[3]]
  for (let i = 0; n - hasil.length >= 5; i++) hasil.push(...(i % 2 ? KIRI_TINGGI : TENGAH_TINGGI))
  return [...hasil, ...BAKI[n - hasil.length]]
}

const SEDERHANA: Saiz[][] = [
  [[3, 2], [3, 1], [3, 1]],
  [[3, 1], [3, 1]],
  [[3, 1], [3, 2], [3, 1]],
  [[3, 1], [3, 1]],
]

export function susunSederhana(n: number): Saiz[] {
  const hasil: Saiz[] = []
  for (let i = 0; hasil.length < n; i++) {
    const baki = n - hasil.length
    if (baki === 1) hasil.push([6, 1])
    else if (baki === 2) hasil.push([3, 1], [3, 1])
    else hasil.push(...SEDERHANA[i % SEDERHANA.length])
  }
  return hasil
}
