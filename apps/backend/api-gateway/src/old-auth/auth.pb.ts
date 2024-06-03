/* eslint-disable */
import { GrpcMethod, GrpcStreamMethod } from "@nestjs/microservices";
import { Observable } from "rxjs";

export const protobufPackage = "auth";

export enum SignUpErrorCode {
  ALREADY_EXISTS = 0,
  UNKNOWN = 1,
  UNRECOGNIZED = -1,
}

export enum SignInErrorCode {
  NOT_EXIST = 0,
  INVALID_PASSWORD = 1,
  NOT_VERIFIED = 2,
  UNRECOGNIZED = -1,
}

export enum VerifyHeaderErrorCode {
  INVALID_HEADER = 0,
  USER_DOES_NOT_EXIST = 1,
  UNRECOGNIZED = -1,
}

export interface SignUpRequest {
  email: string;
  password: string;
}

export interface SignUpSuccessResponse {
  id: string;
  email: string;
  password: string;
  verified: boolean;
  code: string;
}

export interface SignUpErrorResponse {
  code: SignUpErrorCode;
  message: string;
}

export interface SignUpResponse {
  success?: SignUpSuccessResponse | undefined;
  error?: SignUpErrorResponse | undefined;
}

export interface SignInRequest {
  email: string;
  password: string;
}

export interface SignInSuccessResponse {
  accessToken: string;
  refreshToken: string;
}

export interface SignInErrorResponse {
  code: SignInErrorCode;
  message: string;
}

export interface SignInResponse {
  success?: SignInSuccessResponse | undefined;
  error?: SignInErrorResponse | undefined;
}

export interface VerifyHeaderRequest {
  header: string;
}

export interface VerifyHeaderSuccessResponse {
  verified: boolean;
}

export interface VerifyHeaderErrorResponse {
  code: VerifyHeaderErrorCode;
  message: string;
}

export interface VerifyHeaderResponse {
  success?: VerifyHeaderSuccessResponse | undefined;
  error?: VerifyHeaderErrorResponse | undefined;
}

export const AUTH_PACKAGE_NAME = "auth";

export interface AuthServiceClient {
  signUp(request: SignUpRequest): Observable<SignUpResponse>;

  signIn(request: SignInRequest): Observable<SignInResponse>;

  verifyHeader(request: VerifyHeaderRequest): Observable<VerifyHeaderResponse>;
}

export interface AuthServiceController {
  signUp(request: SignUpRequest): Promise<SignUpResponse> | Observable<SignUpResponse> | SignUpResponse;

  signIn(request: SignInRequest): Promise<SignInResponse> | Observable<SignInResponse> | SignInResponse;

  verifyHeader(
    request: VerifyHeaderRequest,
  ): Promise<VerifyHeaderResponse> | Observable<VerifyHeaderResponse> | VerifyHeaderResponse;
}

export function AuthServiceControllerMethods() {
  return function (constructor: Function) {
    const grpcMethods: string[] = ["signUp", "signIn", "verifyHeader"];
    for (const method of grpcMethods) {
      const descriptor: any = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
      GrpcMethod("AuthService", method)(constructor.prototype[method], method, descriptor);
    }
    const grpcStreamMethods: string[] = [];
    for (const method of grpcStreamMethods) {
      const descriptor: any = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
      GrpcStreamMethod("AuthService", method)(constructor.prototype[method], method, descriptor);
    }
  };
}

export const AUTH_SERVICE_NAME = "AuthService";
