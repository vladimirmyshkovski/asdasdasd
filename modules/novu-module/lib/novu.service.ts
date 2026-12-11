import { Injectable, Inject } from "@nestjs/common";
import { Novu } from "@novu/node";
import { NovuModuleOptions } from "./novu.interfaces";

/**
 * The Novu client is created lazily on purpose: `new Novu(key)` throws
 * "Missing secret key" when no key is configured, and that must not take the
 * whole service down at boot — local development, CI and every deployment
 * without notification credentials still has to start.
 *
 * The error is raised only when a notification is actually sent, and it
 * names the variables that fix it.
 */
@Injectable()
export class NovuService {
  private readonly options: NovuModuleOptions;
  private client: Novu | null = null;

  constructor(@Inject("NOVU_OPTIONS") options: NovuModuleOptions) {
    this.options = options;
  }

  getClient(): Novu {
    if (!this.client) {
      this.client = new Novu(this.resolveSecretKey());
    }
    return this.client;
  }

  private resolveSecretKey(): string {
    const secretKey =
      this.options?.secretKey ||
      this.options?.apiKey ||
      process.env.NOVU_SECRET_KEY ||
      process.env.NOVU_API_KEY;

    if (!secretKey) {
      throw new Error(
        "Novu is not configured: set NOVU_SECRET_KEY (or NOVU_API_KEY) before sending notifications",
      );
    }

    return secretKey;
  }
}
