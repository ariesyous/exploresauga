import { defineConfig } from '@playwright/test'

const live = process.env.TEST_PAGES === 'true'
const preview = 'http://127.0.0.1:4173/exploresauga/'

export default defineConfig({
  testDir: './tests',
  testMatch: '*.spec.ts',
  timeout: 420_000,
  expect: { timeout: 80_000 },
  // One reference picture per view. They come from the pinned Chromium with
  // software rendering, which draws the same on every computer.
  snapshotPathTemplate: '{testDir}/views/{arg}{ext}',
  workers: 1,
  webServer: live
    ? undefined
    : {
        command:
          'npm run preview -- --base=/exploresauga/ --host 127.0.0.1 --port 4173 --strictPort --bypass-lock',
        url: preview,
      },
  use: {
    baseURL: live ? 'https://ariesyous.github.io/exploresauga/' : preview,
    navigationTimeout: 35000,
    viewport: { width: 960, height: 640 },
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        browserName: 'chromium',
        launchOptions: {
          executablePath: process.env.CHROMIUM_PATH,
          args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
        },
      },
    },
    {
      name: 'firefox',
      use: {
        browserName: 'firefox',
        launchOptions: {
          firefoxUserPrefs: { 'webgl.force-enabled': true, 'webgl.disabled': false },
        },
      },
    },
    { name: 'webkit', use: { browserName: 'webkit' } },
  ],
})
