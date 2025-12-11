import { Inject, OnModuleInit } from '@nestjs/common';
import type { Client } from "gel";

export class EdgeDBService implements OnModuleInit {
  @Inject('GEL_CLIENT')
  public client: Client;

  async onModuleInit() {
    //this.client = createClient();
    await this.client.ensureConnected();
  }
}
