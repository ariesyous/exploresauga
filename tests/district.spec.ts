import { expect, test } from '@playwright/test'

test('start at the MiWay platform, tour the fare hall and walk to the new landmarks', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('./?visit=terminal', { waitUntil: 'commit' })
  await expect(page.locator('#hud')).toBeVisible()
  await expect(page.locator('#total')).toHaveText('10')
  await expect(page.locator('#location')).toContainText('City Centre Transit Terminal')
  await expect(page.getByRole('button', { name: 'Walk', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await page.keyboard.press('m')
  await page.locator('.place').filter({ hasText: 'City Centre Transit Terminal' }).click()
  await page.locator('#viewPlace').click()
  await expect(page.locator('#streetImage')).toHaveAttribute('src', './photos/terminal.jpg')
  await page.locator('#next').click()
  await expect(page.locator('#streetImage')).toHaveAttribute('src', './photos/concourse.jpg')
  await expect(page.locator('#streetImage')).toBeVisible()
  await page.locator('#walkHere').click()
  for (const name of ['Sheridan College', 'Cineplex Cinemas', 'Mississauga Executive Centre']) {
    await page.keyboard.press('m')
    await page.locator('.place').filter({ hasText: name }).click()
    await page.locator('#visitPlace').click()
    await expect(page.locator('#location')).toContainText(name)
  }
  expect(errors).toEqual([])
})
