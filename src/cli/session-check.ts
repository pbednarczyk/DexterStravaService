import { BrowserEngine } from "../browser/browser-engine.js";
import { loadConfig } from "../config/index.js";
import { createLogger } from "../logger.js";
import { SessionCheckTechnicalError } from "../session/session-errors.js";
import { exitCodeForSessionState, type SessionCheckResult } from "../session/session-result.js";
import { SessionManager } from "../session/session-manager.js";

const config = loadConfig();
const logger = createLogger(config);
const sessionManager = new SessionManager(new BrowserEngine(config, logger), logger);

function printResult(result: SessionCheckResult): void {
  console.log(`${result.state}`);
  console.log(JSON.stringify(result, null, 2));
}

try {
  const result = await sessionManager.checkSession();
  printResult(result);
  process.exitCode = exitCodeForSessionState(result.state);
} catch (error) {
  if (error instanceof SessionCheckTechnicalError) {
    printResult(error.result);
  } else if (error instanceof Error) {
    console.error(error.message);
  } else {
    console.error("Unknown technical session check error");
  }

  process.exitCode = 1;
}
