// ─── User Credentials ────────────────────────────────────────────────────────
export const USERS = {
  standard : { username: 'standard_user',            password: 'secret_sauce' },
  locked   : { username: 'locked_out_user',          password: 'secret_sauce' },
  problem  : { username: 'problem_user',             password: 'secret_sauce' },
  perf     : { username: 'performance_glitch_user',  password: 'secret_sauce' },
} as const;

export type UserKey = keyof typeof USERS;

// ─── Product Names ────────────────────────────────────────────────────────────
export const PRODUCTS = {
  backpack  : 'Sauce Labs Backpack',
  bikeLight : 'Sauce Labs Bike Light',
  tshirt    : 'Sauce Labs Bolt T-Shirt',
  jacket    : 'Sauce Labs Fleece Jacket',
  onesie    : 'Sauce Labs Onesie',
  redTshirt : 'Test.allTheThings() T-Shirt (Red)',
} as const;

export type ProductKey = keyof typeof PRODUCTS;

// ─── Checkout Form Data ───────────────────────────────────────────────────────
export const CHECKOUT_INFO = {
  valid: {
    firstName  : 'John',
    lastName   : 'Doe',
    postalCode : '10001',
  },
  international: {
    firstName  : 'María',
    lastName   : 'García',
    postalCode : 'SW1A 1AA',
  },
  minimal: {
    firstName  : 'A',
    lastName   : 'B',
    postalCode : '00000',
  },
} as const;

export type CheckoutInfoKey = keyof typeof CHECKOUT_INFO;
