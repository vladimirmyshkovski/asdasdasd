import { OnModuleInit } from '@nestjs/common';
export declare class EdgeDBService implements OnModuleInit {
    client: import("edgedb").Client;
    onModuleInit(): Promise<void>;
}
