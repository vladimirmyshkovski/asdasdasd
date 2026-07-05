import { ApiProperty } from "@nestjs/swagger";
import { IsString, IsUUID } from "class-validator";
import {
  PublishPublicationByIdErrorResponse,
  PublishPublicationByIdRequest,
  PublishPublicationByIdResponse,
  PublishPublicationByIdSuccessResponse,
  PublicationServiceErrorCode,
} from "../publication.pb";

export class PublishPublicationByIdRequestDto implements PublishPublicationByIdRequest {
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

export class PublishPublicationByIdOutputDto {
  @ApiProperty({
    description: "Published publication ID (UUID4)",
    example: "487cba72-7e5a-11ed-846e-032c05ae1619",
    format: "string",
    type: String,
    required: true,
  })
  @IsUUID()
  id: string;
}

export class PublishPublicationByIdSuccessResponseDto
  extends PublishPublicationByIdOutputDto
  implements PublishPublicationByIdSuccessResponse {}

export class PublishPublicationByIdErrorResponseDto implements PublishPublicationByIdErrorResponse {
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

export class PublishPublicationByIdResponseDto implements PublishPublicationByIdResponse {
  success?: PublishPublicationByIdSuccessResponseDto;
  error?: PublishPublicationByIdErrorResponseDto;
}
