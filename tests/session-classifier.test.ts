import { describe, expect, it } from "vitest";
import {
  classifySessionSignals,
  isStravaDashboardUrl,
  isStravaLoginUrl
} from "../src/session/session-classifier.js";
import type { SessionSignals } from "../src/session/session-classifier.js";

const baseSignals: SessionSignals = {
  urlIsLogin: false,
  urlIsDashboard: false,
  urlIndicatesVerification: false,
  loginFormVisible: false,
  loginButtonVisible: false,
  userNavigationVisible: false,
  feedVisible: false,
  authenticatedOnlyVisible: false,
  verificationVisible: false
};

describe("session classifier", () => {
  it("recognizes Strava login URLs", () => {
    expect(isStravaLoginUrl("https://www.strava.com/login")).toBe(true);
    expect(isStravaLoginUrl("https://www.strava.com/session/new")).toBe(true);
    expect(isStravaLoginUrl("https://www.strava.com/dashboard")).toBe(false);
  });

  it("recognizes Strava dashboard URL", () => {
    expect(isStravaDashboardUrl("https://www.strava.com/dashboard")).toBe(true);
    expect(isStravaDashboardUrl("https://www.strava.com/login")).toBe(false);
  });

  it("maps independent authenticated signals to authenticated", () => {
    const result = classifySessionSignals(
      {
        ...baseSignals,
        urlIsDashboard: true,
        userNavigationVisible: true
      },
      "https://www.strava.com/dashboard"
    );

    expect(result.state).toBe("authenticated");
  });

  it("maps login signals to login_required", () => {
    const result = classifySessionSignals(
      {
        ...baseSignals,
        loginFormVisible: true
      },
      "https://www.strava.com/login"
    );

    expect(result.state).toBe("login_required");
  });

  it("maps challenge signals to verification_required", () => {
    const result = classifySessionSignals(
      {
        ...baseSignals,
        verificationVisible: true
      },
      "https://www.strava.com/challenge"
    );

    expect(result.state).toBe("verification_required");
  });

  it("does not treat ambiguous screens as authenticated", () => {
    const result = classifySessionSignals(baseSignals, "https://www.strava.com/dashboard");

    expect(result.state).toBe("error");
  });
});
