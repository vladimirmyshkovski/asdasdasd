import { logger as defaultLogger } from "./options";
export declare function LogDecorator(params?: {
    bubble?: boolean;
    logger?: typeof defaultLogger;
}): (target: any, propertyKey: string, propertyDescriptor: PropertyDescriptor) => void;
