import { expect, test } from '@playwright/test'

test('visit the harbour, open a reference photo, fly to Pearson, and walk back in the core', async ({
  page,
}) => {
  const failures: string[] = []
  page.on('pageerror', (e) => failures.push(e.message))
  page.on('response', (r) => {
    if (r.status() >= 400) failures.push(r.url())
  })
  page.on('console', (m) => {
    if (m.type() === 'error') failures.push(m.text().slice(0, 120))
  })
  await page.goto('./?visit=port', { waitUntil: 'commit' })
  await expect(page.locator('#hud')).toBeVisible()
  await expect(page.locator('#location')).toContainText('Port Credit Lighthouse')
  await page.keyboard.press('4')
  await expect(page.getByRole('button', { name: 'Drive', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await page.locator('#allCity').click()
  await expect(page.locator('.citywide .place')).toHaveCount(11)
  await page.locator('[data-site=port]').click()
  const photo = page.locator('.regionPhoto img')
  await expect(photo).toHaveAttribute('src', './photos/port.jpg')
  await expect.poll(() => photo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0)
  await page.locator('#returnToCity').click()
  await page.locator('[data-site=pearson]').click()
  await page.locator('#localFly').click()
  await expect(page.locator('#location')).toContainText('Pearson')
  await expect(page.locator('#gear')).toHaveText('118 m')
  await page.keyboard.press('m')
  await page.locator('#centralMap').click()
  await page.locator('.place').filter({ hasText: 'City Centre Transit Terminal' }).click()
  await page.locator('#visitPlace').click()
  await expect(page.locator('#location')).toContainText('City Centre Transit Terminal')
  await expect(page.getByRole('button', { name: 'Walk', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  expect(failures).toEqual([])
})
