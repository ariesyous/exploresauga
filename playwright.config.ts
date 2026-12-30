import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests',
  testMatch: '*.spec.ts',
  timeout: 120_000,
  expect: { timeout: 30_000 },
  workers: 1,
  webServer: {
    command: 'npm run preview -- --base=/exploresauga/ --host 127.0.0.1 --port 4190 --strictPort',
    url: 'http://127.0.0.1:4190/exploresauga/',
  },
  use: {
    baseURL: 'http://127.0.0.1:4190/exploresauga/',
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
