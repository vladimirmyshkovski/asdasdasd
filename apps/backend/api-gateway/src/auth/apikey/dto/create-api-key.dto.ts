import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsUUID, MaxLength, MinLength } from 'class-validator';
import {
  ApiKeyServiceErrorCode,
  CreateApiKeyErrorResponse,
  CreateApiKeyResponse,
  CreateApiKeySuccessResponse,
} from '@proto/auth/apikey.pb';

/**
 * POST /api-keys request body. Account context (accountId) is taken from
 * the JWT user — clients do NOT send it.
 *
 * Does NOT `implements CreateApiKeyRequest` because that proto type
 * carries an `accountId` field which must NEVER be accepted from REST
 * clients (it's overwritten by the JWT-derived value server-side).
 *
 * Validation:
 *  - `name` required, 3-64 chars, used as a human-readable label
 *  - `organizationId` required, UUID — must own/manage the org
 */
export class CreateApiKeyRequestDto {
  @IsString()
  @MinLength(3)
  @MaxLength(64)
  @ApiProperty({
    description: 'Human-readable label for the key',
    example: 'Production CI',
    minLength: 3,
    maxLength: 64,
    required: true,
  })
  name: string;

  @IsUUID()
  @ApiProperty({
    description: 'UUID of the organization this key grants access to',
    example: '550e8400-e29b-41d4-a716-446655440000',
    required: true,
  })
  organizationId: string;
}

/**
 * Per-key payload returned by POST /api-keys. Includes the plaintext key
 * and should be SHOWN TO THE USER ONLY ONCE — never stored, never logged.
 *
 * For GET / list endpoints use `ApiKeyItemResponseDto` (no plaintextKey)
 * so accidental log lines / Swagger examples can't leak secrets.
 */
export class CreateApiKeySuccessResponseDto implements CreateApiKeySuccessResponse {
  @IsUUID()
  @ApiProperty({
    description: 'UUID of the created key',
    example: '550e8400-e29b-41d4-a716-446655440002',
    required: true,
  })
  id: string;

  @IsString()
  @ApiProperty({
    description: 'Human-readable label',
    example: 'Production CI',
    required: true,
  })
  name: string;

  @IsString()
  @ApiProperty({
    description:
      'Full plaintext key. RETURNED ONLY AT CREATION. Store securely; ' +
      'never re-issued.',
    example: 'kvads_live_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    required: true,
  })
  plaintextKey: string;

  @IsString()
  @ApiProperty({
    description:
      'Public prefix identifying the key (e.g. `kvads_live_xxx`). ' +
      'Safe to log / display.',
    example: 'kvads_live_xxxxxxxx',
    required: true,
  })
  keyPrefix: string;

  @IsUUID()
  @ApiProperty({
    description: 'UUID of the organization this key grants access to',
    example: '550e8400-e29b-41d4-a716-446655440000',
    required: true,
  })
  organizationId: string;

  @ApiProperty({
    description: 'Whether the key is currently active',
    example: true,
    required: true,
  })
  isActive: boolean;

  @ApiProperty({
    description: 'Unix timestamp (seconds) when the key was created',
    example: 1717440000,
    required: true,
  })
  createdAt: number;
}

export class CreateApiKeyErrorResponseDto implements CreateApiKeyErrorResponse {
  @ApiProperty({
    description: 'Error code identifying the failure reason',
    enum: ApiKeyServiceErrorCode,
    example: ApiKeyServiceErrorCode.INVALID_ARGUMENT,
    required: true,
  })
  code: ApiKeyServiceErrorCode;

  @IsString()
  @ApiProperty({
    description: 'Human-readable error message',
    example: 'Invalid organizationId provided',
    required: true,
  })
  message: string;
}

export class CreateApiKeyResponseDto implements CreateApiKeyResponse {
  @ApiProperty({
    description: 'Present when the call succeeded (with plaintext key)',
    required: false,
    type: CreateApiKeySuccessResponseDto,
  })
  success?: CreateApiKeySuccessResponseDto;

  @ApiProperty({
    description: 'Present when the call failed',
    required: false,
    type: CreateApiKeyErrorResponseDto,
  })
  error?: CreateApiKeyErrorResponseDto;
}
