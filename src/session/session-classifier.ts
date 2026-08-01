import type { Page } from "playwright";
import { STRAVA_SESSION_SELECTORS } from "../strava/selectors.js";
import type { SessionCheckResult } from "./session-result.js";
import type { SessionState } from "./session-state.js";

export const STRAVA_DASHBOARD_URL = "https://www.strava.com/dashboard";

export type SessionSignals = {
  urlIsLogin: boolean;
  urlIsDashboard: boolean;
  urlIndicatesVerification: boolean;
  loginFormVisible: boolean;
  loginButtonVisible: boolean;
  userNavigationVisible: boolean;
  feedVisible: boolean;
  authenticatedOnlyVisible: boolean;
  verificationVisible: boolean;
};

export function isStravaLoginUrl(url: string): boolean {
  const parsed = parseUrl(url);
  if (!parsed) {
    return false;
  }

  return parsed.pathname === "/login" || parsed.pathname === "/session/new";
}

export function isStravaDashboardUrl(url: string): boolean {
  const parsed = parseUrl(url);
  return parsed?.pathname === "/dashboard";
}

export function isStravaVerificationUrl(url: string): boolean {
  const parsed = parseUrl(url);
  if (!parsed) {
    return false;
  }

  return /captcha|challenge|verify|verification|checkpoint|security/i.test(parsed.pathname);
}

export async function collectSessionSignals(page: Page): Promise<SessionSignals> {
  const currentUrl = page.url();

  return {
    urlIsLogin: isStravaLoginUrl(currentUrl),
    urlIsDashboard: isStravaDashboardUrl(currentUrl),
    urlIndicatesVerification: isStravaVerificationUrl(currentUrl),
    loginFormVisible: await isAnySelectorVisible(page, STRAVA_SESSION_SELECTORS.loginForm),
    loginButtonVisible: await isAnySelectorVisible(page, STRAVA_SESSION_SELECTORS.loginButton),
    userNavigationVisible: await isAnySelectorVisible(
      page,
      STRAVA_SESSION_SELECTORS.userNavigation
    ),
    feedVisible: await isAnySelectorVisible(page, STRAVA_SESSION_SELECTORS.feed),
    authenticatedOnlyVisible: await isAnySelectorVisible(
      page,
      STRAVA_SESSION_SELECTORS.authenticatedOnly
    ),
    verificationVisible: await isAnySelectorVisible(page, STRAVA_SESSION_SELECTORS.verification)
  };
}

export async function classifySessionPage(
  page: Page,
  checkedAt = new Date().toISOString()
): Promise<SessionCheckResult> {
  const signals = await collectSessionSignals(page);
  return classifySessionSignals(signals, page.url(), checkedAt);
}

export function classifySessionSignals(
  signals: SessionSignals,
  currentUrl: string,
  checkedAt = new Date().toISOString()
): SessionCheckResult {
  const state = resolveSessionState(signals);

  return {
    state,
    checkedAt,
    currentUrl,
    reason: reasonForState(state)
  };
}

function resolveSessionState(signals: SessionSignals): SessionState {
  if (signals.urlIndicatesVerification || signals.verificationVisible) {
    if (!signals.urlIsLogin && !signals.loginFormVisible && !signals.loginButtonVisible) {
      return "verification_required";
    }
  }

  if (signals.urlIsLogin || signals.loginFormVisible || signals.loginButtonVisible) {
    return "login_required";
  }

  if (signals.urlIndicatesVerification || signals.verificationVisible) {
    return "verification_required";
  }

  const strongAuthenticatedSignals = [
    signals.userNavigationVisible,
    signals.feedVisible,
    signals.authenticatedOnlyVisible
  ].filter(Boolean).length;

  const allAuthenticatedSignals = [
    !signals.urlIsLogin,
    !signals.loginFormVisible,
    signals.urlIsDashboard,
    signals.userNavigationVisible,
    signals.feedVisible,
    signals.authenticatedOnlyVisible
  ].filter(Boolean).length;

  if (strongAuthenticatedSignals >= 1 && allAuthenticatedSignals >= 2) {
    return "authenticated";
  }

  return "error";
}

function reasonForState(state: SessionState): string | undefined {
  switch (state) {
    case "authenticated":
      return undefined;
    case "login_required":
      return "login screen or login controls detected";
    case "verification_required":
      return "verification or security challenge detected";
    case "error":
      return "session state is ambiguous";
    case "unknown":
    case "checking":
      return "session check did not complete";
  }
}

async function isAnySelectorVisible(page: Page, selectors: readonly string[]): Promise<boolean> {
  for (const selector of selectors) {
    const visible = await page
      .locator(selector)
      .first()
      .isVisible({ timeout: 500 })
      .catch(() => false);

    if (visible) {
      return true;
    }
  }

  return false;
}

function parseUrl(url: string): URL | null {
  try {
    return new URL(url);
  } catch {
    return null;
  }
}
