import { DynamicModule } from '@nestjs/common';
import type { Client } from 'edgedb';
export declare class EdgeDBModule {
    static register(client: Client): DynamicModule;
}
