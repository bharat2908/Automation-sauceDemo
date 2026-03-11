import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';
import * as os from 'os';
dotenv.config();

const IS_BROWSERSTACK = process.env.BROWSERSTACK === 'true';
const IS_CI = !!process.env.CI;

// BrowserStack CDP endpoint builder
const getBrowserStackWsEndpoint = (caps: Record<string, unknown>) =>
  `wss://cdp.browserstack.com/playwright?caps=${encodeURIComponent(JSON.stringify(caps))}`;

const browserStackProjects = [
  {
    name: 'bs-chrome-windows',
    use: {
      connectOptions: {
        wsEndpoint: getBrowserStackWsEndpoint({
          browser: 'chrome',
          browser_version: 'latest',
          os: 'Windows',
          os_version: '11',
          'browserstack.username': process.env.BROWSERSTACK_USERNAME,
          'browserstack.accessKey': process.env.BROWSERSTACK_ACCESS_KEY,
          project: 'PlaywrightEcommerce',
          build: `Build-${new Date().toISOString().split('T')[0]}`,
          name: 'Chrome Windows 11',
          'browserstack.debug': true,
          'browserstack.networkLogs': true,
        }),
      },
    },
  },
  {
    name: 'bs-safari-mac',
    use: {
      connectOptions: {
        wsEndpoint: getBrowserStackWsEndpoint({
          browser: 'playwright-webkit',
          browser_version: 'latest',
          os: 'OS X',
          os_version: 'Sonoma',
          'browserstack.username': process.env.BROWSERSTACK_USERNAME,
          'browserstack.accessKey': process.env.BROWSERSTACK_ACCESS_KEY,
          project: 'PlaywrightEcommerce',
          build: `Build-${new Date().toISOString().split('T')[0]}`,
          name: 'Safari macOS Sonoma',
        }),
      },
    },
  },
  {
    name: 'bs-firefox-windows',
    use: {
      connectOptions: {
        wsEndpoint: getBrowserStackWsEndpoint({
          browser: 'playwright-firefox',
          browser_version: 'latest',
          os: 'Windows',
          os_version: '11',
          'browserstack.username': process.env.BROWSERSTACK_USERNAME,
          'browserstack.accessKey': process.env.BROWSERSTACK_ACCESS_KEY,
          project: 'PlaywrightEcommerce',
          build: `Build-${new Date().toISOString().split('T')[0]}`,
          name: 'Firefox Windows 11',
        }),
      },
    },
  },
];

const localProjects = [
  {
    name: 'chromium',
    use: { ...devices['Desktop Chrome'] },
  },
 /*  {
    name: 'firefox',
    use: { ...devices['Desktop Firefox'] },
  },
  {
    name: 'webkit',
    use: { ...devices['Desktop Safari'] },
  },
  {
    name: 'mobile-chrome',
    use: { ...devices['Pixel 5'] },
  },
  {
    name: 'mobile-safari',
    use: { ...devices['iPhone 13'] },
  }, */
];

export default defineConfig({
  testDir: './tests',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  forbidOnly: IS_CI,
  retries: IS_CI ? 2 : 1,
  workers: IS_CI ? 4 : IS_BROWSERSTACK ? 3 : 4,
  maxFailures: IS_CI ? 20 : undefined,

  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['json', { outputFile: 'test-results/results.json' }],
    ['junit', { outputFile: 'test-results/junit.xml' }],
    // ...(process.env.ALLURE ? [['allure-playwright'] as [string]] : -[]),
    [
      'allure-playwright',
      {
        resultsDir: 'allure-results',
        detail: true,       // includes beforeEach/afterEach steps
        suiteTitle: true,   // uses test title instead of file path
        environmentInfo: {
          os_platform: process.platform,
          os_release: process.release.name,
          node_version: process.version,
          base_url: process.env.BASE_URL ?? 'https://www.saucedemo.com',
        },
      },
    ],
  ],

  use: {
    baseURL: process.env.BASE_URL || 'https://www.saucedemo.com',
    trace: IS_CI ? 'on-first-retry' : 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: IS_CI ? 'retain-on-failure' : 'off',
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
    
    // Anti-bot / stealth settings
    extraHTTPHeaders: {
      'Accept-Language': 'en-US,en;q=0.9',
    },
    
    // Viewport
    viewport: { width: 1280, height: 720 },
    
    // Ignore HTTPS errors in staging
    ignoreHTTPSErrors: process.env.ENV === 'staging',
  },

  projects: IS_BROWSERSTACK ? browserStackProjects : localProjects,

  globalSetup: './config/global-setup.ts',
  globalTeardown: './config/global-teardown.ts',

  // Shared storage state for authenticated sessions
  // projects can reference './fixtures/auth.json' for pre-authenticated state
});
