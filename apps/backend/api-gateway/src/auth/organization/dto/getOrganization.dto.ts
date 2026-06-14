import { ApiProperty } from '@nestjs/swagger';
import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';
import {
  GetOrganizationErrorResponse,
  GetOrganizationRequest,
  GetOrganizationResponse,
  GetOrganizationSuccessResponse,
  OrganizationServiceErrorCode,
} from '@proto/auth/organization.pb';

export class GetOrganizationRequestDto implements GetOrganizationRequest {
  @IsUUID()
  @ApiProperty({
    description: 'UUID of the organization',
    example: '550e8400-e29b-41d4-a716-446655440000',
    required: true,
  })
  id: string;
}

export class GetOrganizationSuccessResponseDto implements GetOrganizationSuccessResponse {
  @IsUUID()
  @ApiProperty({
    description: 'UUID of the organization',
    example: '550e8400-e29b-41d4-a716-446655440000',
    required: true,
  })
  id: string;

  @IsString()
  @ApiProperty({
    description: 'Name of the organization',
    example: 'Acme Inc.',
    required: true,
  })
  name: string;

  @IsString()
  @ApiProperty({
    description: 'Description of the organization',
    example: 'A description of Acme Inc.',
    required: true,
  })
  description: string;

  @IsOptional()
  @IsNumber()
  @ApiProperty({
    description: 'Unix timestamp (ms) when the organization was created',
    example: 1749600000000,
    required: false,
  })
  createdAt?: number;
}

export class GetOrganizationErrorResponseDto implements GetOrganizationErrorResponse {
  @IsEnum(OrganizationServiceErrorCode)
  @ApiProperty({
    description: 'Error code identifying the failure reason',
    enum: OrganizationServiceErrorCode,
    example: OrganizationServiceErrorCode.ORG_NOT_FOUND,
    required: true,
  })
  code: OrganizationServiceErrorCode;

  @IsString()
  @ApiProperty({
    description: 'Human-readable error message',
    example: 'Organization not found',
    required: true,
  })
  message: string;
}

export class GetOrganizationResponseDto implements GetOrganizationResponse {
  @ApiProperty({
    description: 'Present when the call succeeded',
    required: false,
    type: GetOrganizationSuccessResponseDto,
  })
  success?: GetOrganizationSuccessResponseDto;

  @ApiProperty({
    description: 'Present when the call failed',
    required: false,
    type: GetOrganizationErrorResponseDto,
  })
  error?: GetOrganizationErrorResponseDto;
}
