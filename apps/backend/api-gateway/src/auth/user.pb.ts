/* eslint-disable */
import { GrpcMethod, GrpcStreamMethod } from "@nestjs/microservices";
import { Observable } from "rxjs";

export const protobufPackage = "user";

export interface CreateUserRequest {
  email: string;
  password: string;
}

export interface CreateUserSuccessResponse {
  id: string;
}

export interface CreateUserErrorResponse {
  code: CreateUserErrorResponse_ErrorCode;
  message: string;
}

export enum CreateUserErrorResponse_ErrorCode {
  EMAIL_INVALID = 0,
  EMAIL_ALREADY_EXISTS = 1,
  PASSWORD_INVALID = 2,
  UNRECOGNIZED = -1,
}

export interface CreateUserResponse {
  success?: CreateUserSuccessResponse | undefined;
  error?: CreateUserErrorResponse | undefined;
}

export interface GetUserByIdRequest {
  id: string;
}

export interface GetUserByIdSuccessResponse {
  email: string;
  password: string;
  code: string;
}

export interface GetUserByIdErrorResponse {
  code: GetUserByIdErrorResponse_ErrorCode;
  message: string;
}

export enum GetUserByIdErrorResponse_ErrorCode {
  ID_INVALID = 0,
  DOES_NOT_EXIST = 1,
  UNRECOGNIZED = -1,
}

export interface GetUserByIdResponse {
  success?: GetUserByIdSuccessResponse | undefined;
  error?: GetUserByIdErrorResponse | undefined;
}

export interface GetUserByEmailRequest {
  email: string;
}

export interface GetUserByEmailSuccessResponse {
  email: string;
  password: string;
  code: string;
}

export interface GetUserByEmailErrorResponse {
  code: GetUserByEmailErrorResponse_ErrorCode;
  message: string;
}

export enum GetUserByEmailErrorResponse_ErrorCode {
  EMAIL_INVALID = 0,
  EMAIL_DOES_NOT_EXIST = 1,
  UNRECOGNIZED = -1,
}

export interface GetUserByEmailResponse {
  success?: GetUserByEmailSuccessResponse | undefined;
  error?: GetUserByEmailErrorResponse | undefined;
}

export interface VerifyUserByIdRequest {
  id: string;
}

export interface VerifyUserByIdSuccessResponse {
  id: string;
}

export interface VerifyUserByIdErrorResponse {
  code: VerifyUserByIdErrorResponse_ErrorCode;
  message: string;
}

export enum VerifyUserByIdErrorResponse_ErrorCode {
  ID_INVALID = 0,
  DOES_NOT_EXIST = 1,
  UNRECOGNIZED = -1,
}

export interface VerifyUserByIdResponse {
  success?: VerifyUserByIdSuccessResponse | undefined;
  error?: VerifyUserByIdErrorResponse | undefined;
}

export interface UnverifyUserByIdRequest {
  id: string;
}

export interface UnverifyUserByIdSuccessResponse {
  id: string;
}

export interface UnverifyUserByIdErrorResponse {
  code: UnverifyUserByIdErrorResponse_ErrorCode;
  message: string;
}

export enum UnverifyUserByIdErrorResponse_ErrorCode {
  ID_INVALID = 0,
  DOES_NOT_EXIST = 1,
  UNRECOGNIZED = -1,
}

export interface UnverifyUserByIdResponse {
  success?: UnverifyUserByIdSuccessResponse | undefined;
  error?: UnverifyUserByIdErrorResponse | undefined;
}

export interface ChangeUserByIdRequest {
  id: string;
  email?: string | undefined;
  password?: string | undefined;
  code?: string | undefined;
}

export interface ChangeUserByIdSuccessResponse {
  email: string;
  password: string;
  code: string;
}

export interface ChangeUserByIdErrorResponse {
  code: ChangeUserByIdErrorResponse_ErrorCode;
  message: string;
}

export enum ChangeUserByIdErrorResponse_ErrorCode {
  ID_INVALID = 0,
  DOES_NOT_EXIST = 1,
  EMAIL_INVALID = 2,
  PASSWORD_INVALID = 3,
  CODE_INVALID = 4,
  UNRECOGNIZED = -1,
}

export interface ChangeUserByIdResponse {
  success?: ChangeUserByIdSuccessResponse | undefined;
  error?: ChangeUserByIdErrorResponse | undefined;
}

export const USER_PACKAGE_NAME = "user";

export interface UserServiceClient {
  createUser(request: CreateUserRequest): Observable<CreateUserResponse>;

  getUserById(request: GetUserByIdRequest): Observable<GetUserByIdResponse>;

  getUserByEmail(request: GetUserByEmailRequest): Observable<GetUserByEmailResponse>;

  verifyUserById(request: VerifyUserByIdRequest): Observable<VerifyUserByIdResponse>;

  unverifyUserById(request: UnverifyUserByIdRequest): Observable<UnverifyUserByIdResponse>;
}

export interface UserServiceController {
  createUser(
    request: CreateUserRequest,
  ): Promise<CreateUserResponse> | Observable<CreateUserResponse> | CreateUserResponse;

  getUserById(
    request: GetUserByIdRequest,
  ): Promise<GetUserByIdResponse> | Observable<GetUserByIdResponse> | GetUserByIdResponse;

  getUserByEmail(
    request: GetUserByEmailRequest,
  ): Promise<GetUserByEmailResponse> | Observable<GetUserByEmailResponse> | GetUserByEmailResponse;

  verifyUserById(
    request: VerifyUserByIdRequest,
  ): Promise<VerifyUserByIdResponse> | Observable<VerifyUserByIdResponse> | VerifyUserByIdResponse;

  unverifyUserById(
    request: UnverifyUserByIdRequest,
  ): Promise<UnverifyUserByIdResponse> | Observable<UnverifyUserByIdResponse> | UnverifyUserByIdResponse;
}

export function UserServiceControllerMethods() {
  return function (constructor: Function) {
    const grpcMethods: string[] = ["createUser", "getUserById", "getUserByEmail", "verifyUserById", "unverifyUserById"];
    for (const method of grpcMethods) {
      const descriptor: any = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
      GrpcMethod("UserService", method)(constructor.prototype[method], method, descriptor);
    }
    const grpcStreamMethods: string[] = [];
    for (const method of grpcStreamMethods) {
      const descriptor: any = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
      GrpcStreamMethod("UserService", method)(constructor.prototype[method], method, descriptor);
    }
  };
}

export const USER_SERVICE_NAME = "UserService";
