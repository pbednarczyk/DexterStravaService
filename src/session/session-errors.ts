import type { SessionCheckResult } from "./session-result.js";

export class SessionCheckTechnicalError extends Error {
  constructor(
    message: string,
    readonly result: SessionCheckResult,
    readonly cause?: unknown
  ) {
    super(message);
    this.name = "SessionCheckTechnicalError";
  }
}
