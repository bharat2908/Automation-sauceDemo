# 🧪 Playwright E-Commerce Automation Suite

> **Enterprise-grade E2E test automation for e-commerce platforms**  
> 100+ test cases · Multi-browser · BrowserStack · CI/CD · Daily Health Reports

[![CI](https://github.com/your-org/playwright-ecommerce/actions/workflows/e2e.yml/badge.svg)](https://github.com/your-org/playwright-ecommerce/actions)
[![Playwright](https://img.shields.io/badge/Playwright-1.44-green)](https://playwright.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.4-blue)](https://typescriptlang.org)
[![BrowserStack](https://img.shields.io/badge/BrowserStack-✓-orange)](https://browserstack.com)

---

## 📁 Project Structure

```
playwright-ecommerce/
├── tests/
│   ├── auth/           # 25 auth test cases (login, logout, security)
│   ├── cart/           # 25 cart test cases (add, remove, state)
│   ├── checkout/       # 25 checkout test cases (info, overview, complete)
│   ├── product/        # 25 product & UI test cases (listing, sort, detail)
│   └── ui/             # 13+ E2E & performance tests
├── utils/
│   ├── base-page.ts    # Abstract base page object
│   ├── page-objects.ts # All page objects (Login, Cart, Checkout...)
│   └── test-helpers.ts # Custom fixtures, test data, utilities
├── config/
│   ├── global-setup.ts    # Pre-test: Auth state, metadata
│   └── global-teardown.ts # Post-test: Health report, Slack notify
├── fixtures/           # Saved auth states (auto-generated)
├── .github/
│   └── workflows/
│       └── e2e.yml     # Full CI/CD pipeline
├── playwright.config.ts
├── tsconfig.json
└── .env.example
```

---

## 🚀 Quick Start

```bash
# 1. Clone the repo
git clone https://github.com/your-org/playwright-ecommerce.git
cd playwright-ecommerce

# 2. Install dependencies
npm install

# 3. Install browsers
npx playwright install

# 4. Copy env file
cp .env.example .env

# 5. Run all tests
npm test

# 6. View HTML report
npm run test:report
```

---

## 🎯 Test Tags

| Tag           | Description                        | Use Case            |
|---------------|------------------------------------|---------------------|
| `@smoke`      | Critical path, fast (< 2 min)      | Every PR            |
| `@regression` | Full regression suite              | Before releases     |
| `@health`     | Site availability checks           | Daily cron          |
| `@e2e`        | End-to-end user journeys           | Staging validation  |

```bash
npm run test:smoke       # @smoke only
npm run health-check     # @health only  
npx playwright test --grep "@regression"
```

---

## 🧪 Test Coverage (113 Tests)

| Suite         | Tests | Coverage                                     |
|---------------|-------|----------------------------------------------|
| Auth          | 25    | Login, logout, security, accessibility       |
| Cart          | 25    | Add/remove, persistence, state management    |
| Checkout      | 25    | Info validation, overview, order completion  |
| Product       | 25    | Listing, sorting, detail page, navigation    |
| UI & E2E      | 13    | Happy paths, performance, visual regression  |

---

## 🌐 Multi-Browser Support

```bash
# Local browsers
npx playwright test --project=chromium
npx playwright test --project=firefox
npx playwright test --project=webkit
npx playwright test --project=mobile-chrome
npx playwright test --project=mobile-safari

# All browsers in parallel
npm test
```

---

## 🔄 CI/CD Pipeline

```
Push/PR  →  Type Check → Smoke Tests → Regression (3 browsers) → Report
Schedule →  Health Check → Slack Notify
Manual   →  BrowserStack Cross-Browser
```

---

## 📊 Reports

- **HTML Report**: `playwright-report/index.html`
- **JSON Report**: `test-results/results.json`
- **JUnit XML**: `test-results/junit.xml` (for Jenkins/Azure DevOps)
- **Health Report**: `test-results/health-report.json`
- **GitHub Pages**: Automatically deployed on `main` branch

---

## 🏗️ Page Object Model

```typescript
// Every page extends BasePage
import { LoginPage, CartPage, CheckoutInfoPage } from './utils/page-objects';

// Custom test fixtures inject page objects automatically
import { test, expect } from './utils/test-helpers';

test('Complete checkout', async ({ loginPage, cartPage, checkoutInfoPage }) => {
  await loginPage.goto();
  await loginPage.login('standard_user', 'secret_sauce');
  // ...
});
```

---

## 🔐 Authentication

Auth state is saved to `fixtures/auth-standard.json` during global setup.
Tests can use pre-authenticated sessions:

```typescript
// Use saved auth state (skip login)
const context = await browser.newContext({
  storageState: './fixtures/auth-standard.json'
});
```

---

## 🌍 Target Website

Tests run against **[SauceDemo](https://www.saucedemo.com)** — a public e-commerce demo site by Sauce Labs, purpose-built for automation testing.

**Available test users:**
| Username              | Behavior                        |
|-----------------------|---------------------------------|
| `standard_user`       | Normal behavior                 |
| `locked_out_user`     | Blocked login                   |
| `problem_user`        | UI issues / broken images       |
| `performance_glitch_user` | Slow load times             |

**Password for all:** `secret_sauce`

---

## 📝 License

MIT — Built for portfolio & learning purposes.
