import { IsDate, IsNumber, IsString, IsUUID } from "class-validator";
import {
  UpdatePublicationByIdErrorResponse,
  PublicationServiceErrorCode,
  UpdatePublicationByIdRequest,
  UpdatePublicationByIdResponse,
  UpdatePublicationByIdSuccessResponse,
} from "../publication.pb";
import { PublicationStatus } from "../../cms.interfaces";

export class UpdatePublicationByIdRequestDto implements UpdatePublicationByIdRequest {
  @IsUUID()
  id: string;

  @IsUUID()
  channelId: string;

  @IsUUID()
  contentId: string;

  @IsUUID()
  planId: string;

  @IsUUID()
  postId: string;

  @IsString()
  status: string;

  @IsString()
  startDate: string;

  @IsString()
  endDate: string;
}

export class UpdatePublicationByIdInputDto {
  @IsUUID()
  id: string;

  @IsUUID()
  channelId: string;

  @IsUUID()
  contentId: string;

  @IsUUID()
  planId: string;

  @IsUUID()
  postId: string;

  @IsString()
  startDate: string;

  @IsString()
  endDate: string;

  status: PublicationStatus;
}

export class UpdatePublicationByIdOutputDto {
  @IsUUID()
  id: string;
}

export class UpdatePublicationByIdSuccessResponseDto
  extends UpdatePublicationByIdOutputDto
  implements UpdatePublicationByIdSuccessResponse {}

export class UpdatePublicationByIdErrorResponseDto implements UpdatePublicationByIdErrorResponse {
  @IsNumber()
  code: PublicationServiceErrorCode;

  @IsString()
  message: string;
}

export class UpdatePublicationByIdResponseDto implements UpdatePublicationByIdResponse {
  success?: UpdatePublicationByIdSuccessResponseDto;
  error?: UpdatePublicationByIdErrorResponseDto;
}
