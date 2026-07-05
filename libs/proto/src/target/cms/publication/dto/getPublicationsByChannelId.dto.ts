import { ApiProperty } from "@nestjs/swagger";
import { IsNumber, IsOptional, IsString, IsUUID } from "class-validator";
import {
  GetPublicationsByChannelIdErrorResponse,
  GetPublicationsByChannelIdRequest,
  GetPublicationsByChannelIdResponse,
  PublicationServiceErrorCode,
} from "../publication.pb";

export class GetPublicationsByChannelIdRequestDto implements GetPublicationsByChannelIdRequest {
  @ApiProperty({
    description: "Channel ID (UUID4)",
    example: "487cba72-7e5a-11ed-846e-032c05ae1619",
    format: "string",
    type: String,
    required: true,
  })
  @IsUUID()
  channelId: string;

  @ApiProperty({
    description: "Pagination offset (default 0)",
    example: 0,
    format: "int32",
    type: Number,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  offset?: number;

  @ApiProperty({
    description: "Page size limit (default 50)",
    example: 50,
    format: "int32",
    type: Number,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  limit?: number;
}

export class GetPublicationsByChannelIdPublicationDto {
  @IsUUID()
  id: string;

  @IsOptional()
  @IsString()
  postId?: string;

  @IsOptional()
  @IsString()
  channelId?: string;

  @IsString()
  startDate: string;

  @IsString()
  endDate: string;

  @IsString()
  status: string;
}

export class GetPublicationsByChannelIdSuccessResponseDto {
  // Intentionally not implements GetPublicationsByChannelIdSuccessResponse:
  // proto-level publications are GetPublicationByIdSuccessResponse[]
  // (with required nested plan/orders), but for the gateway-level DTO
  // we expose only the flat fields clients consume via the REST surface.
  publications: GetPublicationsByChannelIdPublicationDto[];
}

export class GetPublicationsByChannelIdErrorResponseDto implements GetPublicationsByChannelIdErrorResponse {
  @ApiProperty({
    description: "Error code identifying the failure reason",
    enum: PublicationServiceErrorCode,
    example: PublicationServiceErrorCode.UNRECOGNIZED,
    required: true,
  })
  code: PublicationServiceErrorCode;

  @IsString()
  @ApiProperty({
    description: "Human-readable error message",
    example: "Channel not found",
    required: true,
  })
  message: string;
}

// Intentionally not implements the proto-level response variant: the gateway
// edges expose a flat DTO shape (consumed via REST), while the corresponding
// proto success payload nests plan/orders which we do not surface here.
export class GetPublicationsByChannelIdResponseDto {
  success?: GetPublicationsByChannelIdSuccessResponseDto;
  error?: GetPublicationsByChannelIdErrorResponseDto;
}
