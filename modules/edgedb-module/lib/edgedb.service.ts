import { OnModuleInit } from '@nestjs/common';
import { createClient} from '../edgeql';

export class EdgeDBService implements OnModuleInit {
  client = createClient();

  async onModuleInit() {
    await this.client.ensureConnected();
  }
}
