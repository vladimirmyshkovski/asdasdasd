import { ApiProperty } from "@nestjs/swagger";
import { IsString, IsUUID } from "class-validator";
import {
  DeletePublicationByIdErrorResponse,
  DeletePublicationByIdRequest,
  DeletePublicationByIdResponse,
  DeletePublicationByIdSuccessResponse,
  PublicationServiceErrorCode,
} from "../publication.pb";

export class DeletePublicationByIdRequestDto implements DeletePublicationByIdRequest {
  @ApiProperty({
    description: "Publication ID (UUID4)",
    example: "487cba72-7e5a-11ed-846e-032c05ae1619",
    format: "string",
    type: String,
    required: true,
  })
  @IsUUID()
  id: string;
}

export class DeletePublicationByIdOutputDto {
  @ApiProperty({
    description: "Deleted publication ID (UUID4)",
    example: "487cba72-7e5a-11ed-846e-032c05ae1619",
    format: "string",
    type: String,
    required: true,
  })
  @IsUUID()
  id: string;
}

export class DeletePublicationByIdSuccessResponseDto
  extends DeletePublicationByIdOutputDto
  implements DeletePublicationByIdSuccessResponse {}

export class DeletePublicationByIdErrorResponseDto implements DeletePublicationByIdErrorResponse {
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
    example: "Publication not found",
    required: true,
  })
  message: string;
}

export class DeletePublicationByIdResponseDto implements DeletePublicationByIdResponse {
  success?: DeletePublicationByIdSuccessResponseDto;
  error?: DeletePublicationByIdErrorResponseDto;
}
