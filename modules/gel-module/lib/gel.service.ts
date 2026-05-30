import { Inject, OnModuleInit } from '@nestjs/common';

export class GelService implements OnModuleInit {
  @Inject('GEL_CLIENT')
  public client: any;

  async onModuleInit() {
    //this.client = createClient();
    await this.client.ensureConnected();
  }
}
