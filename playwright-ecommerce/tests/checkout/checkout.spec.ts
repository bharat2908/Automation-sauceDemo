import { test, expect } from '../../utils/fixtures';
import { USERS, PRODUCTS, CHECKOUT_INFO } from '../../data/test-data';
import { loginAs, addItemsToCart, completeCheckout } from '../../utils/helpers';

test.describe('💳 Checkout', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page);
    await page.waitForURL('**/inventory.html');
    await addItemsToCart(page, [PRODUCTS.backpack]);
    await page.click('.shopping_cart_link');
  });

  test.describe('Checkout Step 1 - Customer Info', () => {
    test.beforeEach(async ({ cartPage }) => {
      await cartPage.proceedToCheckout();
    });

    test('@smoke @health TC-CHK-001: Checkout page loads correctly', async ({ page }) => {
      await expect(page).toHaveURL(/checkout-step-one\.html/);
      await expect(page.locator('[data-test="firstName"]')).toBeVisible();
    });

    test('@smoke TC-CHK-002: Valid info allows proceeding to step 2', async ({ page, checkoutInfoPage }) => {
      await checkoutInfoPage.fillInfo(
        CHECKOUT_INFO.valid.firstName,
        CHECKOUT_INFO.valid.lastName,
        CHECKOUT_INFO.valid.postalCode
      );
      await checkoutInfoPage.continue();
      await expect(page).toHaveURL(/checkout-step-two\.html/);
    });

    test('@regression TC-CHK-003: Missing first name shows error', async ({ checkoutInfoPage }) => {
      await checkoutInfoPage.fillInfo('', 'Doe', '10001');
      await checkoutInfoPage.continue();
      await checkoutInfoPage.expectError('First Name is required');
    });

    test('@regression TC-CHK-004: Missing last name shows error', async ({ checkoutInfoPage }) => {
      await checkoutInfoPage.fillInfo('John', '', '10001');
      await checkoutInfoPage.continue();
      await checkoutInfoPage.expectError('Last Name is required');
    });

    test('@regression TC-CHK-005: Missing postal code shows error', async ({ checkoutInfoPage }) => {
      await checkoutInfoPage.fillInfo('John', 'Doe', '');
      await checkoutInfoPage.continue();
      await checkoutInfoPage.expectError('Postal Code is required');
    });

    test('@regression TC-CHK-006: All fields empty shows first name error', async ({ checkoutInfoPage }) => {
      await checkoutInfoPage.continue();
      await checkoutInfoPage.expectError('First Name is required');
    });

    test('@regression TC-CHK-007: Cancel button returns to cart', async ({ page, checkoutInfoPage }) => {
      await checkoutInfoPage.cancelButton.click();
      await expect(page).toHaveURL(/cart\.html/);
    });

    test('@regression TC-CHK-008: International characters in name accepted', async ({ checkoutInfoPage, page }) => {
      await checkoutInfoPage.fillInfo(
        CHECKOUT_INFO.international.firstName,
        CHECKOUT_INFO.international.lastName,
        CHECKOUT_INFO.international.postalCode
      );
      await checkoutInfoPage.continue();
      await expect(page).toHaveURL(/checkout-step-two\.html/);
    });

    test('@regression TC-CHK-009: Alphanumeric postal code is accepted', async ({ checkoutInfoPage, page }) => {
      await checkoutInfoPage.fillInfo('Test', 'User', 'SW1A 1AA');
      await checkoutInfoPage.continue();
      await expect(page).toHaveURL(/checkout-step-two\.html/);
    });

    test('@regression TC-CHK-010: Form fields have correct labels', async ({ page }) => {
      await expect(page.locator('[data-test="firstName"]')).toHaveAttribute('placeholder', 'First Name');
      await expect(page.locator('[data-test="lastName"]')).toHaveAttribute('placeholder', 'Last Name');
      await expect(page.locator('[data-test="postalCode"]')).toHaveAttribute('placeholder', 'Zip/Postal Code');
    });
  });

  test.describe('Checkout Step 2 - Order Overview', () => {
    test.beforeEach(async ({ page, cartPage, checkoutInfoPage }) => {
      await cartPage.proceedToCheckout();
      await checkoutInfoPage.fillInfo(
        CHECKOUT_INFO.valid.firstName,
        CHECKOUT_INFO.valid.lastName,
        CHECKOUT_INFO.valid.postalCode
      );
      await checkoutInfoPage.continue();
    });

    test('@smoke @health TC-CHK-011: Overview page shows order summary', async ({ checkoutOverviewPage }) => {
      await checkoutOverviewPage.expectOverviewPage();
    });

    test('@regression TC-CHK-012: Overview shows correct item', async ({ page }) => {
      await expect(page.locator('.inventory_item_name')).toContainText(PRODUCTS.backpack);
    });

    test('@regression TC-CHK-013: Subtotal is correct', async ({ checkoutOverviewPage }) => {
      const subtotal = await checkoutOverviewPage.getSubtotal();
      expect(subtotal).toBeGreaterThan(0);
    });

    test('@regression TC-CHK-014: Tax amount is shown', async ({ page }) => {
      await expect(page.locator('.summary_tax_label')).toBeVisible();
      const taxText = await page.locator('.summary_tax_label').textContent();
      expect(parseFloat(taxText!.replace(/[^0-9.]/g, ''))).toBeGreaterThan(0);
    });

    test('@regression TC-CHK-015: Total = subtotal + tax', async ({ page, checkoutOverviewPage }) => {
      const subtotal = await checkoutOverviewPage.getSubtotal();
      const taxText = await page.locator('.summary_tax_label').textContent();
      const tax = parseFloat(taxText!.replace(/[^0-9.]/g, ''));
      const total = await checkoutOverviewPage.getTotal();
      expect(Math.abs(total - (subtotal + tax))).toBeLessThan(0.01);
    });

    test('@regression TC-CHK-016: Payment info is shown', async ({ page }) => {
      await expect(page.locator('[data-test="payment-info-value"]')).toBeVisible();
    });

    test('@regression TC-CHK-017: Shipping info is shown', async ({ page }) => {
      await expect(page.locator('[data-test="shipping-info-value"]')).toBeVisible();
    });

    test('@regression TC-CHK-018: Cancel on overview returns to inventory', async ({ page, checkoutOverviewPage }) => {
      await checkoutOverviewPage.cancelButton.click();
      await expect(page).toHaveURL(/inventory\.html/);
    });

    test('@regression TC-CHK-019: Finish button is visible and enabled', async ({ checkoutOverviewPage }) => {
      await expect(checkoutOverviewPage.finishButton).toBeVisible();
      await expect(checkoutOverviewPage.finishButton).toBeEnabled();
    });

    test('@regression TC-CHK-020: Item count label shows correct quantity', async ({ page }) => {
      const items = page.locator('.cart_item');
      expect(await items.count()).toBe(1);
    });
  });

  test.describe('Order Completion', () => {
    test('@smoke @health TC-CHK-021: Complete order shows confirmation', async ({
      page, cartPage, checkoutInfoPage, checkoutOverviewPage, orderConfirmationPage
    }) => {
      await cartPage.proceedToCheckout();
      await checkoutInfoPage.fillInfo(
        CHECKOUT_INFO.valid.firstName,
        CHECKOUT_INFO.valid.lastName,
        CHECKOUT_INFO.valid.postalCode
      );
      await checkoutInfoPage.continue();
      await checkoutOverviewPage.finish();
      await orderConfirmationPage.expectOrderComplete();
    });

    test('@smoke TC-CHK-022: Confirmation page has thank you message', async ({ page }) => {
      await completeCheckout(page);
      await expect(page.locator('[data-test="complete-header"]')).toHaveText('Thank you for your order!');
    });

    test('@regression TC-CHK-023: Confirmation page has pony express image', async ({ page }) => {
      await completeCheckout(page);
      await expect(page.locator('.pony_express')).toBeVisible();
    });

    test('@regression TC-CHK-024: Back to home after order clears cart', async ({ page }) => {
      await completeCheckout(page);
      await page.locator('[data-test="back-to-products"]').click();
      await expect(page).toHaveURL(/inventory\.html/);
      await expect(page.locator('.shopping_cart_badge')).not.toBeVisible();
    });

    test('@regression TC-CHK-025: Complete multi-item checkout flow', async ({ page, cartPage, checkoutInfoPage, checkoutOverviewPage, orderConfirmationPage }) => {
      // Add more items first
      await page.click('[data-test="continue-shopping"]');
      await addItemsToCart(page, [PRODUCTS.bikeLight, PRODUCTS.tshirt]);
      await page.click('.shopping_cart_link');

      await cartPage.proceedToCheckout();
      await checkoutInfoPage.fillInfo('Jane', 'Smith', '90210');
      await checkoutInfoPage.continue();

      const subtotal = await checkoutOverviewPage.getSubtotal();
      expect(subtotal).toBeGreaterThan(0);

      await checkoutOverviewPage.finish();
      await orderConfirmationPage.expectOrderComplete();
    });
  });
});
