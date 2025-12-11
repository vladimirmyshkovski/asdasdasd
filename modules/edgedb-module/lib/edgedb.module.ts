import { DynamicModule, Module } from '@nestjs/common';
import { EdgeDBService } from './edgedb.service';
import type { Client } from 'gel';

@Module({})
export class EdgeDBModule {
  static register(client: Client): DynamicModule {
    return {
      module: EdgeDBModule,
      providers: [
        {
          provide: 'GEL_CLIENT',
          useValue: client,
        },
        EdgeDBService,
      ],
      exports: [EdgeDBService],
    };
  }
}
