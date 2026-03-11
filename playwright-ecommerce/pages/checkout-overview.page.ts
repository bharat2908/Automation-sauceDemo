import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './base.page';

export class CheckoutOverviewPage extends BasePage {
  readonly finishButton: Locator;
  readonly cancelButton: Locator;
  readonly subtotalLabel: Locator;
  readonly taxLabel: Locator;
  readonly totalLabel: Locator;
  readonly itemList: Locator;
  readonly paymentInfo: Locator;
  readonly shippingInfo: Locator;

  constructor(page: Page) {
    super(page);
    this.finishButton  = page.locator('[data-test="finish"]');
    this.cancelButton  = page.locator('[data-test="cancel"]');
    this.subtotalLabel = page.locator('.summary_subtotal_label');
    this.taxLabel      = page.locator('.summary_tax_label');
    this.totalLabel    = page.locator('.summary_total_label');
    this.itemList      = page.locator('.cart_item');
    this.paymentInfo   = page.locator('[data-test="payment-info-value"]');
    this.shippingInfo  = page.locator('[data-test="shipping-info-value"]');
  }

  async expectOverviewPage(): Promise<void> {
    await this.page.waitForURL('**/checkout-step-two.html');
    await expect(this.finishButton).toBeVisible();
  }

  async getSubtotal(): Promise<number> {
    const text = (await this.subtotalLabel.textContent()) ?? '';
    return parseFloat(text.replace(/[^0-9.]/g, ''));
  }

  async getTax(): Promise<number> {
    const text = (await this.taxLabel.textContent()) ?? '';
    return parseFloat(text.replace(/[^0-9.]/g, ''));
  }

  async getTotal(): Promise<number> {
    const text = (await this.totalLabel.textContent()) ?? '';
    return parseFloat(text.replace(/[^0-9.]/g, ''));
  }

  async finish(): Promise<void> {
    await this.finishButton.click();
  }
}
