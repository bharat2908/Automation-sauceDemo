import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './base.page';

export class InventoryPage extends BasePage {
  readonly title: Locator;
  readonly cartBadge: Locator;
  readonly cartLink: Locator;
  readonly sortDropdown: Locator;
  readonly burgerMenu: Locator;
  readonly menuItems: Locator;
  readonly productNames: Locator;
  readonly productPrices: Locator;
  readonly productImages: Locator;

  constructor(page: Page) {
    super(page);
    this.title         = page.locator('.title');
    this.cartBadge     = page.locator('.shopping_cart_badge');
    this.cartLink      = page.locator('.shopping_cart_link');
    this.sortDropdown  = page.locator('[data-test="product-sort-container"]');
    this.burgerMenu    = page.locator('#react-burger-menu-btn');
    this.menuItems     = page.locator('.bm-item');
    this.productNames  = page.locator('.inventory_item_name');
    this.productPrices = page.locator('.inventory_item_price');
    this.productImages = page.locator('.inventory_item_img img');
  }

  async expectInventoryPage(): Promise<void> {
    await this.page.waitForURL('**/inventory.html');
    await expect(this.title).toHaveText('Products');
  }

  async addProductToCart(productName: string): Promise<void> {
    const item = this.page.locator('.inventory_item').filter({ hasText: productName });
    await item.locator('button[id^="add"]').click();
  }

  async removeProductFromInventory(productName: string): Promise<void> {
    const item = this.page.locator('.inventory_item').filter({ hasText: productName });
    await item.locator('button[id^="remove"]').click();
  }

  async getCartCount(): Promise<number> {
    if (await this.cartBadge.isVisible()) {
      return parseInt((await this.cartBadge.textContent()) ?? '0');
    }
    return 0;
  }

  async sortBy(option: 'az' | 'za' | 'lohi' | 'hilo'): Promise<void> {
    await this.sortDropdown.selectOption(option);
  }

  async getProductNames(): Promise<string[]> {
    return this.productNames.allTextContents();
  }

  async getProductPrices(): Promise<number[]> {
    const texts = await this.productPrices.allTextContents();
    return texts.map(t => parseFloat(t.replace('$', '')));
  }

  async openProduct(name: string): Promise<void> {
    await this.page.locator('.inventory_item_name').filter({ hasText: name }).click();
  }

  async openBurgerMenu(): Promise<void> {
    await this.burgerMenu.click();
    await this.page.locator('.bm-menu-wrap').waitFor({ state: 'visible' });
  }

  async logout(): Promise<void> {
    await this.openBurgerMenu();
    await this.page.locator('#logout_sidebar_link').click();
  }

  async resetAppState(): Promise<void> {
    await this.openBurgerMenu();
    await this.page.locator('#reset_sidebar_link').click();
  }
}
