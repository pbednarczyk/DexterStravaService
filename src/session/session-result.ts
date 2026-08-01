import type { SessionState } from "./session-state.js";

export type SessionCheckResult = {
  state: SessionState;
  checkedAt: string;
  currentUrl: string;
  reason?: string;
};

export function exitCodeForSessionState(state: SessionState): number {
  switch (state) {
    case "authenticated":
      return 0;
    case "login_required":
      return 2;
    case "verification_required":
      return 3;
    case "unknown":
    case "checking":
    case "error":
      return 1;
  }
}
