import { test as base, Page } from '@playwright/test';
import {
  LoginPage,
  InventoryPage,
  ProductDetailPage,
  CartPage,
  CheckoutInfoPage,
  CheckoutOverviewPage,
  OrderConfirmationPage,
} from '../pages';

// ─── Fixture Type Declarations ────────────────────────────────────────────────
type PageFixtures = {
  loginPage             : LoginPage;
  inventoryPage         : InventoryPage;
  productDetailPage     : ProductDetailPage;
  cartPage              : CartPage;
  checkoutInfoPage      : CheckoutInfoPage;
  checkoutOverviewPage  : CheckoutOverviewPage;
  orderConfirmationPage : OrderConfirmationPage;
  /** A browser page that is already authenticated as the standard user. */
  authenticatedPage     : Page;
};

// ─── Extended test with injected page-object fixtures ────────────────────────
export const test = base.extend<PageFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  inventoryPage: async ({ page }, use) => {
    await use(new InventoryPage(page));
  },

  productDetailPage: async ({ page }, use) => {
    await use(new ProductDetailPage(page));
  },

  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },

  checkoutInfoPage: async ({ page }, use) => {
    await use(new CheckoutInfoPage(page));
  },

  checkoutOverviewPage: async ({ page }, use) => {
    await use(new CheckoutOverviewPage(page));
  },

  orderConfirmationPage: async ({ page }, use) => {
    await use(new OrderConfirmationPage(page));
  },

  authenticatedPage: async ({ browser }, use) => {
    const context = await browser.newContext({
      storageState: './fixtures/auth-standard.json',
    });
    const page = await context.newPage();
    await page.goto('/inventory.html');
    await use(page);
    await context.close();
  },
});

export { expect } from '@playwright/test';
