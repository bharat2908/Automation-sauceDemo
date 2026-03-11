import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './base.page';

export class CartPage extends BasePage {
  readonly cartItems: Locator;
  readonly checkoutButton: Locator;
  readonly continueShoppingButton: Locator;
  readonly cartTitle: Locator;
  readonly cartQuantities: Locator;
  readonly cartItemNames: Locator;
  readonly cartItemPrices: Locator;

  constructor(page: Page) {
    super(page);
    this.cartItems             = page.locator('.cart_item');
    this.checkoutButton        = page.locator('[data-test="checkout"]');
    this.continueShoppingButton = page.locator('[data-test="continue-shopping"]');
    this.cartTitle             = page.locator('.title');
    this.cartQuantities        = page.locator('.cart_quantity');
    this.cartItemNames         = page.locator('.inventory_item_name');
    this.cartItemPrices        = page.locator('.inventory_item_price');
  }

  async goto(): Promise<void> {
    await this.page.goto('/cart.html');
    await this.waitForPageLoad();
  }

  async expectCartPage(): Promise<void> {
    await expect(this.cartTitle).toHaveText('Your Cart');
  }

  async getItemCount(): Promise<number> {
    return this.cartItems.count();
  }

  async getItemNames(): Promise<string[]> {
    return this.cartItemNames.allTextContents();
  }

  async getTotalPrice(): Promise<number> {
    const prices = await this.cartItemPrices.allTextContents();
    return prices.reduce((sum, p) => sum + parseFloat(p.replace('$', '')), 0);
  }

  async removeItem(name: string): Promise<void> {
    const item = this.page.locator('.cart_item').filter({ hasText: name });
    await item.locator('button[id^="remove"]').click();
  }

  async proceedToCheckout(): Promise<void> {
    await this.checkoutButton.click();
  }
}
