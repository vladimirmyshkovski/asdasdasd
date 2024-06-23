/* eslint-disable */
import { GrpcMethod, GrpcStreamMethod } from "@nestjs/microservices";

export const protobufPackage = "cms";

export const CMS_PACKAGE_NAME = "cms";

export interface TelegramServiceClient {
}

export interface TelegramServiceController {
}

export function TelegramServiceControllerMethods() {
  return function (constructor: Function) {
    const grpcMethods: string[] = [];
    for (const method of grpcMethods) {
      const descriptor: any = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
      GrpcMethod("TelegramService", method)(constructor.prototype[method], method, descriptor);
    }
    const grpcStreamMethods: string[] = [];
    for (const method of grpcStreamMethods) {
      const descriptor: any = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
      GrpcStreamMethod("TelegramService", method)(constructor.prototype[method], method, descriptor);
    }
  };
}

export const TELEGRAM_SERVICE_NAME = "TelegramService";
