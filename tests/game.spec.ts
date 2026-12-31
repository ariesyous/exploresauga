import { test, expect } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  page.on('requestfailed', (request) =>
    console.log('Request failed', request.url(), request.failure()?.errorText),
  )
  page.on('console', (msg) => {
    if (msg.type() === 'error') console.log('Browser error', msg.text().slice(0, 600))
  })
  page.on('crash', () => console.log('The browser process crashed'))
})

test('play directly, collect a landmark, reset, and keep the card after reload', async ({
  page,
  baseURL,
}) => {
  const errors: string[] = [],
    external: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('request', (r) => {
    if (/^https?:/.test(r.url()) && !r.url().startsWith(baseURL!)) external.push(r.url())
  })
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(String(r.status()) + ' ' + r.url())
  })
  await page.goto('./', { waitUntil: 'commit' })
  await expect(page.locator('#hud')).toBeVisible()
  await expect(page.locator('#count')).toHaveText('0')
  await expect(page.getByRole('button', { name: 'Drive', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await expect(page.locator('#marker b')).toHaveText('Absolute World')
  await expect(page.locator('#location')).toContainText('Burnhamthorpe Road West')
  await page.keyboard.down('w')
  await expect(page.locator('#speed')).not.toHaveText('0')
  await expect(page.locator('#count')).toHaveText('1', { timeout: 110_000 })
  await page.keyboard.up('w')
  await page.keyboard.down('Space')
  await expect(page.locator('#speed')).toHaveText('0')
  await page.keyboard.up('Space')
  await page.keyboard.down('s')
  await expect(page.locator('#gear')).toHaveText('R')
  await page.keyboard.up('s')
  await page.keyboard.press('r')
  await expect(page.locator('#location')).toContainText('Burnhamthorpe Road West')
  await expect(page.locator('#speed')).toHaveText('0')
  await page.reload({ waitUntil: 'commit' })
  await expect(page.locator('#count')).toHaveText('1')
  await page.locator('#collection').click()
  await page.getByRole('button', { name: /Absolute World.*Discovered/ }).click()
  await expect(page.locator('.fact')).toContainText('56 and 50 storeys')
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Scooter' }).click()
  await expect(page.getByRole('button', { name: 'Scooter' })).toHaveAttribute('aria-pressed', 'true')
  await page.keyboard.press('c')
  await expect(page.locator('#camera')).toHaveAttribute('aria-pressed', 'true')
  await page.keyboard.press('m')
  await page
    .getByRole('dialog')
    .getByRole('button', { name: /Square One/ })
    .click()
  await page.locator('#track').click()
  await expect(page.locator('#notice')).toContainText('Tracking Square One')
  await expect(page.locator('dialog')).not.toBeVisible()
  expect(errors).toEqual([])
  expect(external).toEqual([])
})

test.describe('phone controls', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true })
  test('switch rides, move by joystick and look around', async ({ page, browserName }) => {
    test.skip(browserName === 'firefox', 'Firefox desktop does not expose mobile touch emulation')
    await page.goto('./', { waitUntil: 'commit' })
    await expect(page.locator('#stick')).toBeVisible()
    await expect(page.locator('#gas')).toBeVisible()
    const gas = await page.locator('#gas').boundingBox()
    if (!gas) throw new Error('Missing accelerator')
    await page.mouse.move(gas.x + 20, gas.y + 20)
    await page.mouse.down()
    await expect(page.locator('#speed')).not.toHaveText('0')
    await page.mouse.up()
    await page.locator('#home').tap()
    await page.getByRole('button', { name: 'Bike' }).tap()
    await expect(page.getByRole('button', { name: 'Bike' })).toHaveAttribute('aria-pressed', 'true')
    const distance = await page.locator('#marker span').innerText()
    const stick = await page.locator('#stick').boundingBox()
    if (!stick) throw new Error('Missing joystick')
    // Pointer capture and motion use the same handlers for fingers, a mouse and a stylus.
    await page.mouse.move(stick.x + stick.width / 2, stick.y + 5)
    await page.mouse.down()
    await expect(page.locator('#marker span')).not.toHaveText(distance)
    await page.mouse.up()
    const rotation = await page.locator('#marker i').getAttribute('style')
    await page.mouse.move(340, 420)
    await page.mouse.down()
    await page.mouse.move(38, 420, { steps: 3 })
    await page.mouse.up()
    await expect(page.locator('#marker i')).not.toHaveAttribute('style', rotation!)
    await page.locator('#home').tap()
    await expect(page.locator('#marker span')).toHaveText(distance)
    await page.locator('#map').tap()
    await expect(page.locator('#atlas')).toBeVisible()
    await page.locator('#close').tap()
    await page.getByRole('button', { name: 'Drive', exact: true }).tap()
    await page.setViewportSize({ width: 844, height: 390 })
    for (const s of ['#map', '#home', '#modes', '#stick', '#gas', '#brake'])
      await expect(page.locator(s)).toBeInViewport({ ratio: 1 })
  })
})
