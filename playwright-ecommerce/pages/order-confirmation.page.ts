import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './base.page';

export class OrderConfirmationPage extends BasePage {
  readonly header: Locator;
  readonly orderText: Locator;
  readonly backHomeButton: Locator;
  readonly checkmark: Locator;

  constructor(page: Page) {
    super(page);
    this.header        = page.locator('[data-test="complete-header"]');
    this.orderText     = page.locator('[data-test="complete-text"]');
    this.backHomeButton = page.locator('[data-test="back-to-products"]');
    this.checkmark     = page.locator('.pony_express');
  }

  async expectOrderComplete(): Promise<void> {
    await this.page.waitForURL('**/checkout-complete.html');
    await expect(this.header).toHaveText('Thank you for your order!');
    await expect(this.checkmark).toBeVisible();
  }

  async backToHome(): Promise<void> {
    await this.backHomeButton.click();
  }
}
