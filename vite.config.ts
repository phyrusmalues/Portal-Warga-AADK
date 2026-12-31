import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { direktori } from './build/direktori.ts'

export default defineConfig({
  base: './',
  plugins: [direktori(), viteSingleFile()],
  build: { emptyOutDir: true },
})
