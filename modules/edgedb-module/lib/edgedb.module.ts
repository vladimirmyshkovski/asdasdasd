import { DynamicModule, Module } from '@nestjs/common';
import { EdgeDBService } from './edgedb.service';
import type { Client } from 'edgedb';

@Module({})
export class EdgeDBModule {
  static register(client: Client): DynamicModule {
    return {
      module: EdgeDBModule,
      providers: [
        {
          provide: 'EDGEDB_CLIENT',
          useValue: client,
        },
        EdgeDBService,
      ],
      exports: [EdgeDBService],
    };
  }
}
