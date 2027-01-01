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
  browserName,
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
  await expect(page.locator('#count')).toHaveText('1', { timeout: 180_000 })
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
  await page.keyboard.press('5')
  await expect(page.getByRole('button', { name: 'Fly', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('#gear')).toHaveText('96 m')
  await page.keyboard.down('Space')
  await expect(page.locator('#gear')).not.toHaveText('96 m')
  await page.keyboard.up('Space')
  await page.keyboard.down('w')
  await expect(page.locator('#speed')).toHaveText('250')
  await expect(page.locator('#speedArc')).toHaveAttribute('stroke-dasharray', '265 360')
  await page.keyboard.up('w')
  await page.locator('#settings').click()
  await expect(page.getByRole('link', { name: 'Source code' })).toHaveAttribute(
    'href',
    'https://github.com/ariesyous/exploresauga',
  )
  await expect(page.getByRole('link', { name: 'GNU AGPL v3' })).toHaveAttribute(
    'href',
    './licenses/AGPL-3.0.txt',
  )
  await page.locator('#touch').check()
  await expect(page.locator('#lookStick')).toBeVisible()
  await page.locator('#touch').uncheck()
  await expect(page.locator('#stick')).toBeHidden()
  await expect(page.locator('#lookStick')).toBeHidden()
  await expect(page.locator('#invertY')).not.toBeChecked()
  await page.locator('#invertY').check()
  await page.locator('#follow').check()
  if (browserName === 'chromium') await page.locator('#capture').check()
  await page.locator('#flightLimit').press('Home')
  await expect(page.locator('#limit')).toHaveText('15')
  expect(
    await page.evaluate(() => JSON.parse(localStorage.getItem('exploresauga.preferences')!)),
  ).toMatchObject({ flightLimit: 15, touch: false, invertY: true, followPitch: true })
  await page.locator('#flightLimit').press('End')
  await expect(page.locator('#limit')).toHaveText('250')
  expect(
    await page.evaluate(() => JSON.parse(localStorage.getItem('exploresauga.preferences')!).flightLimit),
  ).toBe(250)
  await page.locator('#close').click()
  await page.keyboard.press('m')
  await page
    .getByRole('dialog')
    .getByRole('button', { name: /Square One/ })
    .click()
  await page.locator('#flyHere').click()
  await expect(page.locator('#marker b')).toHaveText('Square One')
  await expect(page.locator('#gear')).toHaveText('94 m')
  await expect(page.locator('#count')).toHaveText('1')
  if (browserName === 'chromium') {
    await page.locator('#game').click()
    await expect(page.locator('#mouseLabel')).toHaveText('Esc to release')
    await page.evaluate(() => document.exitPointerLock())
    await expect(page.locator('#mouseLabel')).toHaveText('Click to look')
  }
  expect(errors).toEqual([])
  expect(external).toEqual([])
})

test.describe('phone controls', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true })
  test('switch rides, move by joystick and look around', async ({ page, browserName }) => {
    test.skip(browserName === 'firefox', 'Firefox desktop does not expose mobile touch emulation')
    await page.goto('./', { waitUntil: 'commit' })
    await expect(page.locator('#stick')).toBeVisible()
    await page.locator('#photos').tap()
    await expect(page.locator('#streetImage')).toBeVisible()
    await page.locator('#next').tap()
    await expect(page.locator('#viewTitle')).toContainText('courtyard')
    await page.locator('#exitTour').tap()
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
    await page.getByRole('button', { name: 'Fly', exact: true }).tap()
    await expect(page.getByRole('button', { name: 'Ascend' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Descend' })).toBeVisible()
    const look = page.locator('#lookStick')
    await expect(look).toBeVisible()
    const aim = await look.boundingBox()
    if (!aim) throw new Error('Missing camera stick')
    const heading = await page.locator('#marker i').getAttribute('style')
    await page.mouse.move(aim.x + aim.width - 8, aim.y + aim.height / 2)
    await page.mouse.down()
    await expect(page.locator('#marker i')).not.toHaveAttribute('style', heading!)
    await page.mouse.up()
    await expect(look).not.toHaveClass(/down/)
    await page.setViewportSize({ width: 568, height: 320 })
    for (const s of ['#lookStick', '#stick', '#modes', '#gas', '#brake']) {
      const selector = page.locator(s)
      await expect(selector).toBeInViewport({ ratio: 1 })
      await expect(
        selector.evaluate((el) => {
          const r = el.getBoundingClientRect()
          return el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
        }),
      ).resolves.toBe(true)
    }
    await page.getByRole('button', { name: 'Drive', exact: true }).tap()
    await expect(look).toBeHidden()
    await page.setViewportSize({ width: 844, height: 390 })
    for (const s of ['#map', '#home', '#modes', '#stick', '#gas', '#brake'])
      await expect(page.locator(s)).toBeInViewport({ ratio: 1 })
  })
})

test('street photos compare a local image, preserve the ride and allow a walk from the map', async ({
  page,
  baseURL,
}) => {
  const exterior: string[] = [],
    errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('request', (r) => {
    if (/^https?:/.test(r.url()) && !r.url().startsWith(baseURL!)) exterior.push(r.url())
  })
  await page.goto('./', { waitUntil: 'commit' })
  await expect(page.locator('#hud')).toBeVisible()
  const distance = await page.locator('#marker span').textContent()
  await page.keyboard.press('v')
  await expect(page.locator('#viewTitle')).toHaveText('Absolute World')
  await expect(page.locator('#streetImage')).toBeVisible()
  await expect(page.locator('#game')).toBeVisible()
  await page.keyboard.press('ArrowLeft')
  await expect(page.locator('#viewTitle')).toHaveText('Kariya Park')
  await page.locator('#next').click()
  await page.locator('[data-layout="photo"]').click()
  await expect(page.locator('#game')).not.toBeVisible()
  await expect(page.locator('#streetImage')).toHaveAttribute('src', './photos/absolute.jpg')
  await expect(page.locator('#source')).toContainText('Sarbjit Bahga')
  await page.locator('[data-layout="model"]').click()
  await expect(page.locator('#game')).toBeVisible()
  await expect(page.locator('#streetImage')).not.toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('#marker span')).toHaveText(distance!)
  await expect(page.getByRole('button', { name: 'Drive', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await expect(page.locator('#count')).toHaveText('0')
  await page.keyboard.press('m')
  await page
    .getByRole('dialog')
    .getByRole('button', { name: /Square One/ })
    .click()
  await page.locator('#viewPlace').click()
  await expect(page.locator('#panorama')).toHaveAttribute('href', /google.com\/maps\/@.*map_action=pano/)
  await expect(page.locator('#viewTitle')).toContainText('Entrance 3')
  await expect(page.locator('#streetImage')).toBeVisible()
  await page.locator('#walkHere').click()
  await expect(page.getByRole('button', { name: 'Walk', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await expect(page.locator('#camera')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('#location')).toContainText('Square One')
  expect(errors).toEqual([])
  expect(exterior).toEqual([])
})
