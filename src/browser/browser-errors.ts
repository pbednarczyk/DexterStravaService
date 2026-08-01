export class BrowserProfileInUseError extends Error {
  constructor(profilePath: string) {
    super(`Browser profile is already in use: ${profilePath}`);
    this.name = "BrowserProfileInUseError";
  }
}
