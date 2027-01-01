import { readFileSync } from 'node:fs'
import { test, expect } from '@playwright/test'

test.use({ javaScriptEnabled: false })

test('share previews are available to crawlers without running the game', async ({ page, baseURL }) => {
  await page.goto('./')
  const meta = (name: string) =>
    page.locator(`meta[${name.startsWith('og:') ? 'property' : 'name'}="${name}"]`)
  const root = 'https://ariesyous.github.io/exploresauga/'
  const url = root + 'exploresauga-social.jpg'
  await expect(meta('og:url')).toHaveAttribute('content', root)
  await expect(meta('twitter:card')).toHaveAttribute('content', 'summary_large_image')
  for (const prefix of ['og', 'twitter']) {
    await expect(meta(prefix + ':image')).toHaveAttribute('content', url)
    await expect(meta(prefix + ':image:alt')).toHaveAttribute('content', /Absolute World/)
  }
  const src = new URL(url.slice(root.length), baseURL).href
  const image = await page.request.get(src)
  expect(image.ok()).toBe(true)
  expect(image.headers()['content-type']).toContain('image/jpeg')
  expect((await image.body()).length).toBeLessThan(128_000)
  const dimensions = await page.evaluate(async (src) => {
    const img = new Image()
    img.src = src
    await img.decode()
    return [img.naturalWidth, img.naturalHeight]
  }, src)
  expect(dimensions).toEqual([1200, 630])
  await expect(meta('og:image:width')).toHaveAttribute('content', String(dimensions[0]))
  await expect(meta('og:image:height')).toHaveAttribute('content', String(dimensions[1]))
})

test('the published licence matches the repository text', async ({ request }) => {
  const licence = await request.get('./licenses/AGPL-3.0.txt')
  expect(licence.ok()).toBe(true)
  expect(await licence.text()).toBe(readFileSync('LICENSE', 'utf8'))
})
