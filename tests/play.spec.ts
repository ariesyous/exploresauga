import { expect, test } from '@playwright/test'

test('arrive in a neighbourhood, find its card, drive away in view and share the spot', async ({
  page,
  browserName,
}) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('./?visit=streetsville', { waitUntil: 'commit' })
  await expect(page.locator('#hud')).toBeVisible()
  await expect(page.locator('#count')).toHaveText('1')
  await expect(page.locator('#camera')).toHaveAttribute('aria-pressed', 'true')
  // The arrival is in first person. Getting in the car shows the car.
  await page.keyboard.press('4')
  await expect(page.getByRole('button', { name: 'Drive', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await expect(page.locator('#camera')).toHaveAttribute('aria-pressed', 'false')
  await page.keyboard.press('l')
  await expect(page.locator('#title')).toHaveText('Cards · 1 / 63')
  await page.getByRole('button', { name: /Streetsville Village Square.*Discovered/ }).click()
  await expect(page.locator('.fact h3')).toHaveText('Streetsville Village Square')
  await page.keyboard.press('Escape')
  if (browserName !== 'chromium') return
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.locator('#settings').click()
  await page.locator('#share').click()
  await expect(page.locator('#notice')).toContainText('copied')
  const link = await page.evaluate(() => navigator.clipboard.readText())
  expect(link).toMatch(/\?at=43\.58\d*,-79\.71\d*,/)
  await page.goto(link, { waitUntil: 'commit' })
  await expect(page.locator('#hud')).toBeVisible()
  await expect(page.locator('#location')).toContainText('Streetsville Village Square')
  await expect(page.getByRole('button', { name: 'Drive', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  expect(errors).toEqual([])
})

test('start a timed drive, return to its start and leave it by walking', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('./', { waitUntil: 'commit' })
  await expect(page.locator('#hud')).toBeVisible()
  await page.keyboard.press('p')
  await page.locator('[data-drive=centre]').click()
  await expect(page.locator('#raceTime')).toHaveText('0:00.0')
  await expect(page.locator('#raceGate')).toHaveText('Gate 1 / 15')
  await expect(page.locator('#marker b')).toHaveText('Gate 1')
  await page.keyboard.down('w')
  await expect(page.locator('#raceTime')).not.toHaveText('0:00.0')
  await page.keyboard.up('w')
  await page.keyboard.press('r')
  await expect(page.locator('#notice')).toContainText('Back to the start')
  await expect(page.locator('#speed')).toHaveText('0')
  await expect(page.locator('#race')).toBeVisible()
  await page.keyboard.press('1')
  await expect(page.locator('#race')).toBeHidden()
  await expect(page.locator('#marker b')).toHaveText('Absolute World')
  expect(errors).toEqual([])
})

test('guess five photos and keep the best score, the time of day and the sound setting', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('./', { waitUntil: 'commit' })
  await expect(page.locator('#hud')).toBeVisible()
  await page.keyboard.press('p')
  await page.locator('#playPhotos').click()
  for (let i = 1; i <= 5; i++) {
    await expect(page.locator('#title')).toHaveText(`Photo ${i} of 5`)
    await expect(page.locator('.regionPhoto img')).toHaveAttribute('alt', 'Mystery street photo')
    await expect(page.locator('#confirm')).toBeDisabled()
    await page.locator('#atlas').click({ position: { x: 150, y: 150 } })
    await page.locator('#confirm').click()
    await expect(page.locator('.result')).toContainText('away')
    await page.locator('#confirm').click()
  }
  await expect(page.locator('.result')).toContainText('of 5,000')
  await page.locator('#close').click()
  await page.locator('#settings').click()
  await page.locator('#mood').selectOption('night')
  await page.locator('#sound').uncheck()
  expect(
    await page.evaluate(() => JSON.parse(localStorage.getItem('exploresauga.preferences')!)),
  ).toMatchObject({ mood: 'night', sound: false })
  await page.reload({ waitUntil: 'commit' })
  await expect(page.locator('#hud')).toBeVisible()
  await page.locator('#settings').click()
  await expect(page.locator('#mood')).toHaveValue('night')
  await expect(page.locator('#sound')).not.toBeChecked()
  expect(errors).toEqual([])
})
