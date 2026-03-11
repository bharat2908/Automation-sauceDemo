import { test, expect } from '../../utils/fixtures';
import { loginAs, addItemsToCart } from '../../utils/helpers';
import { PRODUCTS, CHECKOUT_INFO } from '../../data/test-data';

test.describe('🔄 End-to-End Flows', () => {
  test('@smoke @health TC-E2E-001: Complete happy path — single item', async ({ page }) => {
    await page.goto('/');
    await page.fill('[data-test="username"]', 'standard_user');
    await page.fill('[data-test="password"]', 'secret_sauce');
    await page.click('[data-test="login-button"]');
    await page.waitForURL('**/inventory.html');

    await page.locator('[data-test^="add-to-cart-sauce-labs-backpack"]').click();
    await page.click('.shopping_cart_link');

    await page.click('[data-test="checkout"]');
    await page.fill('[data-test="firstName"]', CHECKOUT_INFO.valid.firstName);
    await page.fill('[data-test="lastName"]',  CHECKOUT_INFO.valid.lastName);
    await page.fill('[data-test="postalCode"]', CHECKOUT_INFO.valid.postalCode);
    await page.click('[data-test="continue"]');
    await page.click('[data-test="finish"]');

    await expect(page.locator('[data-test="complete-header"]')).toHaveText('Thank you for your order!');
  });

  test('@smoke @health TC-E2E-002: Complete happy path — multiple items', async ({ page }) => {
    await loginAs(page);
    await page.waitForURL('**/inventory.html');

    await addItemsToCart(page, [PRODUCTS.backpack, PRODUCTS.bikeLight, PRODUCTS.jacket]);
    await page.click('.shopping_cart_link');
    expect(await page.locator('.cart_item').count()).toBe(3);

    await page.click('[data-test="checkout"]');
    await page.fill('[data-test="firstName"]', 'Jane');
    await page.fill('[data-test="lastName"]',  'Doe');
    await page.fill('[data-test="postalCode"]', '90210');
    await page.click('[data-test="continue"]');

    const subtotalText = await page.locator('.summary_subtotal_label').textContent();
    expect(parseFloat(subtotalText!.replace(/[^0-9.]/g, ''))).toBeGreaterThan(0);

    await page.click('[data-test="finish"]');
    await expect(page.locator('[data-test="complete-header"]')).toBeVisible();
  });

  test('@regression TC-E2E-003: Remove item in cart then proceed to checkout', async ({ page }) => {
    await loginAs(page);
    await page.waitForURL('**/inventory.html');

    await addItemsToCart(page, [PRODUCTS.backpack, PRODUCTS.bikeLight]);
    await page.click('.shopping_cart_link');

    await page.locator('[data-test^="remove"]').first().click();
    expect(await page.locator('.cart_item').count()).toBe(1);

    await page.click('[data-test="checkout"]');
    await expect(page).toHaveURL(/checkout-step-one\.html/);
  });

  test('@regression TC-E2E-004: Sort by price then add cheapest item and checkout', async ({ page }) => {
    await loginAs(page);
    await page.waitForURL('**/inventory.html');

    await page.selectOption('[data-test="product-sort-container"]', 'lohi');
    await page.locator('[data-test^="add"]').first().click();

    await page.click('.shopping_cart_link');
    await page.click('[data-test="checkout"]');
    await page.fill('[data-test="firstName"]', 'Sort');
    await page.fill('[data-test="lastName"]',  'Test');
    await page.fill('[data-test="postalCode"]', '11111');
    await page.click('[data-test="continue"]');
    await page.click('[data-test="finish"]');

    await expect(page.locator('[data-test="complete-header"]')).toBeVisible();
  });

  test('@regression TC-E2E-005: Login → product detail → add to cart → checkout', async ({ page }) => {
    await loginAs(page);
    await page.waitForURL('**/inventory.html');

    await page.locator('.inventory_item_name').filter({ hasText: PRODUCTS.backpack }).click();
    await expect(page).toHaveURL(/inventory-item\.html/);

    await page.locator('[data-test^="add-to-cart"]').click();
    await expect(page.locator('.shopping_cart_badge')).toHaveText('1');

    await page.click('.shopping_cart_link');
    await expect(page).toHaveURL(/cart\.html/);

    await page.click('[data-test="checkout"]');
    await page.fill('[data-test="firstName"]', 'Detail');
    await page.fill('[data-test="lastName"]',  'Flow');
    await page.fill('[data-test="postalCode"]', '55555');
    await page.click('[data-test="continue"]');
    await page.click('[data-test="finish"]');

    await expect(page.locator('[data-test="complete-header"]')).toBeVisible();
  });
});
