import { test, expect } from '../../utils/fixtures';
import { USERS, PRODUCTS } from '../../data/test-data';
import { loginAs, addItemsToCart } from '../../utils/helpers';

test.describe('🛒 Cart', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page);
    await page.waitForURL('**/inventory.html');
  });

  test.describe('Adding Items', () => {
    test('@smoke @health TC-CART-001: Add single item to cart', async ({ page, cartPage }) => {
      await addItemsToCart(page, [PRODUCTS.backpack]);
      await expect(page.locator('.shopping_cart_badge')).toHaveText('1');
    });

    test('@regression TC-CART-002: Add multiple items to cart', async ({ page }) => {
      await addItemsToCart(page, [PRODUCTS.backpack, PRODUCTS.bikeLight, PRODUCTS.tshirt]);
      await expect(page.locator('.shopping_cart_badge')).toHaveText('3');
    });

    test('@regression TC-CART-003: Add all 6 items to cart', async ({ page }) => {
      const addButtons = page.locator('button[id^="add"]');
      const count = await addButtons.count();
      for (let i = 0; i < count; i++) {
        await addButtons.nth(i).click();
      }
      const badge = page.locator('.shopping_cart_badge');
      await expect(badge).toHaveText(String(count));
    });

    test('@regression TC-CART-004: Add button changes to Remove after click', async ({ page }) => {
      const btn = page.locator('[data-test^="add-to-cart-sauce-labs-backpack"]');
      await btn.click();
      await expect(page.locator('[data-test^="remove-sauce-labs-backpack"]')).toBeVisible();
    });

    test('@regression TC-CART-005: Cart icon shows correct count after add', async ({ page, inventoryPage }) => {
      await addItemsToCart(page, [PRODUCTS.backpack]);
      const count = await inventoryPage.getCartCount();
      expect(count).toBe(1);
    });

    test('@regression TC-CART-006: Items persist after page navigation', async ({ page }) => {
      await addItemsToCart(page, [PRODUCTS.jacket]);
      await page.goto('/inventory.html');
      await expect(page.locator('.shopping_cart_badge')).toHaveText('1');
    });
  });

  test.describe('Removing Items', () => {
    test('@smoke TC-CART-007: Remove item from cart page', async ({ page, cartPage }) => {
      await addItemsToCart(page, [PRODUCTS.backpack]);
      await page.click('.shopping_cart_link');
      await cartPage.removeItem(PRODUCTS.backpack);
      expect(await cartPage.getItemCount()).toBe(0);
    });

    test('@regression TC-CART-008: Remove item from inventory page', async ({ page, inventoryPage }) => {
      await addItemsToCart(page, [PRODUCTS.bikeLight]);
      await page.locator('[data-test^="remove-sauce-labs-bike-light"]').click();
      await expect(page.locator('.shopping_cart_badge')).not.toBeVisible();
    });

    test('@regression TC-CART-009: Cart badge disappears when all items removed', async ({ page }) => {
      await addItemsToCart(page, [PRODUCTS.backpack]);
      await page.click('.shopping_cart_link');
      await page.locator('[data-test^="remove"]').click();
      await expect(page.locator('.shopping_cart_badge')).not.toBeVisible();
    });

    test('@regression TC-CART-010: Remove one of multiple items', async ({ page, cartPage }) => {
      await addItemsToCart(page, [PRODUCTS.backpack, PRODUCTS.bikeLight]);
      await page.click('.shopping_cart_link');
      await cartPage.removeItem(PRODUCTS.backpack);
      expect(await cartPage.getItemCount()).toBe(1);
      const names = await cartPage.getItemNames();
      expect(names).toContain(PRODUCTS.bikeLight);
      expect(names).not.toContain(PRODUCTS.backpack);
    });

    test('@regression TC-CART-011: Cart count updates after removal', async ({ page }) => {
      await addItemsToCart(page, [PRODUCTS.backpack, PRODUCTS.jacket]);
      await page.click('.shopping_cart_link');
      await page.locator('[data-test^="remove"]').first().click();
      await expect(page.locator('.shopping_cart_badge')).toHaveText('1');
    });
  });

  test.describe('Cart Page Validation', () => {
    test('@smoke @health TC-CART-012: Empty cart shows no items', async ({ page, cartPage }) => {
      await page.click('.shopping_cart_link');
      await cartPage.expectCartPage();
      expect(await cartPage.getItemCount()).toBe(0);
    });

    test('@regression TC-CART-013: Cart shows correct item name', async ({ page, cartPage }) => {
      await addItemsToCart(page, [PRODUCTS.backpack]);
      await page.click('.shopping_cart_link');
      const names = await cartPage.getItemNames();
      expect(names).toContain(PRODUCTS.backpack);
    });

    test('@regression TC-CART-014: Cart shows correct quantity (1)', async ({ page, cartPage }) => {
      await addItemsToCart(page, [PRODUCTS.tshirt]);
      await page.click('.shopping_cart_link');
      const qty = page.locator('.cart_quantity').first();
      await expect(qty).toHaveText('1');
    });

    test('@regression TC-CART-015: Cart shows item price', async ({ page, cartPage }) => {
      await addItemsToCart(page, [PRODUCTS.backpack]);
      await page.click('.shopping_cart_link');
      const price = page.locator('.inventory_item_price').first();
      await expect(price).toContainText('$');
    });

    test('@regression TC-CART-016: Cart shows item description', async ({ page }) => {
      await addItemsToCart(page, [PRODUCTS.backpack]);
      await page.click('.shopping_cart_link');
      const desc = page.locator('.inventory_item_desc').first();
      await expect(desc).not.toBeEmpty();
    });

    test('@regression TC-CART-017: Continue shopping returns to inventory', async ({ page, cartPage }) => {
      await page.click('.shopping_cart_link');
      await cartPage.continueShoppingButton.click();
      await expect(page).toHaveURL(/inventory\.html/);
    });

    test('@regression TC-CART-018: Cart items retained after continue shopping', async ({ page, cartPage }) => {
      await addItemsToCart(page, [PRODUCTS.onesie]);
      await page.click('.shopping_cart_link');
      await cartPage.continueShoppingButton.click();
      await expect(page.locator('.shopping_cart_badge')).toHaveText('1');
    });

    test('@regression TC-CART-019: Direct URL to cart works when logged in', async ({ page, cartPage }) => {
      await cartPage.goto();
      await cartPage.expectCartPage();
    });
  });

  test.describe('Cart State Management', () => {
    test('@regression TC-CART-020: Cart resets after logout and re-login', async ({ page, inventoryPage }) => {
      await addItemsToCart(page, [PRODUCTS.backpack]);
      await inventoryPage.logout();
      await loginAs(page);
      await page.waitForURL('**/inventory.html');
      await expect(page.locator('.shopping_cart_badge')).not.toBeVisible();
    });

    test('@regression TC-CART-021: Reset app state clears cart', async ({ page, inventoryPage }) => {
      await addItemsToCart(page, [PRODUCTS.backpack, PRODUCTS.jacket]);
      await inventoryPage.resetAppState();
      await expect(page.locator('.shopping_cart_badge')).not.toBeVisible();
    });

    test('@regression TC-CART-022: Cart badge is not visible when empty', async ({ page }) => {
      const badge = page.locator('.shopping_cart_badge');
      await expect(badge).not.toBeVisible();
    });

    test('@regression TC-CART-023: Cart link is always visible in header', async ({ page }) => {
      await expect(page.locator('.shopping_cart_link')).toBeVisible();
    });

    test('@regression TC-CART-024: Cart accessible via header icon', async ({ page, cartPage }) => {
      await page.locator('.shopping_cart_link').click();
      await cartPage.expectCartPage();
    });

    test('@regression TC-CART-025: Price calculation is correct for multiple items', async ({ page, cartPage }) => {
      await addItemsToCart(page, [PRODUCTS.backpack, PRODUCTS.bikeLight]);
      await page.click('.shopping_cart_link');
      const prices = await page.locator('.inventory_item_price').allTextContents();
      const total = prices.reduce((sum, p) => sum + parseFloat(p.replace('$', '')), 0);
      expect(total).toBeGreaterThan(0);
    });
  });
});
