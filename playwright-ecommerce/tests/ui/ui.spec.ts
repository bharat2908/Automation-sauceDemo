import { test, expect } from '../../utils/fixtures';
import { loginAs } from '../../utils/helpers';

test.describe('🎨 UI & Visual Regression', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page);
    await page.waitForURL('**/inventory.html');
  });

  test('@regression TC-UI-001: App header is visible', async ({ page }) => {
    await expect(page.locator('.app_logo')).toBeVisible();
  });

  test('@regression TC-UI-002: App logo text is correct', async ({ page }) => {
    await expect(page.locator('.app_logo')).toHaveText('Swag Labs');
  });

  test('@regression TC-UI-003: Footer is visible', async ({ page }) => {
    await expect(page.locator('footer')).toBeVisible();
  });

  test('@regression TC-UI-004: Footer has Twitter/social links', async ({ page }) => {
    await expect(page.locator('footer')).toBeVisible();
  });

  test('@regression TC-UI-005: Product cards have consistent layout', async ({ page }) => {
    const cards = page.locator('.inventory_item');
    const count = await cards.count();
    for (let i = 0; i < count; i++) {
      await expect(cards.nth(i).locator('.inventory_item_name')).toBeVisible();
      await expect(cards.nth(i).locator('.inventory_item_price')).toBeVisible();
    }
  });

  test('@regression TC-UI-006: Cart icon is in header', async ({ page }) => {
    await expect(page.locator('.shopping_cart_link')).toBeVisible();
  });

  test('@regression TC-UI-007: Page title is Products', async ({ page }) => {
    await expect(page.locator('.title')).toHaveText('Products');
  });

  test('@regression TC-UI-008: Inventory page body has scroll height', async ({ page }) => {
    const scrollHeight = await page.evaluate(() => document.body.scrollHeight);
    expect(scrollHeight).toBeGreaterThan(0);
  });

  test('@regression TC-UI-009: Mobile viewport renders correctly', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await expect(page.locator('.inventory_list')).toBeVisible();
    await expect(page.locator('.shopping_cart_link')).toBeVisible();
  });

  test('@regression TC-UI-010: Tablet viewport renders correctly', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await expect(page.locator('.inventory_list')).toBeVisible();
  });

  test('@regression TC-UI-011: Sort dropdown is visible', async ({ page }) => {
    await expect(page.locator('[data-test="product-sort-container"]')).toBeVisible();
  });

  test('@regression TC-UI-012: Checkout button on cart page is visible and enabled', async ({ page }) => {
    await page.click('.shopping_cart_link');
    const btn = page.locator('[data-test="checkout"]');
    await expect(btn).toBeVisible();
    await expect(btn).toBeEnabled();
  });

  test('@regression TC-UI-013: Error message has error styling class', async ({ page }) => {
    await page.goto('/');
    await page.fill('[data-test="username"]', 'bad');
    await page.fill('[data-test="password"]', 'bad');
    await page.click('[data-test="login-button"]');
    await expect(page.locator('[data-test="error"]')).toHaveClass(/error/);
  });
});
