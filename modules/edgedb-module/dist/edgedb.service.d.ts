import { OnModuleInit } from '@nestjs/common';
import type { Client } from 'edgedb';
export declare class EdgeDBService implements OnModuleInit {
    readonly client: Client;
    onModuleInit(): Promise<void>;
}
