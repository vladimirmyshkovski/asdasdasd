/* eslint-disable */
import { GrpcMethod, GrpcStreamMethod } from "@nestjs/microservices";
import { Observable } from "rxjs";

export const protobufPackage = "cms";

export interface CreatePostRequest {
  channel: string;
  url: string;
}

export interface CreatePostSuccessResponse {
  id: string;
}

export interface CreatePostErrorResponse {
  code: CreatePostErrorResponse_ErrorCode;
  message: string;
}

export enum CreatePostErrorResponse_ErrorCode {
  CHANNEL_DOES_NOT_EXIST = 0,
  UNRECOGNIZED = -1,
}

export interface CreatePostResponse {
  success?: CreatePostSuccessResponse | undefined;
  error?: CreatePostErrorResponse | undefined;
}

export interface GetPostByIdRequest {
  id: string;
}

export interface GetPostByIdSuccessResponse {
  channel: string;
  url: string;
}

export interface GetPostByIdErrorResponse {
  code: GetPostByIdErrorResponse_ErrorCode;
  message: string;
}

export enum GetPostByIdErrorResponse_ErrorCode {
  POST_DOES_NOT_EXIST = 0,
  UNRECOGNIZED = -1,
}

export interface GetPostByIdResponse {
  success?: GetPostByIdSuccessResponse | undefined;
  error?: GetPostByIdErrorResponse | undefined;
}

export interface UpdatePostByIdRequest {
  id: string;
  channel: string;
  url: string;
}

export interface UpdatePostByIdSuccessResponse {
  id: string;
}

export interface UpdatePostByIdErrorResponse {
  code: UpdatePostByIdErrorResponse_ErrorCode;
  message: string;
}

export enum UpdatePostByIdErrorResponse_ErrorCode {
  POST_DOES_NOT_EXIST = 0,
  CHANNEL_DOES_NOT_EXIST = 1,
  UNRECOGNIZED = -1,
}

export interface UpdatePostByIdResponse {
  success?: UpdatePostByIdSuccessResponse | undefined;
  error?: UpdatePostByIdErrorResponse | undefined;
}

export const CMS_PACKAGE_NAME = "cms";

export interface PostServiceClient {
  createPost(request: CreatePostRequest): Observable<CreatePostResponse>;

  getPostById(request: GetPostByIdRequest): Observable<GetPostByIdResponse>;

  updatePostById(request: UpdatePostByIdRequest): Observable<UpdatePostByIdResponse>;
}

export interface PostServiceController {
  createPost(
    request: CreatePostRequest,
  ): Promise<CreatePostResponse> | Observable<CreatePostResponse> | CreatePostResponse;

  getPostById(
    request: GetPostByIdRequest,
  ): Promise<GetPostByIdResponse> | Observable<GetPostByIdResponse> | GetPostByIdResponse;

  updatePostById(
    request: UpdatePostByIdRequest,
  ): Promise<UpdatePostByIdResponse> | Observable<UpdatePostByIdResponse> | UpdatePostByIdResponse;
}

export function PostServiceControllerMethods() {
  return function (constructor: Function) {
    const grpcMethods: string[] = ["createPost", "getPostById", "updatePostById"];
    for (const method of grpcMethods) {
      const descriptor: any = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
      GrpcMethod("PostService", method)(constructor.prototype[method], method, descriptor);
    }
    const grpcStreamMethods: string[] = [];
    for (const method of grpcStreamMethods) {
      const descriptor: any = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
      GrpcStreamMethod("PostService", method)(constructor.prototype[method], method, descriptor);
    }
  };
}

export const POST_SERVICE_NAME = "PostService";
