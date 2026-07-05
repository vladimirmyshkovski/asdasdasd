import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsUUID } from 'class-validator';
import {
  ApiKeyServiceErrorCode,
  ListApiKeysErrorResponse,
  ListApiKeysRequest,
  ListApiKeysResponse,
  ListApiKeysSuccessResponse,
} from '@proto/auth/apikey.pb';

export class ListApiKeysRequestDto implements ListApiKeysRequest {
  @IsUUID()
  @ApiProperty({
    description: 'UUID of the organization to list keys for',
    example: '550e8400-e29b-41d4-a716-446655440000',
    required: true,
  })
  organizationId: string;
}

/**
 * Single key in the list response. Excludes `plaintextKey` (only at
 * creation) and `organizationId` (redundant with the request query).
 */
export class ApiKeyItemResponseDto {
  @IsUUID()
  @ApiProperty({
    description: 'UUID of the key',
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
      'Public prefix identifying the key (e.g. `kvads_live_xxx`). ' +
      'Safe to log / display.',
    example: 'kvads_live_xxxxxxxx',
    required: true,
  })
  keyPrefix: string;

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

export class ListApiKeysSuccessResponseDto implements ListApiKeysSuccessResponse {
  @ApiProperty({
    description: 'List of API keys',
    type: [ApiKeyItemResponseDto],
    required: true,
  })
  keys: ApiKeyItemResponseDto[];
}

export class ListApiKeysErrorResponseDto implements ListApiKeysErrorResponse {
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
    example: 'Organization not found',
    required: true,
  })
  message: string;
}

export class ListApiKeysResponseDto implements ListApiKeysResponse {
  @ApiProperty({
    description: 'Present when the call succeeded',
    required: false,
    type: ListApiKeysSuccessResponseDto,
  })
  success?: ListApiKeysSuccessResponseDto;

  @ApiProperty({
    description: 'Present when the call failed',
    required: false,
    type: ListApiKeysErrorResponseDto,
  })
  error?: ListApiKeysErrorResponseDto;
}
