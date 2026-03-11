import { chromium, FullConfig } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

async function globalSetup(config: FullConfig) {
  console.log('\n🚀 Global Setup: Initializing test environment...');

  const resultsDir = path.join(__dirname, '..', 'test-results');
  const fixturesDir = path.join(__dirname, '..', 'fixtures');
  if (!fs.existsSync(resultsDir)) {
    fs.mkdirSync(resultsDir, { recursive: true });
  }

  // ── Create authenticated session state for standard user ──
  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    await page.goto(process.env.BASE_URL || 'https://www.saucedemo.com');
    await page.fill('[data-test="username"]', process.env.STANDARD_USER || 'standard_user');
    await page.fill('[data-test="password"]', process.env.TEST_PASSWORD || 'secret_sauce');
    await page.click('[data-test="login-button"]');
    await page.waitForURL('**/inventory.html', { timeout: 15000 });

    // Save storage state (cookies + localStorage)
    await context.storageState({ path: path.join(fixturesDir, 'auth-standard.json') });
    console.log('  ✅ Standard user auth state saved');
  } catch (e) {
    console.warn('  ⚠️  Could not save auth state:', e);
  } finally {
    await browser.close();
  }

  // ── Write test run metadata ──
  const meta = {
    runId: `run-${Date.now()}`,
    startTime: new Date().toISOString(),
    environment: process.env.ENV || 'production',
    baseUrl: process.env.BASE_URL || 'https://www.saucedemo.com',
    browserstack: process.env.BROWSERSTACK === 'true',
  };

  fs.writeFileSync(
    path.join(__dirname, '..', 'test-results', 'meta.json'),
    JSON.stringify(meta, null, 2)
  );

  console.log('  ✅ Global setup complete\n');
}

export default globalSetup;
