import './gaya.css'
import { baca, simpan } from './storan.ts'

const KUNCI_TEMA = 'aadk_theme'
const butangTema = document.getElementById('tema') as HTMLButtonElement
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
})

temaGelap.addEventListener('change', () => {
  if (!baca(KUNCI_TEMA)) guna(temaGelap.matches ? 'dark' : 'light')
})

guna(document.documentElement.dataset.tema!)
