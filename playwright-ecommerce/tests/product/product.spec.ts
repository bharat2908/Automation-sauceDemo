import { test, expect } from '../../utils/fixtures';
import { USERS, PRODUCTS } from '../../data/test-data';
import { loginAs } from '../../utils/helpers';

test.describe('📦 Product Catalog', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page);
    await page.waitForURL('**/inventory.html');
  });

  test.describe('Product Listing', () => {
    test('@smoke @health TC-PROD-001: Inventory shows 6 products', async ({ page }) => {
      const items = page.locator('.inventory_item');
      await expect(items).toHaveCount(6);
    });

    test('@regression TC-PROD-002: All products have names', async ({ page }) => {
      const names = page.locator('.inventory_item_name');
      const count = await names.count();
      for (let i = 0; i < count; i++) {
        const name = await names.nth(i).textContent();
        expect(name?.trim()).not.toBe('');
      }
    });

    test('@regression TC-PROD-003: All products have prices', async ({ page }) => {
      const prices = page.locator('.inventory_item_price');
      const count = await prices.count();
      for (let i = 0; i < count; i++) {
        const price = await prices.nth(i).textContent();
        expect(price).toMatch(/^\$\d+\.\d{2}$/);
      }
    });

    test('@regression TC-PROD-004: All products have images', async ({ page }) => {
      const images = page.locator('.inventory_item_img img');
      const count = await images.count();
      expect(count).toBe(6);
      for (let i = 0; i < count; i++) {
        await expect(images.nth(i)).toBeVisible();
      }
    });

    test('@regression TC-PROD-005: All products have descriptions', async ({ page }) => {
      const descs = page.locator('.inventory_item_desc');
      const count = await descs.count();
      for (let i = 0; i < count; i++) {
        const text = await descs.nth(i).textContent();
        expect(text?.trim()).not.toBe('');
      }
    });

    test('@regression TC-PROD-006: All products have Add to Cart buttons', async ({ page }) => {
      const buttons = page.locator('button[id^="add"]');
      await expect(buttons).toHaveCount(6);
    });
  });

  test.describe('Sorting', () => {
    test('@smoke @health TC-PROD-007: Sort A-Z works correctly', async ({ page, inventoryPage }) => {
      await inventoryPage.sortBy('az');
      const names = await inventoryPage.getProductNames();
      const sorted = [...names].sort();
      expect(names).toEqual(sorted);
    });

    test('@regression TC-PROD-008: Sort Z-A works correctly', async ({ page, inventoryPage }) => {
      await inventoryPage.sortBy('za');
      const names = await inventoryPage.getProductNames();
      const sorted = [...names].sort().reverse();
      expect(names).toEqual(sorted);
    });

    test('@regression TC-PROD-009: Sort price low-high works', async ({ page, inventoryPage }) => {
      await inventoryPage.sortBy('lohi');
      const prices = await inventoryPage.getProductPrices();
      for (let i = 1; i < prices.length; i++) {
        expect(prices[i]).toBeGreaterThanOrEqual(prices[i - 1]);
      }
    });

    test('@regression TC-PROD-010: Sort price high-low works', async ({ page, inventoryPage }) => {
      await inventoryPage.sortBy('hilo');
      const prices = await inventoryPage.getProductPrices();
      for (let i = 1; i < prices.length; i++) {
        expect(prices[i]).toBeLessThanOrEqual(prices[i - 1]);
      }
    });

    test('@regression TC-PROD-011: Sort dropdown has 4 options', async ({ page }) => {
      const options = page.locator('[data-test="product-sort-container"] option');
      await expect(options).toHaveCount(4);
    });

    test('@regression TC-PROD-012: Default sort is Name A-Z', async ({ page }) => {
      const dropdown = page.locator('[data-test="product-sort-container"]');
      await expect(dropdown).toHaveValue('az');
    });
  });

  test.describe('Product Detail', () => {
    test('@smoke TC-PROD-013: Click product name opens detail page', async ({ page }) => {
      await page.locator('.inventory_item_name').first().click();
      await expect(page).toHaveURL(/inventory-item\.html/);
    });

    test('@regression TC-PROD-014: Product detail shows name', async ({ page, inventoryPage, productDetailPage }) => {
      await inventoryPage.openProduct(PRODUCTS.backpack);
      await productDetailPage.expectProductDetail(PRODUCTS.backpack);
    });

    test('@regression TC-PROD-015: Product detail shows price', async ({ page, inventoryPage, productDetailPage }) => {
      await inventoryPage.openProduct(PRODUCTS.backpack);
      await expect(productDetailPage.productPrice).toBeVisible();
      const price = await productDetailPage.productPrice.textContent();
      expect(price).toMatch(/\$\d+\.\d{2}/);
    });

    test('@regression TC-PROD-016: Product detail shows description', async ({ page, inventoryPage, productDetailPage }) => {
      await inventoryPage.openProduct(PRODUCTS.backpack);
      await expect(productDetailPage.productDescription).not.toBeEmpty();
    });

    test('@regression TC-PROD-017: Product detail shows image', async ({ page, inventoryPage, productDetailPage }) => {
      await inventoryPage.openProduct(PRODUCTS.backpack);
      await expect(productDetailPage.productImage).toBeVisible();
    });

    test('@regression TC-PROD-018: Add to cart from detail page works', async ({ page, inventoryPage, productDetailPage }) => {
      await inventoryPage.openProduct(PRODUCTS.backpack);
      await productDetailPage.addToCart();
      await expect(page.locator('.shopping_cart_badge')).toHaveText('1');
    });

    test('@regression TC-PROD-019: Back button returns to inventory', async ({ page, inventoryPage, productDetailPage }) => {
      await inventoryPage.openProduct(PRODUCTS.backpack);
      await productDetailPage.goBack();
      await expect(page).toHaveURL(/inventory\.html/);
    });

    test('@regression TC-PROD-020: After add, button changes to Remove on detail', async ({ page, inventoryPage, productDetailPage }) => {
      await inventoryPage.openProduct(PRODUCTS.backpack);
      await productDetailPage.addToCart();
      await expect(productDetailPage.removeButton).toBeVisible();
    });

    test('@regression TC-PROD-021: Click product image opens detail page', async ({ page }) => {
      await page.locator('.inventory_item_img').first().click();
      await expect(page).toHaveURL(/inventory-item\.html/);
    });
  });

  test.describe('Navigation & Burger Menu', () => {
    test('@smoke TC-PROD-022: Burger menu opens', async ({ page, inventoryPage }) => {
      await inventoryPage.openBurgerMenu();
      await expect(page.locator('.bm-menu-wrap')).toBeVisible();
    });

    test('@regression TC-PROD-023: Burger menu has all items', async ({ page, inventoryPage }) => {
      await inventoryPage.openBurgerMenu();
      await expect(page.locator('#inventory_sidebar_link')).toBeVisible();
      await expect(page.locator('#about_sidebar_link')).toBeVisible();
      await expect(page.locator('#logout_sidebar_link')).toBeVisible();
      await expect(page.locator('#reset_sidebar_link')).toBeVisible();
    });

    test('@regression TC-PROD-024: All Items link navigates to inventory', async ({ page, inventoryPage }) => {
      await inventoryPage.openBurgerMenu();
      await page.locator('#inventory_sidebar_link').click();
      await expect(page).toHaveURL(/inventory\.html/);
    });

    test('@regression TC-PROD-025: Menu can be closed with X button', async ({ page, inventoryPage }) => {
      await inventoryPage.openBurgerMenu();
      await page.locator('#react-burger-cross-btn').click();
      await expect(page.locator('.bm-menu-wrap')).not.toBeVisible();
    });
  });
});
