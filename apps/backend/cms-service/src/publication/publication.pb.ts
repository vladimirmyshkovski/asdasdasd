/* eslint-disable */
import { GrpcMethod, GrpcStreamMethod } from "@nestjs/microservices";
import { Observable } from "rxjs";

export const protobufPackage = "cms";

export interface Plan {
  id: string;
}

export interface Content {
  id: string;
}

export interface UpdatePublicationByIdRequest {
  id: string;
  planId: string;
  channelId?: string | undefined;
  postId: string;
  contentId: string;
  startAt: string;
  endAt: string;
  status: string;
}

export enum UpdatePublicationByIdRequest_PublicationStatus {
  ARCHIVED = 0,
  CREATED = 1,
  PLANED = 2,
  PUBLISHED = 3,
  UNRECOGNIZED = -1,
}

export interface UpdatePublicationByIdErrorResponse {
  code: UpdatePublicationByIdErrorResponse_ErrorCode;
  message: string;
}

export enum UpdatePublicationByIdErrorResponse_ErrorCode {
  POST_DOES_NOT_EXIST = 0,
  PLAN_DOES_NOT_EXIST = 1,
  CONTENT_DOES_NOT_EXIST = 2,
  /**
   * INVALID_DATE - INVALID_CONTENT = 0;
   * INVALID_TEXT = 1;
   * TO_MANY_TAGS = 2;
   */
  INVALID_DATE = 3,
  UNRECOGNIZED = -1,
}

export interface UpdatePublicationByIdSuccessResponse {
  id: string;
}

export interface UpdatePublicationByIdResponse {
  success?: UpdatePublicationByIdSuccessResponse | undefined;
  error?: UpdatePublicationByIdErrorResponse | undefined;
}

export interface CreatePublicationRequest {
  planId: string;
  channelId?: string | undefined;
  postId: string;
  contentId: string;
  startDate: string;
  /**
   * string content = 1;
   * string text = 2;
   * repeated string tags = 3;
   * optional string publicationDate = 4;
   * optional string deletionDate = 5;
   * optional string channel = 6;
   */
  endDate: string;
}

export interface CreatePublicationErrorResponse {
  code: CreatePublicationErrorResponse_ErrorCode;
  message: string;
}

export enum CreatePublicationErrorResponse_ErrorCode {
  POST_DOES_NOT_EXIST = 0,
  PLAN_DOES_NOT_EXIST = 1,
  /**
   * INVALID_DATE - INVALID_CONTENT = 0;
   * INVALID_TEXT = 1;
   * TO_MANY_TAGS = 2;
   */
  INVALID_DATE = 2,
  UNRECOGNIZED = -1,
}

export interface CreatePublicationSuccessResponse {
  id: string;
}

export interface CreatePublicationResponse {
  success?: CreatePublicationSuccessResponse | undefined;
  error?: CreatePublicationErrorResponse | undefined;
}

export interface GetPublicationByIdRequest {
  id: string;
}

export interface GetPublicationByIdSuccessResponse {
  id: string;
  content: Content | undefined;
  postId: string;
  plan: Plan | undefined;
  startDate: string;
  endDate: string;
  /**
   * string content = 2;
   * string text = 3;
   * repeated string tags = 4;
   * optional string publicationDate = 5;
   * optional string deletionDate = 6;
   * optional string channel = 7;
   */
  status: string;
}

export interface GetPublicationByIdErrorResponse {
  code: GetPublicationByIdErrorResponse_ErrorCode;
  message: string;
}

export enum GetPublicationByIdErrorResponse_ErrorCode {
  PUBLICATION_NOT_EXIST = 0,
  UNRECOGNIZED = -1,
}

export interface GetPublicationByIdResponse {
  success?: GetPublicationByIdSuccessResponse | undefined;
  error?: GetPublicationByIdErrorResponse | undefined;
}

export interface GetPublicationsByPlanIdRequest {
  planId: string;
  offset?: number | undefined;
  limit?: number | undefined;
}

export interface GetPublicationsByPlanIdSuccessResponse {
  publications: GetPublicationByIdSuccessResponse[];
}

export interface GetPublicationsByPlanIdErrorResponse {
  code: GetPublicationsByPlanIdErrorResponse_ErrorCode;
  message: string;
}

export enum GetPublicationsByPlanIdErrorResponse_ErrorCode {
  PLAN_DOES_NOT_EXIST = 0,
  UNRECOGNIZED = -1,
}

export interface GetPublicationsByPlanIdResponse {
  success?: GetPublicationsByPlanIdSuccessResponse | undefined;
  error?: GetPublicationsByPlanIdErrorResponse | undefined;
}

export interface DeletePublicationByIdRequest {
  id: string;
}

export interface DeletePublicationByIdSuccessResponse {
  id: string;
}

export interface DeletePublicationByIdErrorResponse {
  code: DeletePublicationByIdErrorResponse_ErrorCode;
  message: string;
}

export enum DeletePublicationByIdErrorResponse_ErrorCode {
  INVALID_ID = 0,
  DOES_NOT_EXIST = 1,
  UNRECOGNIZED = -1,
}

export interface DeletePublicationByIdResponse {
  success?: DeletePublicationByIdSuccessResponse | undefined;
  error?: DeletePublicationByIdErrorResponse | undefined;
}

export interface RestorePublicationByIdRequest {
  id: string;
}

export interface RestorePublicationByIdSuccessResponse {
  id: string;
}

export interface RestorePublicationByIdErrorResponse {
  code: RestorePublicationByIdErrorResponse_ErrorCode;
  message: string;
}

export enum RestorePublicationByIdErrorResponse_ErrorCode {
  INVALID_ID = 0,
  DOES_NOT_EXIST = 1,
  IS_NOT_DELETED = 2,
  UNRECOGNIZED = -1,
}

export interface RestorePublicationByIdResponse {
  success?: RestorePublicationByIdSuccessResponse | undefined;
  error?: RestorePublicationByIdErrorResponse | undefined;
}

export interface PublishPublicationByIdRequest {
  id: string;
}

export interface PublishPublicationByIdSuccessResponse {
  id: string;
}

export interface PublishPublicationByIdErrorResponse {
  code: PublishPublicationByIdErrorResponse_ErrorCode;
  message: string;
}

export enum PublishPublicationByIdErrorResponse_ErrorCode {
  PUBLICATION_NOT_EXIST = 0,
  UNRECOGNIZED = -1,
}

export interface PublishPublicationByIdResponse {
  success?: PublishPublicationByIdSuccessResponse | undefined;
  error?: PublishPublicationByIdErrorResponse | undefined;
}

export interface GetPublicationsByPlanChannelRequest {
  channel: string;
  offset: number;
  limit: number;
}

export interface GetPublicationsByPlanChannelSuccessResponse {
  publications: GetPublicationByIdSuccessResponse[];
}

export interface GetPublicationsByPlanChannelErrorResponse {
  code: GetPublicationsByPlanChannelErrorResponse_ErrorCode;
  message: string;
}

export enum GetPublicationsByPlanChannelErrorResponse_ErrorCode {
  CHANNEL_NOT_EXIST = 0,
  UNRECOGNIZED = -1,
}

export interface GetPublicationsByPlanChannelResponse {
  success?: GetPublicationsByPlanChannelSuccessResponse | undefined;
  error?: GetPublicationsByPlanChannelErrorResponse | undefined;
}

export const CMS_PACKAGE_NAME = "cms";

export interface PublicationServiceClient {
  createPublication(request: CreatePublicationRequest): Observable<CreatePublicationResponse>;

  getPublicationById(request: GetPublicationByIdRequest): Observable<GetPublicationByIdResponse>;

  getPublicationsByPlanId(request: GetPublicationsByPlanIdRequest): Observable<GetPublicationsByPlanIdResponse>;

  updatePublicationById(request: UpdatePublicationByIdRequest): Observable<UpdatePublicationByIdResponse>;

  deletePublicationById(request: DeletePublicationByIdRequest): Observable<DeletePublicationByIdResponse>;

  restorePublicationById(request: RestorePublicationByIdRequest): Observable<RestorePublicationByIdResponse>;

  publishPublicationById(request: PublishPublicationByIdRequest): Observable<PublishPublicationByIdResponse>;

  getPublicationsByPlanChannel(
    request: GetPublicationsByPlanChannelRequest,
  ): Observable<GetPublicationsByPlanChannelResponse>;
}

export interface PublicationServiceController {
  createPublication(
    request: CreatePublicationRequest,
  ): Promise<CreatePublicationResponse> | Observable<CreatePublicationResponse> | CreatePublicationResponse;

  getPublicationById(
    request: GetPublicationByIdRequest,
  ): Promise<GetPublicationByIdResponse> | Observable<GetPublicationByIdResponse> | GetPublicationByIdResponse;

  getPublicationsByPlanId(
    request: GetPublicationsByPlanIdRequest,
  ):
    | Promise<GetPublicationsByPlanIdResponse>
    | Observable<GetPublicationsByPlanIdResponse>
    | GetPublicationsByPlanIdResponse;

  updatePublicationById(
    request: UpdatePublicationByIdRequest,
  ): Promise<UpdatePublicationByIdResponse> | Observable<UpdatePublicationByIdResponse> | UpdatePublicationByIdResponse;

  deletePublicationById(
    request: DeletePublicationByIdRequest,
  ): Promise<DeletePublicationByIdResponse> | Observable<DeletePublicationByIdResponse> | DeletePublicationByIdResponse;

  restorePublicationById(
    request: RestorePublicationByIdRequest,
  ):
    | Promise<RestorePublicationByIdResponse>
    | Observable<RestorePublicationByIdResponse>
    | RestorePublicationByIdResponse;

  publishPublicationById(
    request: PublishPublicationByIdRequest,
  ):
    | Promise<PublishPublicationByIdResponse>
    | Observable<PublishPublicationByIdResponse>
    | PublishPublicationByIdResponse;

  getPublicationsByPlanChannel(
    request: GetPublicationsByPlanChannelRequest,
  ):
    | Promise<GetPublicationsByPlanChannelResponse>
    | Observable<GetPublicationsByPlanChannelResponse>
    | GetPublicationsByPlanChannelResponse;
}

export function PublicationServiceControllerMethods() {
  return function (constructor: Function) {
    const grpcMethods: string[] = [
      "createPublication",
      "getPublicationById",
      "getPublicationsByPlanId",
      "updatePublicationById",
      "deletePublicationById",
      "restorePublicationById",
      "publishPublicationById",
      "getPublicationsByPlanChannel",
    ];
    for (const method of grpcMethods) {
      const descriptor: any = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
      GrpcMethod("PublicationService", method)(constructor.prototype[method], method, descriptor);
    }
    const grpcStreamMethods: string[] = [];
    for (const method of grpcStreamMethods) {
      const descriptor: any = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
      GrpcStreamMethod("PublicationService", method)(constructor.prototype[method], method, descriptor);
    }
  };
}

export const PUBLICATION_SERVICE_NAME = "PublicationService";
