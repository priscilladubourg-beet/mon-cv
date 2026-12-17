import { readFile, rm, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

function inlinePublicPageFonts() {
  const fontFiles = [
    'inter-latin-ext-wght-normal.woff2',
    'inter-latin-wght-normal.woff2',
  ]
  const pages = ['admin.html', 'mentions-legales.html', '404.html']

  return {
    name: 'inline-public-page-fonts',
    apply: 'build',
    enforce: 'post',
    async writeBundle(outputOptions) {
      const outputDir = resolve(outputOptions.dir || 'dist')

      for (const page of pages) {
        const pagePath = resolve(outputDir, page)
        let html = await readFile(pagePath, 'utf8')

        for (const fontFile of fontFiles) {
          const fontPath = resolve('public', 'fonts', fontFile)
          const font = await readFile(fontPath)
          const fontUrl = `url("fonts/${fontFile}")`
          const inlineFontUrl = `url("data:font/woff2;base64,${font.toString('base64')}")`

          if (!html.includes(fontUrl)) {
            throw new Error(`Expected font reference ${fontUrl} in ${page}`)
          }

          html = html.replaceAll(fontUrl, inlineFontUrl)
        }

        await writeFile(pagePath, html)
      }

      await rm(resolve(outputDir, 'fonts'), { recursive: true, force: true })
    },
  }
}

export default defineConfig({
  plugins: [tailwindcss(), viteSingleFile(), inlinePublicPageFonts()],
  build: {
    outDir: 'docs',
  },
})