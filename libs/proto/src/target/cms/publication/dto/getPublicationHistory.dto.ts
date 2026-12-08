import { IsNumber, IsOptional, IsString, IsUUID } from "class-validator";
import {
  GetPublicationByIdSuccessResponse,
  GetPublicationsByPlanChannelIdErrorResponse,
  PublicationServiceErrorCode,
  GetPublicationsByPlanChannelIdRequest,
  GetPublicationsByPlanChannelIdResponse,
  GetPublicationsByPlanChannelIdSuccessResponse,
  PublicationActionOrder,
} from "../publication.pb";

export class GetPublicationsByPlanChannelIdInputDto implements GetPublicationsByPlanChannelIdRequest {
  organizationId?: string;
  @IsUUID()
  channelId: string;

  @IsOptional()
  @IsNumber()
  offset?: number | undefined;

  @IsOptional()
  @IsNumber()
  limit?: number | undefined;
}

export class GetPublicationsByPlanChannelIdOutputDto implements NonNullable<GetPublicationsByPlanChannelIdSuccessResponse> {
  publications: {
    id: string;

    plan: { id: string };

    postId: string;

    channelId: string;

    // @IsString()
    content: { id: string };

    startDate: string;

    endDate: string;

    status: "Archived" | "Created" | "Planed" | "Published";

    orders: PublicationActionOrder[];
  }[];
}

export class GetPublicationsByPlanChannelIdRequestDto implements GetPublicationsByPlanChannelIdRequest {
  organizationId?: string;

  offset: number;
  limit: number;
  channelId: string;
}

export class GetPublicationsByPlanChannelIdSuccessResponseDto implements GetPublicationsByPlanChannelIdSuccessResponse {
  publications: GetPublicationByIdSuccessResponse[];
}

export class GetPublicationsByPlanChannelIdErrorResponseDto implements GetPublicationsByPlanChannelIdErrorResponse {
  @IsNumber()
  code: PublicationServiceErrorCode;

  @IsString()
  message: string;
}

export class GetPublicationsByPlanChannelIdResponseDto implements GetPublicationsByPlanChannelIdResponse {
  success?: GetPublicationsByPlanChannelIdSuccessResponseDto;
  error?: GetPublicationsByPlanChannelIdErrorResponseDto;
}
