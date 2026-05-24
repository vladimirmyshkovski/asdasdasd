import { DynamicModule, Module } from '@nestjs/common';
import { EdgeDBService } from './edgedb.service';

@Module({})
export class EdgeDBModule {
  static register(client: any): DynamicModule {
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
