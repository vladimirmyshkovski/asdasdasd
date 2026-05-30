import { DynamicModule, Module } from '@nestjs/common';
import { GelService } from './gel.service';

@Module({})
export class GelModule {
  static register(client: any): DynamicModule {
    return {
      module: GelModule,
      providers: [
        {
          provide: 'GEL_CLIENT',
          useValue: client,
        },
        GelService,
      ],
      exports: [GelService],
    };
  }
}
