export const STRAVA_SESSION_SELECTORS = {
  loginForm: [
    "form[action*='login']",
    "form[action*='session']",
    "input[name='email']",
    "input[type='password']"
  ],
  loginButton: [
    "button:has-text('Log in')",
    "button:has-text('Log In')",
    "input[type='submit'][value*='Log' i]",
    "a[href*='/login']",
    "a[href*='/session/new']"
  ],
  userNavigation: [
    "nav [data-testid='user-menu']",
    "nav .avatar",
    "nav a[href*='/athletes/']",
    "[aria-label*='profile' i]"
  ],
  feed: [
    "[data-testid='dashboard-feed']",
    "[data-testid='feed-entry']",
    ".feed-ui",
    ".dashboard-feed",
    "[class*='feed']"
  ],
  authenticatedOnly: [
    "a[href='/dashboard']",
    "a[href*='/athlete/training']",
    "a[href*='/routes/new']",
    "[data-testid='upload-button']"
  ],
  verification: [
    "iframe[src*='captcha']",
    "[class*='captcha' i]",
    "[id*='captcha' i]",
    "[data-testid*='challenge' i]",
    "input[name*='verification' i]",
    "input[name*='otp' i]"
  ]
} as const;
