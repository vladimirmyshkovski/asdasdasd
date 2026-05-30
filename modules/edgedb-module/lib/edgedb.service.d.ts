import { OnModuleInit } from '@nestjs/common';
export declare class EdgeDBService implements OnModuleInit {
    client: any;
    onModuleInit(): Promise<void>;
}
