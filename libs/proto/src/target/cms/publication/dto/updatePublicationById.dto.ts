import {
  IsDateString,
  IsIn,
  IsNumber,
  IsString,
  IsUUID,
} from "class-validator";
import { PUBLICATION_STATUSES } from "./createPublication.dto";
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

  @IsIn(PUBLICATION_STATUSES)
  status: string;

  @IsDateString()
  startDate: string;

  @IsDateString()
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

  @IsDateString()
  startDate: string;

  @IsDateString()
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
