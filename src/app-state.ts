import type { SessionCheckResult } from "./session/session-result.js";

export type AppState = {
  lastSessionCheck: SessionCheckResult | null;
};

export function createAppState(): AppState {
  return {
    lastSessionCheck: null
  };
}
