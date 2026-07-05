import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsUUID } from 'class-validator';
import {
  ApiKeyServiceErrorCode,
  RevokeApiKeyErrorResponse,
  RevokeApiKeyRequest,
  RevokeApiKeyResponse,
  RevokeApiKeySuccessResponse,
} from '@proto/auth/apikey.pb';

export class RevokeApiKeyRequestDto implements RevokeApiKeyRequest {
  @IsUUID()
  @ApiProperty({
    description: 'UUID of the key to revoke',
    example: '550e8400-e29b-41d4-a716-446655440002',
    required: true,
  })
  id: string;

  @IsUUID()
  @ApiProperty({
    description:
      'UUID of the organization owning the key — guard against ' +
      'URL-parameter tampering (e.g. key in a different org)',
    example: '550e8400-e29b-41d4-a716-446655440000',
    required: true,
  })
  organizationId: string;
}

export class RevokeApiKeySuccessResponseDto implements RevokeApiKeySuccessResponse {
  @IsUUID()
  @ApiProperty({
    description: 'UUID of the revoked key',
    example: '550e8400-e29b-41d4-a716-446655440002',
    required: true,
  })
  id: string;
}

export class RevokeApiKeyErrorResponseDto implements RevokeApiKeyErrorResponse {
  @ApiProperty({
    description: 'Error code identifying the failure reason',
    enum: ApiKeyServiceErrorCode,
    example: ApiKeyServiceErrorCode.NOT_FOUND,
    required: true,
  })
  code: ApiKeyServiceErrorCode;

  @IsString()
  @ApiProperty({
    description: 'Human-readable error message',
    example: 'API key not found',
    required: true,
  })
  message: string;
}

export class RevokeApiKeyResponseDto implements RevokeApiKeyResponse {
  @ApiProperty({
    description: 'Present when the call succeeded',
    required: false,
    type: RevokeApiKeySuccessResponseDto,
  })
  success?: RevokeApiKeySuccessResponseDto;

  @ApiProperty({
    description: 'Present when the call failed',
    required: false,
    type: RevokeApiKeyErrorResponseDto,
  })
  error?: RevokeApiKeyErrorResponseDto;
}
