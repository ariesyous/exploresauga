import { expect, test } from '@playwright/test'

// Compare a dozen street photo viewpoints with saved pictures of the same
// scenes. After an intended change, look at the report, then run
//   npm run test:browser -- visual --project=chromium --update-snapshots
const views = [
  'absolute',
  'civic',
  'kariya',
  'terminal',
  'cooksville',
  'port',
  'streetsville',
  'meadowvale-town',
  'pearson-arrivals',
  'malton-canuck',
  'clarkson-go',
  'utm',
]

test.describe('street photo viewpoints', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'Each browser rasterizes differently')
  // Reduced motion also keeps moving cars, flags and water still.
  test.use({ viewport: { width: 640, height: 400 }, contextOptions: { reducedMotion: 'reduce' } })

  for (const view of views)
    test(view, async ({ page }) => {
      await page.goto('./?view=' + view, { waitUntil: 'commit' })
      await expect(page.locator('#tour')).toBeVisible()
      await page.locator('[data-layout=model]').click()
      await expect(page.locator('html')).toHaveAttribute('data-scene', 'settled')
      await expect(page).toHaveScreenshot(view + '.png', {
        stylePath: 'tests/visual.css',
        maxDiffPixelRatio: 0.003,
        timeout: 60_000,
      })
    })
})
