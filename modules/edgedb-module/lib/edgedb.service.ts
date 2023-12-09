import { Inject, OnModuleInit } from '@nestjs/common';
import type { Client } from 'edgedb';

export class EdgeDBService implements OnModuleInit {
  @Inject('EDGEDB_CLIENT')
  public readonly client: Client;

  async onModuleInit() {
    await this.client.ensureConnected();
  }
}
