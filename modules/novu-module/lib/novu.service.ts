import { Injectable, Inject } from "@nestjs/common";
import { Novu } from "@novu/node";
import { NovuModuleOptions } from "./novu.interfaces";

@Injectable()
export class NovuService {
  private readonly client: Novu;

  constructor(@Inject("NOVU_OPTIONS") options: NovuModuleOptions) {
    this.client = new Novu(options.apiKey);
  }

  getClient(): Novu {
    return this.client;
  }
}
