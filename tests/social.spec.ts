import { readFileSync } from 'node:fs'
import { test, expect } from '@playwright/test'

const root = 'https://ariesyous.github.io/exploresauga/'
const filename = 'exploresauga-social.jpg'

test.describe('social crawlers', () => {
  test.use({ javaScriptEnabled: false })

  test('share metadata is available without running the game', async ({ page }) => {
    await page.goto('./')
    const meta = (name: string) =>
      page.locator(`meta[${name.startsWith('og:') ? 'property' : 'name'}="${name}"]`)
    await expect(meta('og:url')).toHaveAttribute('content', root)
    await expect(meta('twitter:card')).toHaveAttribute('content', 'summary_large_image')
    for (const prefix of ['og', 'twitter']) {
      await expect(meta(prefix + ':image')).toHaveAttribute('content', root + filename)
      await expect(meta(prefix + ':image:alt')).toHaveAttribute('content', /Absolute World/)
    }
    await expect(meta('og:image:width')).toHaveAttribute('content', '1200')
    await expect(meta('og:image:height')).toHaveAttribute('content', '630')
  })
})

test('the share image renders at 1200 × 630 under 128 KB', async ({ page, baseURL }) => {
  const src = new URL(filename, baseURL).href
  const image = await page.request.get(src)
  expect(image.ok()).toBe(true)
  expect(image.headers()['content-type']).toContain('image/jpeg')
  expect((await image.body()).length).toBeLessThan(128_000)
  await page.setContent(`<img src="${src}" alt="ExploreSauga">`)
  const preview = page.getByRole('img')
  await expect(preview).toHaveJSProperty('naturalWidth', 1200)
  await expect(preview).toHaveJSProperty('naturalHeight', 630)
})

test('the published licence matches the repository text', async ({ request }) => {
  const licence = await request.get('./licenses/AGPL-3.0.txt')
  expect(licence.ok()).toBe(true)
  expect(await licence.text()).toBe(readFileSync('LICENSE', 'utf8'))
})
