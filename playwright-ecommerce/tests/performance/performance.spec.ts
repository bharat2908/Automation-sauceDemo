import { test, expect } from '../../utils/fixtures';
import { loginAs } from '../../utils/helpers';

test.describe('⚡ Performance', () => {
  test('@health TC-PERF-001: Login page loads within 5s', async ({ page }) => {
    const start = Date.now();
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    expect(Date.now() - start).toBeLessThan(5000);
  });

  test('@health TC-PERF-002: Inventory page loads within 5s after login', async ({ page }) => {
    await page.goto('/');
    await page.fill('[data-test="username"]', 'standard_user');
    await page.fill('[data-test="password"]', 'secret_sauce');
    const start = Date.now();
    await page.click('[data-test="login-button"]');
    await page.waitForURL('**/inventory.html');
    expect(Date.now() - start).toBeLessThan(5000);
  });

  test('@health TC-PERF-003: Cart page loads within 3s', async ({ page }) => {
    await loginAs(page);
    const start = Date.now();
    await page.goto('/cart.html');
    await page.waitForLoadState('domcontentloaded');
    expect(Date.now() - start).toBeLessThan(3000);
  });

  test('@regression TC-PERF-004: All product images load without errors', async ({ page }) => {
    await loginAs(page);
    await page.waitForURL('**/inventory.html');
    const images = page.locator('.inventory_item_img img');
    const count  = await images.count();
    for (let i = 0; i < count; i++) {
      const naturalWidth = await images.nth(i).evaluate(
        (img: HTMLImageElement) => img.naturalWidth,
      );
      expect(naturalWidth).toBeGreaterThan(0);
    }
  });

  test('@regression TC-PERF-005: No console errors on inventory page', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', msg => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    await loginAs(page);
    await page.waitForURL('**/inventory.html');
    await page.waitForLoadState('networkidle');
    const critical = errors.filter(e => !e.includes('favicon'));
    expect(critical).toHaveLength(0);
  });
});
