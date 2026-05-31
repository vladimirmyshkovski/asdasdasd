import { ApiProperty } from "@nestjs/swagger";
import { IsUUID, IsNumber, IsString, IsOptional } from "class-validator";
import {
  GetPublicationsByPlanIdErrorResponse,
  PublicationServiceErrorCode,
  GetPublicationsByPlanIdRequest,
  GetPublicationsByPlanIdResponse,
  PublicationActionOrder,
} from "../publication.pb";

class PlanDto {
  @ApiProperty({
    example: "487cba72-7e5a-11ed-846e-032c05ae1619",
    description: "Plan ID (UUID4)",
    format: "string",
    type: String,
    required: false,
  })
  @IsUUID()
  id: string;
}

class ContentDto {
  @ApiProperty({
    example: "487cba72-7e5a-11ed-846e-032c05ae1619",
    description: "Content ID (UUID4)",
    format: "string",
    type: String,
    required: false,
  })
  @IsUUID()
  id: string;
}

export class GetPublicationsByPlanIdInputDto {
  @ApiProperty({
    example: "487cba72-7e5a-11ed-846e-032c05ae1619",
    description: "Plan ID (UUID4)",
    format: "string",
    type: String,
    required: false,
  })
  planId: string;

  @IsNumber()
  offset: number | undefined;

  @IsNumber()
  limit: number | undefined;
}

export class GetPublicationsByPlanIdRequestDto
  extends GetPublicationsByPlanIdInputDto
  implements GetPublicationsByPlanIdRequest
{
  @ApiProperty({
    example: "487cba72-7e5a-11ed-846e-032c05ae1619",
    description: "Publication ID (UUID4)",
    format: "string",
    type: String,
    required: false,
  })
  planId: string;

  @IsOptional()
  @IsNumber()
  offset: number | undefined;

  @IsOptional()
  @IsNumber()
  limit: number | undefined;
}

export class GetPublicationsByPlanIdOutputDto {
  @ApiProperty({
    example: "487cba72-7e5a-11ed-846e-032c05ae1619",
    description: "Publication ID (UUID4)",
    format: "string",
    type: String,
    required: false,
  })
  id: string;

  plan: PlanDto | undefined;

  /*
  @ApiProperty({
    example: '487cba72-7e5a-11ed-846e-032c05ae1619',
    description: 'Post ID (UUID4)',
    format: 'string',
    type: String,
    required: false
  })
  postId: string | undefined;

  @ApiProperty({
    example: '487cba72-7e5a-11ed-846e-032c05ae1619',
    description: 'Channel ID (UUID4)',
    format: 'string',
    type: String,
    required: false
  })
  channelId: string | undefined;
  */

  // content: ContentDto | undefined;

  // @IsArray()
  // tags: string[];

  startDate: string;

  endDate: string;

  status: "Archived" | "Created" | "Planed" | "Published" | string;

  orders: PublicationActionOrder[];
}

export class GetPublicationsByPlanIdSuccessResponseDto {
  publications: GetPublicationsByPlanIdOutputDto[];
}

export class GetPublicationsByPlanIdErrorResponseDto implements GetPublicationsByPlanIdErrorResponse {
  @IsNumber()
  code: PublicationServiceErrorCode;

  @IsString()
  message: string;
}

export class GetPublicationsByPlanIdResponseDto implements GetPublicationsByPlanIdResponse {
  success?: GetPublicationsByPlanIdSuccessResponseDto;
  error?: GetPublicationsByPlanIdErrorResponseDto;
}
