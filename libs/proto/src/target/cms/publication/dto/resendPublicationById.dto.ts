import { ApiProperty } from "@nestjs/swagger";
import { IsString, IsUUID } from "class-validator";
import {
  PublicationServiceErrorCode,
  ResendPublicationByIdErrorResponse,
  ResendPublicationByIdResponse,
  ResendPublicationByIdSuccessResponse,
} from "../publication.pb";

export class ResendPublicationByIdRequestDto {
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

export class ResendPublicationByIdSuccessResponseDto implements ResendPublicationByIdSuccessResponse {
  @ApiProperty({
    description: "Resubmitted publication ID (UUID4)",
    example: "487cba72-7e5a-11ed-846e-032c05ae1619",
    format: "string",
    type: String,
    required: true,
  })
  @IsUUID()
  id: string;
}

export class ResendPublicationByIdErrorResponseDto implements ResendPublicationByIdErrorResponse {
  @ApiProperty({
    description: "Error code identifying the failure reason",
    enum: PublicationServiceErrorCode,
    example: PublicationServiceErrorCode.UNRECOGNIZED,
    required: true,
  })
  code: PublicationServiceErrorCode;

  @ApiProperty({
    description: "Error message describing why resend failed",
    example: "resendPublicationById::no DLQ job found",
    type: String,
    required: true,
  })
  @IsString()
  message: string;
}

export class ResendPublicationByIdResponseDto implements ResendPublicationByIdResponse {
  success?: ResendPublicationByIdSuccessResponseDto;
  error?: ResendPublicationByIdErrorResponseDto;
}
