import { test, expect } from '../../utils/fixtures';
import { USERS } from '../../data/test-data';

test.describe('🔐 Authentication', () => {
  test.describe('Login - Valid Credentials', () => {
    test('@smoke @health TC-AUTH-001: Standard user can login successfully', async ({ loginPage, inventoryPage }) => {
      await loginPage.goto();
      await loginPage.login(USERS.standard.username, USERS.standard.password);
      await inventoryPage.expectInventoryPage();
    });

    test('@regression TC-AUTH-002: Performance glitch user can login', async ({ loginPage, inventoryPage, page }) => {
      test.setTimeout(60000);
      await loginPage.goto();
      await loginPage.login(USERS.perf.username, USERS.perf.password);
      await inventoryPage.expectInventoryPage();
    });

    test('@regression TC-AUTH-003: Login page has correct title', async ({ loginPage }) => {
      await loginPage.goto();
      await loginPage.expectLoginPage();
      expect(await loginPage.getTitle()).toContain('Swag Labs');
    });

    test('@regression TC-AUTH-004: Login redirects to inventory page', async ({ loginPage, page }) => {
      await loginPage.goto();
      await loginPage.login(USERS.standard.username, USERS.standard.password);
      await expect(page).toHaveURL(/inventory\.html/);
    });

    test('@regression TC-AUTH-005: Login persists session cookie', async ({ loginPage, page, context }) => {
      await loginPage.goto();
      await loginPage.login(USERS.standard.username, USERS.standard.password);
      const cookies = await context.cookies();
      expect(cookies.some(c => c.name === 'session-username')).toBe(true);
    });
  });

  test.describe('Login - Invalid Credentials', () => {
    test('@regression TC-AUTH-006: Wrong password shows error', async ({ loginPage }) => {
      await loginPage.goto();
      await loginPage.login(USERS.standard.username, 'wrong_password');
      await loginPage.expectError('Username and password do not match');
    });

    test('@regression TC-AUTH-007: Empty username shows error', async ({ loginPage }) => {
      await loginPage.goto();
      await loginPage.login('', USERS.standard.password);
      await loginPage.expectError('Username is required');
    });

    test('@regression TC-AUTH-008: Empty password shows error', async ({ loginPage }) => {
      await loginPage.goto();
      await loginPage.login(USERS.standard.username, '');
      await loginPage.expectError('Password is required');
    });

    test('@regression TC-AUTH-009: Both fields empty shows error', async ({ loginPage }) => {
      await loginPage.goto();
      await loginPage.login('', '');
      await loginPage.expectError('Username is required');
    });

    test('@regression TC-AUTH-010: Nonexistent user shows error', async ({ loginPage }) => {
      await loginPage.goto();
      await loginPage.login('ghost_user', 'secret_sauce');
      await loginPage.expectError('Username and password do not match');
    });

    test('@regression TC-AUTH-011: SQL injection attempt is rejected', async ({ loginPage }) => {
      await loginPage.goto();
      await loginPage.login("' OR '1'='1", "' OR '1'='1");
      await loginPage.expectError('Username and password do not match');
    });

    test('@regression TC-AUTH-012: XSS in username field is safe', async ({ loginPage }) => {
      await loginPage.goto();
      await loginPage.login('<script>alert("xss")</script>', 'pass');
      await loginPage.expectError('Username and password do not match');
    });

    test('@regression TC-AUTH-013: Very long username does not crash app', async ({ loginPage }) => {
      await loginPage.goto();
      const longUser = 'a'.repeat(500);
      await loginPage.login(longUser, 'secret_sauce');
      await expect(loginPage.errorMessage).toBeVisible();
    });
  });

  test.describe('Locked Out User', () => {
    test('@regression TC-AUTH-014: Locked user sees locked error', async ({ loginPage }) => {
      await loginPage.goto();
      await loginPage.login(USERS.locked.username, USERS.locked.password);
      await loginPage.expectError('Sorry, this user has been locked out');
    });

    test('@regression TC-AUTH-015: Locked user cannot access inventory directly', async ({ page }) => {
      await page.goto('/inventory.html');
      await expect(page).toHaveURL('/');
    });
  });

  test.describe('Logout', () => {
    test('@smoke TC-AUTH-016: User can logout via burger menu', async ({ loginPage, inventoryPage, page }) => {
      await loginPage.goto();
      await loginPage.login(USERS.standard.username, USERS.standard.password);
      await inventoryPage.expectInventoryPage();
      await inventoryPage.logout();
      await expect(page).toHaveURL('/');
    });

    test('@regression TC-AUTH-017: After logout, back navigation is blocked', async ({ loginPage, inventoryPage, page }) => {
      await loginPage.goto();
      await loginPage.login(USERS.standard.username, USERS.standard.password);
      await inventoryPage.logout();
      await page.goBack();
      await expect(page).toHaveURL('/');
    });

    test('@regression TC-AUTH-018: Session is cleared after logout', async ({ loginPage, inventoryPage, context, page }) => {
      await loginPage.goto();
      await loginPage.login(USERS.standard.username, USERS.standard.password);
      await inventoryPage.logout();
      const cookies = await context.cookies();
      const sessionCookie = cookies.find(c => c.name === 'session-username');
      expect(!sessionCookie || sessionCookie.value === '').toBe(true);
    });
  });

  test.describe('UI / Accessibility', () => {
    test('@regression TC-AUTH-019: Login form has correct placeholder text', async ({ loginPage, page }) => {
      await loginPage.goto();
      await expect(page.locator('[data-test="username"]')).toHaveAttribute('placeholder', 'Username');
      await expect(page.locator('[data-test="password"]')).toHaveAttribute('placeholder', 'Password');
    });

    test('@regression TC-AUTH-020: Password field masks input', async ({ loginPage, page }) => {
      await loginPage.goto();
      await expect(loginPage.passwordInput).toHaveAttribute('type', 'password');
    });

    test('@regression TC-AUTH-021: Login button is enabled by default', async ({ loginPage }) => {
      await loginPage.goto();
      await expect(loginPage.loginButton).toBeEnabled();
    });

    test('@regression TC-AUTH-022: Error message has close button', async ({ loginPage, page }) => {
      await loginPage.goto();
      await loginPage.login('bad', 'bad');
      const closeBtn = page.locator('[data-test="error"] button');
      await expect(closeBtn).toBeVisible();
      await closeBtn.click();
      await expect(loginPage.errorMessage).not.toBeVisible();
    });

    test('@regression TC-AUTH-023: Tab order is correct on login form', async ({ loginPage, page }) => {
      await loginPage.goto();
      await page.keyboard.press('Tab');
      await expect(loginPage.usernameInput).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(loginPage.passwordInput).toBeFocused();
    });

    test('@regression TC-AUTH-024: Login works with Enter key', async ({ loginPage, inventoryPage, page }) => {
      await loginPage.goto();
      await loginPage.usernameInput.fill(USERS.standard.username);
      await loginPage.passwordInput.fill(USERS.standard.password);
      await page.keyboard.press('Enter');
      await inventoryPage.expectInventoryPage();
    });

    test('@regression TC-AUTH-025: Login page is responsive on mobile', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 812 });
      await page.goto('/');
      await expect(page.locator('[data-test="login-button"]')).toBeVisible();
    });
  });
});
