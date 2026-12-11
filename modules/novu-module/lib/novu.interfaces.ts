export interface NovuModuleOptions {
  /**
   * Novu secret key (preferred). Optional: the module boots without it and
   * only fails when a notification is actually sent.
   */
  secretKey?: string;
  /**
   * Legacy Novu API key. Optional — kept for the existing call sites that
   * pass `process.env.NOVU_API_KEY`.
   */
  apiKey?: string;
}
