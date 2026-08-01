import { describe, expect, it } from "vitest";
import { exitCodeForSessionState } from "../src/session/session-result.js";

describe("exitCodeForSessionState", () => {
  it("maps CLI exit codes", () => {
    expect(exitCodeForSessionState("authenticated")).toBe(0);
    expect(exitCodeForSessionState("login_required")).toBe(2);
    expect(exitCodeForSessionState("verification_required")).toBe(3);
    expect(exitCodeForSessionState("error")).toBe(1);
  });
});
