import { Page } from '@playwright/test';
import { USERS, CHECKOUT_INFO, UserKey } from '../data/test-data';
import type { CheckoutInfoKey } from '../data/test-data';

/**
 * Navigates to the login page and signs in with the given user account.
 * Defaults to the standard (non-restricted) user.
 */
export async function loginAs(page: Page, user: UserKey = 'standard'): Promise<void> {
  const { username, password } = USERS[user];
  await page.goto('/');
  await page.fill('[data-test="username"]', username);
  await page.fill('[data-test="password"]', password);
  await page.click('[data-test="login-button"]');
}

/**
 * Adds one or more products to the cart by their display name.
 * The page must already be on the inventory screen.
 */
export async function addItemsToCart(page: Page, itemNames: string[]): Promise<void> {
  for (const name of itemNames) {
    const product = page.locator('.inventory_item').filter({ hasText: name });
    await product.locator('button[id^="add"]').click();
  }
}

/**
 * Completes the full checkout flow from the cart page through to order confirmation.
 * Accepts an optional checkout info key that maps to a preset data set.
 */
export async function completeCheckout(
  page: Page,
  infoKey: CheckoutInfoKey = 'valid',
): Promise<void> {
  const info = CHECKOUT_INFO[infoKey];
  await page.click('[data-test="checkout"]');
  await page.fill('[data-test="firstName"]', info.firstName);
  await page.fill('[data-test="lastName"]',  info.lastName);
  await page.fill('[data-test="postalCode"]', info.postalCode);
  await page.click('[data-test="continue"]');
  await page.click('[data-test="finish"]');
}

/**
 * Returns a random integer between min and max (inclusive).
 */
export function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
