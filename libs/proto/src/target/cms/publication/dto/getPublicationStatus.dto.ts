import { ApiProperty } from "@nestjs/swagger";
import { IsBoolean, IsNumber, IsString, IsUUID } from "class-validator";
import {
  GetPublicationStatusErrorResponse,
  GetPublicationStatusResponse,
  GetPublicationStatusSuccessResponse,
  PublicationServiceErrorCode,
} from "../publication.pb";

export class GetPublicationStatusRequestDto {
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

export class GetPublicationStatusSuccessResponseDto implements GetPublicationStatusSuccessResponse {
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
      "Unix timestamp (ms) of the most recent publish attempt. 0 if the publication was never attempted or never failed.",
    example: 1715107200000,
    type: Number,
    required: true,
  })
  @IsNumber()
  lastAttemptAt: number;

  @ApiProperty({
    description:
      "Error message from the most recent failed attempt. Empty string if no failure has occurred.",
    example: "Telegram rate limit exceeded",
    type: String,
    required: true,
  })
  @IsString()
  lastError: string;

  @ApiProperty({
    description:
      "Total number of publish attempts made (including successful and failed). 0 if the publication was never attempted.",
    example: 3,
    type: Number,
    required: true,
  })
  @IsNumber()
  attemptCount: number;

  @ApiProperty({
    description:
      "True if the publication is in the dead-letter queue (DLQ) awaiting manual intervention.",
    example: false,
    type: Boolean,
    required: true,
  })
  @IsBoolean()
  inDLQ: boolean;
}

export class GetPublicationStatusErrorResponseDto implements GetPublicationStatusErrorResponse {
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

export class GetPublicationStatusResponseDto implements GetPublicationStatusResponse {
  success?: GetPublicationStatusSuccessResponseDto;
  error?: GetPublicationStatusErrorResponseDto;
}
