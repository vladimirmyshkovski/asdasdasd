import { ApiProperty } from "@nestjs/swagger";
import { IsBoolean, IsString, IsUUID } from "class-validator";
import {
  DeletePublicationByIdErrorResponse,
  DeletePublicationByIdResponse,
  DeletePublicationByIdSuccessResponse,
  PublicationServiceErrorCode,
} from "../publication.pb";

// Inherits `id: string` from the proto DeletePublicationByIdRequest and adds
// an optional `isDeleted` toggle (cms-service uses it to switch between
// soft-delete and hard-delete flows). Intentionally not `implements
// DeletePublicationByIdRequest` because proto's request type only has `id`.
export class DeletePublicationByIdRequestDto {
  organizationId?: string;

  @ApiProperty({
    description: "Publication ID (UUID4)",
    example: "487cba72-7e5a-11ed-846e-032c05ae1619",
    format: "string",
    type: String,
    required: true,
  })
  @IsUUID()
  id: string;

  @ApiProperty({
    description:
      "If true, performs soft-delete (sets archivedAt). If false, hard-delete. Defaults to true.",
    example: true,
    type: Boolean,
    required: false,
  })
  @IsBoolean()
  isDeleted = true;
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
