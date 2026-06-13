import "reflect-metadata";
import { LoggerService } from "@nestjs/common";
export type Transform = (data: any) => any;
export interface MethodLoggerDecoratorOptions {
    logger?: LoggerService;
    prefix?: string;
    transform?: Transform;
    timestamp?: boolean;
}
export interface ClassLoggerDecoratorOptions {
    deep?: boolean;
    exclude?: string[];
    excludePrefix?: string;
    logger?: LoggerService;
    prefix?: string;
    transform?: Transform;
    timestamp?: boolean;
}
export declare function copyMetadata(from: any, to: any): void;
export declare const MethodLoggerDecorator: (target: any, propertyKey: string, descriptor: PropertyDescriptor, options?: MethodLoggerDecoratorOptions) => void;
export declare const ClassLoggerDecorator: (decorator?: typeof MethodLoggerDecorator, options?: ClassLoggerDecoratorOptions) => (target: any) => void;
